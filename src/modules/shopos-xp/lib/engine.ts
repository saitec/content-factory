import * as THREE from 'three';

import type { Crop, Paper } from '../content';
import { groundFragment, groundVertex, paperFragment, paperVertex, quadVertex, wetFragment } from './shaders';
import { cameraAt, isShown } from './xp';

/** The page colour, as raw sRGB (the shaders work in sRGB throughout). */
const BG = new THREE.Vector3(0xe7 / 255, 0xe7 / 255, 0xe2 / 255);

const quartOut = (x: number) => 1 - Math.pow(1 - x, 4);
const cubicOut = (x: number) => 1 - Math.pow(1 - x, 3);
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A sheet fades in already nearly upright and settles back without overshoot, unbows,
 * and paints in from the middle; it fades out gently. (The reference lays the paper flat
 * and springs it up; seen on its own that read as a white crescent flying in.)
 */
const T_FADE = 0.9;
const T_CURVE = 3;
const T_RISE = 2.4;
const TILT = 0.45;
const T_PAINT = 6;
const T_HIDE = 0.9;

interface Node {
  paper: Paper;
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  ground: THREE.Mesh;
  gmat: THREE.ShaderMaterial;
  shownAt: number | null;
  hideAt: number | null;
  reveal: number;
  alpha: number;
}

export interface Label {
  id: string;
  scene: number;
  text: string;
  x: number;
  y: number;
}

export interface FrameInfo {
  labels: Label[];
  /** The painting under the pointer, if any, and its scene. */
  hover: { id: string; scene: number; titled: boolean } | null;
}

interface Options {
  canvas: HTMLCanvasElement;
  papers: Paper[];
  reducedMotion: boolean;
  onProgress: (p: number) => void;
  onFrame: (info: FrameInfo) => void;
}

export class XpEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.5, 80);
  private ui = new THREE.Scene();
  private uiCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  private nodes: Node[] = [];
  private textures = new Map<string, THREE.Texture>();
  private raf = 0;
  private last = 0;
  private disposed = false;
  private started = false;
  private startedAt = 0;
  private camT = 0;
  private targetT = 0;
  private fog = 0;
  private w = 1;
  private h = 1;
  private pointer = { x: -1, y: -1, px: -1, py: -1, moved: false, inside: false };
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private real = 0;
  private realTarget = 0;
  private hoverId: string | null = null;
  // Wet field.
  private wet: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  private wetMat: THREE.ShaderMaterial;
  private wetScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // Full-screen painting.
  private full: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; scene: number; openAt: number | null; closeAt: number | null };
  private opts: Options;

  constructor(opts: Options) {
    this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas: opts.canvas, antialias: true, alpha: true });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.wet = [new THREE.WebGLRenderTarget(4, 4, rtOpts), new THREE.WebGLRenderTarget(4, 4, rtOpts)];
    this.wetMat = new THREE.ShaderMaterial({
      vertexShader: quadVertex,
      fragmentShader: wetFragment,
      uniforms: {
        uPrev: { value: null },
        uTexel: { value: new THREE.Vector2() },
        uMouse: { value: new THREE.Vector2(-1, -1) },
        uMousePrev: { value: new THREE.Vector2(-1, -1) },
        uAspect: { value: 1 },
        uRadius: { value: 0.045 },
        uActive: { value: 0 },
        uDecay: { value: 0.985 },
        uTime: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.wetScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.wetMat));

    const whole = { x: 0.5, y: 0.5, w: 1, h: 1 };
    const fullMat = this.paperMaterial(1.6, 0, 0, whole, whole);
    fullMat.uniforms.uCurve.value = 1;
    const fullMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fullMat);
    fullMesh.visible = false;
    this.ui.add(fullMesh);
    this.full = { mesh: fullMesh, mat: fullMat, scene: 0, openAt: null, closeAt: null };

    this.buildScene();
    this.resize();
  }

  private paperMaterial(aspect: number, shape: number, seed: number, crop: Crop, realCrop: Crop) {
    return new THREE.ShaderMaterial({
      vertexShader: paperVertex,
      fragmentShader: paperFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: null },
        uRealMap: { value: null },
        uWet: { value: null },
        uCrop: { value: new THREE.Vector4(crop.x, crop.y, crop.w, crop.h) },
        uRealCrop: { value: new THREE.Vector4(realCrop.x, realCrop.y, realCrop.w, realCrop.h) },
        uRes: { value: new THREE.Vector2(1, 1) },
        uAspect: { value: aspect },
        uShape: { value: shape },
        uSeed: { value: seed * 1.37 },
        uReveal: { value: 0 },
        uAlpha: { value: 0 },
        uReal: { value: 0 },
        uHoverFx: { value: 1 },
        uFog: { value: 0 },
        uBg: { value: BG },
        uCurve: { value: 0 },
        uSize: { value: new THREE.Vector2(1, 1) },
      },
    });
  }

  private buildScene() {
    for (const paper of this.opts.papers) {
      const [w, h] = paper.size;
      const aspect = w / h;
      const geo = new THREE.PlaneGeometry(w, h, 24, 12);
      geo.translate(0, h / 2, 0);
      const mat = this.paperMaterial(aspect, paper.shape === 'sheet' ? 0 : 1, paper.seed, paper.crop, paper.realCrop);
      mat.uniforms.uSize.value.set(w, h);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.id = paper.id;
      const pivot = new THREE.Group();
      pivot.position.set(paper.pos[0], 0, paper.pos[1]);
      pivot.rotation.y = (Math.sin(paper.seed * 12.9898) * 0.5) * 0.22;
      pivot.add(mesh);

      const gw = w * 1.55;
      const gd = paper.shape === 'sheet' ? 2.2 : 1.6;
      const gmat = new THREE.ShaderMaterial({
        vertexShader: groundVertex,
        fragmentShader: groundFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uReveal: { value: 0 },
          uAlpha: { value: 0 },
          uSeed: { value: paper.seed * 2.1 },
          uAspect: { value: gw / gd },
          uFog: { value: 0 },
          uGrass: { value: paper.shape === 'sheet' ? 0.55 : 1 },
          uBg: { value: BG },
        },
      });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), gmat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(paper.pos[0], 0.002, paper.pos[1]);
      ground.renderOrder = -1;

      pivot.visible = false;
      ground.visible = false;
      this.scene.add(pivot, ground);
      this.nodes.push({ paper, pivot, mesh, mat, ground, gmat, shownAt: null, hideAt: null, reveal: 0, alpha: 0 });
    }
  }

  async load(): Promise<void> {
    const urls = [...new Set(this.opts.papers.flatMap((p) => [p.art, p.real]))];
    const loader = new THREE.TextureLoader();
    let done = 0;
    await Promise.all(
      urls.map(
        (url) =>
          new Promise<void>((resolve) => {
            loader.load(
              url,
              (tex) => {
                tex.minFilter = THREE.LinearMipmapLinearFilter;
                tex.anisotropy = 4;
                this.textures.set(url, tex);
                done += 1;
                this.opts.onProgress(done / urls.length);
                resolve();
              },
              undefined,
              () => {
                done += 1;
                this.opts.onProgress(done / urls.length);
                resolve();
              },
            );
          }),
      ),
    );
    for (const n of this.nodes) {
      n.mat.uniforms.uMap.value = this.textures.get(n.paper.art) ?? null;
      n.mat.uniforms.uRealMap.value = this.textures.get(n.paper.real) ?? null;
    }
    // A page that unmounted while the pictures loaded must not start drawing over its successor.
    if (!this.disposed) this.raf = requestAnimationFrame(this.tick);
  }

  /** After Enter: the clock starts and the first paintings come up. */
  start() {
    this.started = true;
    this.startedAt = performance.now() / 1000;
  }

  setScroll(cameraTime: number, fog: number) {
    this.targetT = cameraTime;
    this.fog = fog;
  }

  /** Jump the camera rather than ease to it (restart, first frame). */
  snap() {
    this.camT = this.targetT;
  }

  setPointer(x: number, y: number, inside: boolean) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.inside = inside;
    this.pointer.moved = true;
  }

  setReal(on: boolean) {
    this.realTarget = on ? 1 : 0;
  }

  /** The full-screen painting for a scene: a fresh sheet that paints itself in. */
  openFull(scene: number) {
    const back = this.nodes.find((n) => n.paper.scene === scene && n.paper.shape === 'sheet');
    if (!back) return;
    this.full.scene = scene;
    const u = this.full.mat.uniforms;
    u.uMap.value = back.mat.uniforms.uMap.value;
    u.uRealMap.value = back.mat.uniforms.uRealMap.value;
    u.uCrop.value.copy(back.mat.uniforms.uCrop.value);
    this.full.mat.uniforms.uSeed.value = 40 + scene * 3.1;
    this.full.openAt = performance.now() / 1000;
    this.full.closeAt = null;
    this.full.mesh.visible = true;
  }

  closeFull() {
    if (this.full.openAt !== null && this.full.closeAt === null) this.full.closeAt = performance.now() / 1000;
  }

  /** Size of the full-screen sheet in CSS px, so the page can place its caption under it. */
  fullSize(): { w: number; h: number } {
    const w = Math.min(this.w * 0.62, this.h * 0.62 * 1.6);
    return { w, h: w / 1.6 };
  }

  resize() {
    const canvas = this.opts.canvas;
    this.w = Math.max(1, canvas.clientWidth);
    this.h = Math.max(1, canvas.clientHeight);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
    this.uiCamera.left = -this.w / 2;
    this.uiCamera.right = this.w / 2;
    this.uiCamera.top = this.h / 2;
    this.uiCamera.bottom = -this.h / 2;
    this.uiCamera.updateProjectionMatrix();
    const pr = this.renderer.getPixelRatio();
    const ww = Math.max(4, Math.round((this.w * pr) / 4));
    const wh = Math.max(4, Math.round((this.h * pr) / 4));
    this.wet[0].setSize(ww, wh);
    this.wet[1].setSize(ww, wh);
    this.wetMat.uniforms.uTexel.value.set(1 / ww, 1 / wh);
    this.wetMat.uniforms.uAspect.value = this.w / this.h;
    const res = new THREE.Vector2(this.w * pr, this.h * pr);
    for (const n of this.nodes) n.mat.uniforms.uRes.value.copy(res);
    this.full.mat.uniforms.uRes.value.copy(res);
    const { w, h } = this.fullSize();
    this.full.mesh.scale.set(w, h, 1);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    for (const n of this.nodes) {
      n.mesh.geometry.dispose();
      n.mat.dispose();
      n.ground.geometry.dispose();
      n.gmat.dispose();
    }
    this.full.mat.dispose();
    this.full.mesh.geometry.dispose();
    this.wetMat.dispose();
    this.wet.forEach((t) => t.dispose());
    this.textures.forEach((t) => t.dispose());
    this.renderer.dispose();
  }

  private tick = (ms: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
    const now = ms / 1000;
    const dt = Math.min(0.1, this.last ? now - this.last : 1 / 60);
    this.last = now;

    // Camera: eased toward the scroll's time along the path.
    this.camT += (this.targetT - this.camT) * (1 - Math.exp(-dt * 4));
    const { pos, look } = cameraAt(this.camT, this.w / this.h);
    this.camera.position.set(pos[0], pos[1], pos[2]);
    this.camera.lookAt(look[0], look[1], look[2]);

    this.real += (this.realTarget - this.real) * (1 - Math.exp(-dt * 5));

    const fullOpen = this.full.openAt !== null && this.full.closeAt === null;
    const sceneFog = Math.max(this.fog, fullOpen ? 0.35 : 0);

    for (const n of this.nodes) this.stepNode(n, now, sceneFog);
    this.stepFull(now);
    this.stepWet(now, dt);

    const info = this.probe();
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.clearDepth();
    this.renderer.render(this.ui, this.uiCamera);
    this.opts.onFrame(info);
  };

  private stepNode(n: Node, now: number, fog: number) {
    const p = n.paper;
    const want = this.started && isShown(this.camT, p.startAt, p.endAt);
    if (want && (n.shownAt === null || n.hideAt !== null)) {
      if (n.shownAt === null) n.shownAt = Math.max(now, this.startedAt);
      n.hideAt = null;
    } else if (!want && n.shownAt !== null && n.hideAt === null) {
      n.hideAt = now;
    }
    if (n.shownAt === null) {
      n.pivot.visible = false;
      n.ground.visible = false;
      return;
    }
    const e = this.opts.reducedMotion ? T_PAINT : now - n.shownAt;
    let alpha = smooth(clamp01(e / T_FADE));
    if (n.hideAt !== null) {
      alpha = Math.min(alpha, smooth(clamp01(1 - (now - n.hideAt) / T_HIDE)));
      if (now - n.hideAt >= T_HIDE) {
        n.shownAt = null;
        n.hideAt = null;
        n.pivot.visible = false;
        n.ground.visible = false;
        return;
      }
    }
    n.pivot.rotation.x = -TILT * (1 - cubicOut(clamp01(e / T_RISE)));
    n.reveal = Math.min(T_PAINT, e);
    n.alpha = alpha;
    const u = n.mat.uniforms;
    u.uAlpha.value = alpha;
    u.uCurve.value = quartOut(clamp01(e / T_CURVE));
    u.uReveal.value = n.reveal;
    u.uFog.value = fog;
    u.uWet.value = this.wet[0].texture;
    u.uReal.value = this.hoverId === p.id ? this.real : 0;
    n.gmat.uniforms.uReveal.value = n.reveal;
    n.gmat.uniforms.uAlpha.value = alpha;
    n.gmat.uniforms.uFog.value = fog;
    n.pivot.visible = true;
    n.ground.visible = true;
  }

  private stepFull(now: number) {
    const f = this.full;
    if (f.openAt === null) return;
    let alpha = 1;
    if (f.closeAt !== null) {
      alpha = smooth(clamp01(1 - (now - f.closeAt) / T_HIDE));
      if (now - f.closeAt >= T_HIDE) {
        f.openAt = null;
        f.closeAt = null;
        f.mesh.visible = false;
        return;
      }
    }
    const u = f.mat.uniforms;
    u.uAlpha.value = alpha;
    u.uReveal.value = this.opts.reducedMotion ? T_PAINT : Math.min(T_PAINT, (now - f.openAt) * 1.5);
    u.uWet.value = this.wet[0].texture;
    u.uReal.value = this.hoverId === '__full' ? this.real : 0;
  }

  private stepWet(now: number, dt: number) {
    const u = this.wetMat.uniforms;
    const pt = this.pointer;
    const mx = pt.x / this.w;
    const my = 1 - pt.y / this.h;
    if (pt.px < 0) {
      pt.px = mx;
      pt.py = my;
    }
    u.uMousePrev.value.set(pt.px, pt.py);
    u.uMouse.value.set(mx, my);
    u.uActive.value = pt.moved && pt.inside ? 1 : 0;
    u.uDecay.value = Math.pow(0.985, dt * 60);
    u.uTime.value = now;
    u.uPrev.value = this.wet[0].texture;
    this.renderer.setRenderTarget(this.wet[1]);
    this.renderer.render(this.wetScene, this.quadCam);
    this.wet.reverse();
    pt.px = mx;
    pt.py = my;
    pt.moved = false;
  }

  /** What the pointer is over, and where each scene's "open" label sits on screen. */
  private probe(): FrameInfo {
    const labels: Label[] = [];
    const v = new THREE.Vector3();
    const fullOpen = this.full.openAt !== null && this.full.closeAt === null;
    if (!fullOpen && this.fog < 0.5) {
      for (const n of this.nodes) {
        if (!n.paper.title || !n.pivot.visible || n.reveal < 1.5 || n.hideAt !== null) continue;
        const [w, h] = n.paper.size;
        v.set(w / 2 + 0.15, h * 0.62, 0);
        n.mesh.localToWorld(v);
        v.project(this.camera);
        if (v.z > 1) continue;
        const x = (v.x * 0.5 + 0.5) * this.w;
        const y = (-v.y * 0.5 + 0.5) * this.h;
        if (x < -40 || x > this.w + 40) continue;
        labels.push({ id: n.paper.id, scene: n.paper.scene, text: n.paper.title, x, y });
      }
    }

    let hover: FrameInfo['hover'] = null;
    if (this.pointer.inside && this.pointer.x >= 0) {
      if (fullOpen) {
        const { w, h } = this.fullSize();
        if (Math.abs(this.pointer.x - this.w / 2) < w / 2 && Math.abs(this.pointer.y - this.h / 2) < h / 2) {
          hover = { id: '__full', scene: this.full.scene, titled: false };
        }
      } else if (this.fog < 0.5) {
        this.ndc.set((this.pointer.x / this.w) * 2 - 1, -(this.pointer.y / this.h) * 2 + 1);
        this.raycaster.setFromCamera(this.ndc, this.camera);
        const meshes = this.nodes.filter((n) => n.pivot.visible && n.reveal > 1 && n.hideAt === null).map((n) => n.mesh);
        const hits = this.raycaster.intersectObjects(meshes, false);
        for (const hit of hits) {
          const n = this.nodes.find((m) => m.mesh === hit.object);
          if (!n || !hit.uv) continue;
          if (n.paper.shape === 'blob' && Math.hypot(hit.uv.x - 0.5, hit.uv.y - 0.5) * 2 > 0.78) continue;
          hover = { id: n.paper.id, scene: n.paper.scene, titled: Boolean(n.paper.title) };
          break;
        }
      }
    }
    if ((hover?.id ?? null) !== this.hoverId) {
      this.hoverId = hover?.id ?? null;
      this.real = 0;
    }
    return { labels, hover };
  }
}
