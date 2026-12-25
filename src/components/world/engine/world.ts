import * as THREE from "three";
import { Crew, TEMPO } from "./crew";
import { HALL, loadGeometry, loadTexture } from "./load";
import { BELT_TOP, brandOf, COPIER, hold, LEAVE, NAMES, placeOf, postOf, PRESS, PRODUCT, READER, SORTER, STEP, travel, type Post } from "./line";
import { shotAt } from "./path";
import { Phone, type Call } from "./phone";
import { Pipeline, sunTarget, TIERS, type Look, type Tier, type FX } from "./pipeline";
import * as S from "./shaders";

type U = Record<string, { value: unknown }>;
export type WorldEvent = "lamp" | "stamp" | "read" | "good" | "push" | "copy" | "land" | "beat" | "poke" | "ow" | "party" | "key" | "ring" | "pickup";
export type WorldOptions = {
  tier: Tier;
  /** Phones get the light maps at half size. */
  small: boolean;
  /** Nobody asked for a quality: measure, and step down if it is too much. */
  auto?: boolean;
  signal: AbortSignal;
  onEvent?: (e: WorldEvent, gain: number) => void;
  onLost?: () => void;
};

const P = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const FLIP = new THREE.Matrix4().makeScale(1, -1, 1);
const SUN = new THREE.Vector3(-0.38, -0.8, 0.46).normalize(); // the way it travels
const ROBOT = 1.3, ARM1 = 1.15 * ROBOT, ARM2 = 1.05 * ROBOT;
const COLS = 15, ROWS = 4, TILE_W = 0.98, TILE_H = 1.7;
export const TILES = COLS * ROWS;
/** How much daylight there is before the lamps come on: the poster shows this moment. */
const DAWN = 0.1;
const GRIP = { lamp: [1.0, 0.36], speaker: [0.84, 0.22], sauce: [1.0, 0.12], serum: [1.0, 0.085] } as const;

/** Order of the layers, and how deep each relief is cut. */
const MATERIALS = [["concrete", 0.5], ["lacquer", 0.3], ["brushed", 0.34], ["galvanised", 0.5], ["rubber", 0.55], ["card", 0.6], ["wood", 0.62], ["bare", 0.6]] as const;

const rnd = (n: number) => (((Math.sin(n * 127.1) * 43758.5453) % 1) + 1) % 1;
/** How bright one letter's tube is, `age` seconds after its switch was thrown: it stutters as it strikes, hums, and drops out now and then. */
const tube = (n: number, age: number, t: number) => {
  if (age < 0) return 0;
  if (age < 0.7) return rnd(n + Math.floor(age * 24) * 3.7) > 0.72 - age * 0.6 ? 1.15 : 0.03;
  const tired = n === 4 || n === 9; // two of the fourteen want changing
  const len = tired ? 2.6 : 9, turn = Math.floor(t / len + rnd(n)), into = (t / len + rnd(n) - turn) * len;
  const fit = rnd(turn * 5.3 + n) < (tired ? 0.8 : 0.45) && into < (tired ? 0.9 : 0.45);
  if (fit) return rnd(n + Math.floor(t * 22) * 1.9) > 0.45 ? 1.1 : 0.05;
  return 1 + 0.05 * Math.sin(t * 47 + n * 2);
};

/** One thing that moves: its mesh, its twin for the sun's depth pass, and where it stood last frame. */
class Mover {
  readonly prev = new THREE.Matrix4();
  readonly twin: THREE.Mesh | null;
  key = -1e9;
  private fresh = true;
  constructor(readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>, depth: THREE.RawShaderMaterial | null, readonly stretch = new THREE.Vector4()) {
    mesh.frustumCulled = false;
    this.twin = depth ? new THREE.Mesh(mesh.geometry, depth) : null;
    if (this.twin) {
      this.twin.frustumCulled = false;
      this.twin.matrixAutoUpdate = this.twin.matrixWorldAutoUpdate = false;
      this.twin.matrixWorld = mesh.matrixWorld;
    }
  }
  u(k: string) {
    return this.mesh.material.uniforms[k];
  }
  show(on: boolean) {
    if (on && !this.mesh.visible) this.fresh = true;
    this.mesh.visible = on;
  }
  /** Forget last frame's place: this is another thing now. */
  become(key: number) {
    if (key === this.key) return false;
    this.key = key;
    return (this.fresh = true);
  }
  before() {
    if (this.fresh) this.prev.copy(this.mesh.matrixWorld);
    this.fresh = false;
  }
  after() {
    this.prev.copy(this.mesh.matrixWorld);
  }
}

type Slab = { body: Mover; face: Mover; foot: Mover; post: Post | null; key: number; hover: number; x: number };

export class World {
  readonly events: WorldOptions["onEvent"];
  private readonly gl: THREE.WebGLRenderer;
  readonly pipe: Pipeline;
  private readonly scene = new THREE.Scene();
  private readonly sunScene = new THREE.Scene();
  private readonly cam = new THREE.PerspectiveCamera(45, 1, 0.12, 130);
  private readonly shared: U;
  private readonly movers: Mover[] = [];
  private statics: { mesh: THREE.Mesh; twin: THREE.Mesh; box: THREE.Box3; map: string }[] = [];
  private floor: THREE.Object3D[] = [];
  private slabs: Slab[] = [];
  private products: { m: Mover; kind: string; inHand: boolean }[] = [];
  private robot!: { base: THREE.Object3D; upper: THREE.Object3D; fore: THREE.Object3D; hand: THREE.Object3D; f1: THREE.Object3D; f2: THREE.Object3D };
  private ram!: Mover;
  private pusher!: Mover;
  private dial!: Mover;
  private signs: Mover[] = [];
  private board!: Mover;
  private wall!: Mover;
  private wallAt!: THREE.InstancedBufferAttribute;
  private readonly wallOn = new Uint8Array(TILES);
  private readonly wallRank: number[] = [];
  private dust: THREE.Points | null = null;
  private readonly sunCam = { right: new THREE.Vector3(), up: new THREE.Vector3(), dir: SUN.clone() };
  private far!: THREE.WebGLRenderTarget;
  private farDone = false;
  private sunDone = false;
  private readonly textures: THREE.Texture[] = [];
  private readonly videos: { el: HTMLVideoElement; tex: THREE.VideoTexture }[] = [];
  private readonly shot: number[] = [];
  private crew!: Crew;
  private phone!: Phone;
  private party = 0;
  private beat = 0;
  private readonly bars = new Float32Array(6);
  private boardKey = 0;
  private flash = 0;
  private last = 0;
  private beats = 3.2;
  private beatSeen = 0;
  private readTold = -1e9;
  private time = 0;
  private dt = 1 / 60;
  private trauma = 0;
  private born = 0;
  private s = 0;
  private sv = 0;
  private want = 0;
  private readonly ptr = new THREE.Vector2();
  private readonly ptrS = new THREE.Vector2();
  private css = { w: 1, h: 1, dpr: 1 };
  private raf = 0;
  private slow = { n: 0, t: 0, calm: 0 };
  dialValue = 0.34;
  private dialS = 0.34;
  private lampRow = -2;
  private hoverKey = -1e9;
  ready = false;
  /** Set by tests and the still renderer: no clock, no damping. */
  manual = false;
  /** With `manual`: the moment before the lamps come on, which is what the first picture on the page shows. */
  early = false;
  readonly look: Look = { focus: 8, aperture: 0.3, exposure: 0.7, warm: new THREE.Vector3(1, 1, 1), haze: new THREE.Vector3(), blur: 0.5, dim: 1, steam: 1, glow: 0.13, amb: new THREE.Vector3() };

  constructor(private readonly canvas: HTMLCanvasElement, private readonly opt: WorldOptions) {
    this.events = opt.onEvent;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance" });
    this.gl.autoClear = false;
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.toneMapping = THREE.NoToneMapping;
    this.gl.info.autoReset = false;
    if (!this.gl.extensions.has("EXT_color_buffer_float") && !this.gl.extensions.has("EXT_color_buffer_half_float")) throw new Error("no float targets");
    this.gl.extensions.has("OES_texture_float_linear");
    canvas.addEventListener("webglcontextlost", this.lost);
    const v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
    this.shared = {
      uTime: { value: 0 }, uDay: { value: 1 }, uLamp: { value: 1 }, uLampFront: { value: -20 }, uBelt: { value: 0 }, uFlash: { value: 0 }, uBall: { value: new THREE.Vector4(80.6, 6, -0.9, 0) }, uFrame: { value: 0 }, uSun: { value: 1 },
      uSunDir: { value: SUN.clone().negate() }, uSunCol: v3(16, 13.8, 10.6), uSkyTint: v3(1, 1, 1), uEye: v3(), uFwd: v3(),
      uSunMat: { value: new THREE.Matrix4() }, uSunFar: { value: new THREE.Matrix4() },
      uRange: { value: new THREE.Vector2(HALL.env.day, HALL.env.night) }, uProbeAt: { value: HALL.probes.map((p) => new THREE.Vector3(...(p as [number, number, number]))) },
      uPointPos: { value: Array.from({ length: S.POINT_COUNT }, () => new THREE.Vector4(0, -50, 0, 1)) }, uPointCol: { value: Array.from({ length: S.POINT_COUNT }, () => new THREE.Vector3()) },
      tSun: { value: null }, tSunFar: { value: null }, tEnvDay: { value: null }, tEnvNight: { value: null }, tMat: { value: null }, tDecal: { value: null }, tGrunge: { value: null }, tMirror: { value: null },
      tPrev: { value: null }, tBounce: { value: null }, uPrevRes: { value: new THREE.Vector2(1, 1) }, uFlat: { value: 1 }, uFxA: { value: new THREE.Vector4(1, 0, 0, 0) }, uSunStep: { value: 0.03 },
      uRes: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2() },
      uVP: { value: new THREE.Matrix4() }, uPrevVP: { value: new THREE.Matrix4() }, uJitterVP: { value: new THREE.Matrix4() },
      tFilm: { value: null }, tPic: { value: null },
    };
    this.pipe = new Pipeline(this.gl, this.shared);
    this.pipe.tier = opt.tier;
    this.scene.matrixWorldAutoUpdate = false;
    this.sunScene.matrixWorldAutoUpdate = false;
    const { right, up, dir } = this.sunCam;
    right.set(1, 0, 0).addScaledVector(dir, -dir.x).normalize();
    up.crossVectors(right, dir).negate().normalize();
  }

  private readonly lost = (e: Event) => {
    e.preventDefault();
    this.stop();
    this.opt.onLost?.();
  };

  private lit(stat: boolean, extra: U = {}, mirror = false) {
    return new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: S.SURFACE_VERT, fragmentShader: S.SURFACE_FRAG, side: THREE.DoubleSide, toneMapped: false,
      defines: { DECAL: 0, STATIC: stat ? 1 : 0, MIRROR: mirror && this.pipe.q.mirror ? 1 : 0, SHADOW_TAPS: this.pipe.q.shadowTaps, SSR_STEPS: this.pipe.q.ssr, SSR_GROW: this.pipe.q.ssr ? `${this.pipe.q.ssr > 12 ? 1.3 : this.pipe.q.ssr > 9 ? 1.42 : 1.62}` : "1.0" },
      uniforms: { ...this.shared, tDay: { value: null }, tNight: { value: null }, uLightRange: { value: new THREE.Vector2(1, 1) }, uPrevModel: { value: new THREE.Matrix4() }, uStretch: { value: new THREE.Vector4() }, uGlow: { value: 1 }, uTurn: { value: new THREE.Matrix3() }, uPaint: { value: new THREE.Vector3(1, 1, 1) }, ...extra },
    });
  }

  private depthMat(stretch: THREE.Vector4) {
    return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.DEPTH_VERT, fragmentShader: S.DEPTH_FRAG, side: THREE.DoubleSide, uniforms: { uSunMat: this.shared.uSunMat, uStretch: { value: stretch } }, colorWrite: false });
  }

  private mover(geo: THREE.BufferGeometry, parent: THREE.Object3D = this.scene, shadow = true) {
    const mat = this.lit(false), stretch = new THREE.Vector4();
    const m = new Mover(new THREE.Mesh(geo, mat), shadow ? this.depthMat(stretch) : null, stretch);
    mat.uniforms.uStretch.value = stretch;
    mat.uniforms.uPrevModel.value = m.prev;
    parent.add(m.mesh);
    if (m.twin) this.sunScene.add(m.twin);
    this.movers.push(m);
    return m;
  }

  private screen(geo: THREE.BufferGeometry, defines: Record<string, number>, uniforms: U, parent: THREE.Object3D = this.scene) {
    const mat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: S.SCREEN_VERT, fragmentShader: S.SCREEN_FRAG, side: THREE.DoubleSide, toneMapped: false, defines: { SHADOW_TAPS: 1, ...defines },
      uniforms: {
        ...this.shared, uPrevModel: { value: new THREE.Matrix4() }, uSize: { value: new THREE.Vector2(1, 1) }, uPic: { value: new THREE.Vector4(0, 0, 1, 1) }, uFilm: { value: new THREE.Vector4(0, 0, 1, 1) },
        uUseFilm: { value: 0 }, uPower: { value: 1 }, uCorner: { value: 0.05 }, uLit: { value: 0 }, uScan: { value: 0 }, uFade: { value: 0 }, uHover: { value: 0 }, uBars: { value: this.bars }, uVerdict: { value: new THREE.Vector2() }, tText: { value: null }, uGaze: { value: new THREE.Vector4() }, uInk: { value: new THREE.Vector3(1, 1, 1) }, ...uniforms,
      },
    });
    const m = new Mover(new THREE.Mesh(geo, mat), null);
    mat.uniforms.uPrevModel.value = m.prev;
    parent.add(m.mesh);
    this.movers.push(m);
    return m;
  }

  async load(onProgress: (p: number) => void) {
    const { signal, small } = this.opt;
    let done = 0;
    const jobs = 14;
    const tick = <T,>(p: Promise<T>) => p.then((v) => (onProgress(++done / jobs), v));
    const map = (n: string) => tick(loadTexture(`${n}.webp`, signal, { half: small }));
    const [geo, fd, fn, nd, nn, sd, sn, ed, en, decals, grunge, pics, mats8] = await Promise.all([
      tick(loadGeometry(signal)), map("floor-day"), map("floor-night"), map("near-day"), map("near-night"), map("shell-day"), map("shell-night"),
      tick(loadTexture("probe-day.webp", signal, { mips: false })), tick(loadTexture("probe-night.webp", signal, { mips: false })),
      tick(loadTexture("decals.webp", signal, { flip: true, half: small, alpha: true })), tick(loadTexture("grunge.webp", signal, { repeat: true, srgb: false, half: small })),
      tick(loadTexture("posts.webp", signal, { flip: true, srgb: false })),
      tick(Promise.all(MATERIALS.map(([n]) => loadTexture(`mat-${n}${small ? "-s" : ""}.webp`, signal, { srgb: false, mips: false })))),
    ]);
    if (signal.aborted) return;
    pics.anisotropy = 4;
    this.textures.push(fd, fn, nd, nn, sd, sn, ed, en, decals, grunge, pics);
    decals.anisotropy = 4;
    this.shared.tEnvDay.value = ed; this.shared.tEnvNight.value = en; this.shared.tDecal.value = decals; this.shared.tMat.value = this.pipe.materialArray(mats8, MATERIALS.map((m) => m[1])); this.shared.tGrunge.value = grunge;
    this.shared.tPic.value = pics; this.shared.tFilm.value = pics;

    const maps = { floor: [fd, fn], near: [nd, nn], shell: [sd, sn] } as const;
    const mats = Object.fromEntries(Object.entries(maps).map(([k, [d, n]]) => {
      const m = this.lit(true, { tDay: { value: d }, tNight: { value: n }, uLightRange: { value: new THREE.Vector2(HALL.light[`${k}-day`], HALL.light[`${k}-night`]) } }, k === "floor");
      return [k, m];
    }));
    const still = this.depthMat(new THREE.Vector4());
    for (const c of geo.chunks) {
      const mesh = new THREE.Mesh(c.geo, mats[c.map]);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = { near: 1, shell: 2, floor: 3 }[c.map];
      const twin = new THREE.Mesh(c.geo, still);
      twin.frustumCulled = false;
      twin.matrixAutoUpdate = false;
      this.scene.add(mesh);
      this.sunScene.add(twin);
      if (c.map === "floor") this.floor.push(mesh);
      this.statics.push({ mesh, twin, box: c.geo.boundingBox!, map: c.map });
    }
    const family = getComputedStyle(this.canvas).getPropertyValue("--board-font").trim();
    if (family) await Promise.all([600, 800].map((w) => document.fonts.load(`${w} 40px ${family}`))).catch(() => {});
    if (signal.aborted) return;
    this.build(geo.movers);
    this.resize(this.css.w, this.css.h, this.css.dpr);
    // the whole hall as the sun sees it, once
    this.far = sunTarget(small ? 2048 : 4096, small ? 1024 : 2048);
    this.shared.tSunFar.value = this.far.depthTexture;
    this.shared.uSunFar.value = this.sunBox(HALL.probes[0][0] - 14, 88, this.far.width, this.far.height);
    this.scene.updateMatrixWorld(true);
    await Promise.all([this.gl.compileAsync(this.scene, this.cam), this.gl.compileAsync(this.sunScene, this.cam), this.compilePasses()]);
    onProgress(1);
    this.ready = true;
  }

  private async compilePasses() {
    const s = new THREE.Scene(), g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
    for (const m of this.pipe.materials()) s.add(new THREE.Mesh(g, m));
    await this.gl.compileAsync(s, this.cam);
  }

  private build(geo: Record<string, THREE.BufferGeometry>) {
    const quad = new THREE.BufferGeometry();
    quad.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    quad.setAttribute("aUv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
    quad.setIndex([0, 1, 2, 0, 2, 3]);

    for (let i = 0; i < 34; i++) this.slabs.push({ body: this.mover(geo.slab), face: this.screen(quad, {}, {}), foot: this.mover(geo.foot, this.scene, false), post: null, key: -1e9, hover: 0, x: 0 });
    for (const kind of ["lamp", "speaker", "sauce", "serum"]) for (let k = 0; k < 2; k++) {
      const m = this.mover(geo[kind]);
      m.mesh.visible = false;
      this.products.push({ m, kind, inHand: false });
    }
    // robot
    const base = new THREE.Group(), shoulder = new THREE.Group(), elbow = new THREE.Group(), wrist = new THREE.Group();
    base.position.copy(P(10.6, 2.35, 0.3));
    base.scale.setScalar(ROBOT);
    shoulder.position.y = 0.72; elbow.position.x = 1.15; wrist.position.x = 1.05;
    this.scene.add(base); base.add(shoulder); shoulder.add(elbow); elbow.add(wrist);
    this.mover(geo.r_base, base); this.mover(geo.r_upper, shoulder); this.mover(geo.r_fore, elbow); this.mover(geo.r_hand, wrist);
    const f1 = this.mover(geo.r_finger, wrist).mesh, f2 = this.mover(geo.r_finger, wrist).mesh;
    f2.rotation.y = Math.PI;
    this.robot = { base, upper: shoulder, fore: elbow, hand: wrist, f1, f2 };

    // printed labels: laid over the hall once it is drawn, before the floor mirrors it
    if (geo.decals) {
      const m = this.mover(geo.decals, this.scene, false), mat = m.mesh.material;
      mat.defines.DECAL = 1;
      mat.uniforms.uLightRange.value = new THREE.Vector2(HALL.light["decals-day"], HALL.light["decals-night"]);
      Object.assign(mat, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
      m.mesh.renderOrder = 5;
    }

    this.ram = this.mover(geo.ram);
    this.pusher = this.mover(geo.pusher);
    // the dial on its tilted plate
    const desk = new THREE.Group(), plate = new THREE.Group();
    desk.position.copy(P(75.2, -3.55, 0)); desk.rotation.y = THREE.MathUtils.degToRad(14);
    plate.position.y = 0.98; plate.rotation.z = THREE.MathUtils.degToRad(24);
    desk.add(plate); this.scene.add(desk);
    this.dial = this.mover(geo.dial, plate);
    this.dial.mesh.position.y = 0.09;
    for (const [n, y] of [["sign_a", 6.42], ["sign_b", 5.34]] as const) {
      if (!geo[n]) continue;
      const m = this.mover(geo[n]), mat = m.mesh.material;
      mat.defines.SIGN = 1;
      mat.uniforms.uTube = { value: new Float32Array(7) };
      mat.uniforms.uGap = { value: n === "sign_a" ? [-1.678, -0.965, -0.286, 0.395, 1.023, 1.703] : [-1.802, -1.048, -0.368, 0.287, 0.996, 1.667] }; // the gaps between the letters
      m.mesh.position.copy(P(1.2, 0, y));
      this.signs.push(m);
    }
    // the reader's board
    this.board = this.screen(quad, { BOARD: 1 }, { uSize: { value: new THREE.Vector2(4.62, 2.5) }, uCorner: { value: 0.03 }, uPower: { value: 1.5 }, tText: { value: this.boardText() } });
    this.board.mesh.rotation.y = THREE.MathUtils.degToRad(-14);
    this.board.mesh.position.copy(P(47.6, 3.3, 3.55)).add(new THREE.Vector3(0, 0, 0.014).applyEuler(this.board.mesh.rotation));
    // the wall
    const at = new Float32Array(TILES * 4), cell = new Float32Array(TILES * 4);
    for (let i = 0; i < TILES; i++) {
      const c = i % COLS, r = (i / COLS) | 0;
      at.set([(c - (COLS - 1) / 2) * (TILE_W + 0.085), (r - (ROWS - 1) / 2) * (TILE_H + 0.085), 0, 1e9], i * 4);
      const f = (i * 23 + r * 5) % 36, cx = f % 7, cy = (f / 7) | 0;
      cell.set([(cx * 180 + 2) / 1260, 1 - ((cy + 1) * 320 - 2) / 1920, 176 / 1260, 316 / 1920], i * 4);
      this.wallRank[i] = (((Math.sin(i * 78.233) * 43758.5453) % 1) + 1) % 1 * 0.55 + (Math.hypot(c - 7, (r - 1.5) * 2) / 8) * 0.45;
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", quad.getAttribute("position")); g.setAttribute("aUv", quad.getAttribute("aUv")); g.setIndex(quad.getIndex());
    this.wallAt = new THREE.InstancedBufferAttribute(at, 4);
    g.setAttribute("iAt", this.wallAt);
    g.setAttribute("iCell", new THREE.InstancedBufferAttribute(cell, 4));
    g.instanceCount = TILES;
    const black = new THREE.DataTexture(new Uint8Array([6, 6, 7, 255]), 1, 1);
    black.needsUpdate = true;
    this.textures.push(black);
    this.wall = this.screen(g, { WALL: 1 }, { uSize: { value: new THREE.Vector2(TILE_W, TILE_H) }, uCorner: { value: 0.045 }, uPower: { value: 2.1 }, tPic: { value: black }, tFilm: { value: black } });
    this.wall.mesh.position.set(84.27, 4.65, -1);
    this.wall.mesh.rotation.y = -Math.PI / 2;

    this.crew = new Crew({
      scene: this.scene, shared: this.shared, geo,
      part: (g, parent, shadow = true) => this.mover(g, parent, shadow),
      screen: (d, u, parent) => this.screen(quad, d, u, parent),
    });
    this.phone = new Phone({
      scene: this.scene, geo, font: getComputedStyle(this.canvas).getPropertyValue("--board-font").trim() || "sans-serif",
      part: (g, parent, shadow = true) => this.mover(g, parent, shadow),
      screen: (d, u, parent) => this.screen(quad, d, u, parent),
    }, (e, v) => {
      this.events?.(e, v);
      if (e !== "pickup") return;
      const p = this.phone.at;
      for (const side of [-1, 1]) this.crew.throwAt(1, p.x - 0.4, p.y + 1.2, p.z + side * 0.9, -1.2, 4.6, side * 1.4);
      for (const who of ["ziggy", "boss"]) this.crew.poke(who);
    });
    const bits = new THREE.Mesh(this.crew.bits, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.BURST_VERT, fragmentShader: S.BURST_FRAG, side: THREE.DoubleSide, defines: { SHADOW_TAPS: 1 }, uniforms: { ...this.shared, ...this.crew.burstUniforms() } }));
    bits.frustumCulled = false;
    bits.renderOrder = 4;
    this.scene.add(bits);

    if (this.pipe.q.dust) {
      const n = this.pipe.q.dust, seed = new Float32Array(n * 3).map(() => Math.random());
      const dg = new THREE.BufferGeometry();
      dg.setAttribute("position", new THREE.BufferAttribute(seed, 3));
      this.dust = new THREE.Points(dg, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.DUST_VERT, fragmentShader: S.DUST_FRAG, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { ...this.shared, uPix: { value: 1000 } } }));
      this.dust.frustumCulled = false;
      this.dust.renderOrder = 9;
      this.scene.add(this.dust);
    }
  }

  /** The words on the board: labels in red, one verdict in green, the other in blue. The bars are drawn live. */
  private boardText() {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 554;
    const x = c.getContext("2d")!;
    const font = getComputedStyle(this.canvas).getPropertyValue("--board-font").trim() || "sans-serif";
    x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 554);
    x.globalCompositeOperation = "lighter";
    x.textBaseline = "middle";
    x.fillStyle = "#f00";
    x.font = `800 58px ${font}`;
    x.fillText("Will it stop a thumb?", 48, 88);
    x.font = `700 38px ${font}`;
    ["Hook", "Format", "Length", "Sound", "Posting time", "Trend"].forEach((t, i) => x.fillText(t, 50, 554 * (0.335 + i * 0.098) + 2));
    x.fillRect(48, 142, 928, 3);
    x.textAlign = "right";
    x.font = `800 58px ${font}`;
    x.fillStyle = "#0f0"; x.fillText("Yes", 976, 88);
    x.fillStyle = "#00f"; x.fillText("No", 976, 88);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    this.textures.push(t);
    return t;
  }

  /** Films start once the page has settled: the belt's first, the wall's when you get near it. */
  private film(src: string, use: (t: THREE.VideoTexture) => void) {
    const el = document.createElement("video");
    Object.assign(el, { muted: true, loop: true, playsInline: true, preload: "auto", crossOrigin: "anonymous", src });
    const tex = new THREE.VideoTexture(el);
    tex.colorSpace = THREE.NoColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    this.videos.push({ el, tex });
    el.addEventListener("playing", () => use(tex), { once: true });
    el.play().catch(() => {});
  }
  private filmOn = false;
  private wallFilms = 0;
  startFilms() {
    if (this.filmOn) return;
    this.filmOn = true;
    this.film("/world/posts.mp4", (t) => {
      this.shared.tFilm.value = t;
      for (const s of this.slabs) s.face.u("tFilm").value = t;
      this.postFilm = true;
    });
  }
  private postFilm = false;
  private async wallMedia() {
    if (this.wallFilms) return;
    this.wallFilms = 1;
    try {
      const t = await loadTexture("/globe/films.webp", this.opt.signal, { flip: true, srgb: false });
      this.textures.push(t);
      this.wall.u("tPic").value = t;
      this.wall.u("tFilm").value = t;
      this.film("/globe/films.mp4", (v) => {
        this.wall.u("tFilm").value = v;
        this.wall.u("uUseFilm").value = 1;
      });
    } catch {
      this.wallFilms = 0;
    }
  }

  resize(w: number, h: number, dpr: number) {
    this.css = { w, h, dpr };
    this.cam.aspect = w / h;
    this.pipe.resize(w, h, dpr);
  }
  setScroll(s: number) {
    if (Number.isFinite(s)) this.want = s;
  }
  setPointer(x: number, y: number) {
    this.ptr.set(x, y);
  }

  private sunBox(x0: number, x1: number, tw: number, th: number, m = new THREE.Matrix4()) {
    const { right, up, dir } = this.sunCam;
    let r0 = 1e9, r1 = -1e9, u0 = 1e9, u1 = -1e9, d0 = 1e9, d1 = -1e9;
    const c = this.tmpV;
    for (const x of [x0, x1]) for (const y of [-0.2, 10.5]) for (const z of [-11.5, 9.5]) {
      c.set(x, y, z);
      const r = c.dot(right), u = c.dot(up), d = c.dot(dir);
      r0 = Math.min(r0, r); r1 = Math.max(r1, r); u0 = Math.min(u0, u); u1 = Math.max(u1, u); d0 = Math.min(d0, d); d1 = Math.max(d1, d);
    }
    // move in whole texels, so edges don't crawl
    const tr = (r1 - r0) / tw, tu = (u1 - u0) / th;
    const cr = Math.round((r0 + r1) / 2 / tr) * tr, cu = Math.round((u0 + u1) / 2 / tu) * tu, hr = (r1 - r0) / 2, hu = (u1 - u0) / 2;
    m.set(
      right.x / hr, right.y / hr, right.z / hr, -cr / hr,
      up.x / hu, up.y / hu, up.z / hu, -cu / hu,
      (2 * dir.x) / (d1 - d0), (2 * dir.y) / (d1 - d0), (2 * dir.z) / (d1 - d0), -(d1 + d0) / (d1 - d0),
      0, 0, 0, 1,
    );
    return m;
  }

  // ---------------------------------------------------------------- the line
  private point(i: number, x: number, y: number, z: number, r: number, cr: number, cg: number, cb: number) {
    (this.shared.uPointPos.value as THREE.Vector4[])[i].set(x, y, z, r);
    (this.shared.uPointCol.value as THREE.Vector3[])[i].set(cr, cg, cb);
  }

  private tell(e: WorldEvent, x: number) {
    const far = Math.abs(x - this.cam.position.x);
    if (this.events && far < 14) this.events(e, clamp(1.15 - far / 14));
  }

  private crossing(d: number) {
    const n = Math.floor(d);
    let a = 0, b = 0.6;
    for (let i = 0; i < 12; i++) {
      const m = (a + b) / 2;
      if (travel(n + m) < d) a = m;
      else b = m;
    }
    return n + (a + b) / 2;
  }

  private placeProduct(kind: string, slot: number) {
    return this.products.find((p) => p.kind === kind && p.m.key === slot) ?? this.products.find((p) => p.kind === kind && !p.m.mesh.visible) ?? this.products.find((p) => p.kind === kind)!;
  }

  private runLine(dt: number) {
    const b = this.beats, d = travel(b), N = Math.floor(b), h = hold(b);
    const camX = this.cam.position.x;
    (this.shared.uBelt as { value: number }).value = PRESS + d * STEP;

    // -------- the press: down, flash, and the new post rises with the head
    const TOP = 3.02;
    const lowest = BELT_TOP + 0.06;
    let ramY = TOP, rise = 1;
    if (h >= 0) {
      const down = ss(0, 0.26, h), up = ss(0.34, 0.95, h);
      ramY = mix(TOP, lowest, down * down) + (TOP - lowest) * up;
      if (h < 0.3) rise = 0;
    }
    this.ram.mesh.position.copy(P(PRESS, 0, ramY - 0.05));
    this.flash = Math.max(this.flash * Math.exp(-dt * 5.5), h >= 0.24 && h < 0.42 ? 1 : 0);
    this.shared.uFlash.value = this.flash;
    this.point(0, PRESS, 2.4, 0.7, 6, 9 * (0.5 + this.flash * 5), 9.5 * (0.5 + this.flash * 5), 5 * (0.35 + this.flash * 5));
    if (h >= 0.24 && this.beatSeen !== N) {
      this.beatSeen = N;
      this.tell("stamp", PRESS);
      this.trauma = Math.max(this.trauma, 0.75 * clamp(1.25 - Math.abs(PRESS - camX) / 9)); // you feel it through the floor
      if (this.near(PRESS)) for (const side of [-1, 1]) this.crew.throwAt(0, PRESS + side * 1.3, 1.12, 0.95, side * 1.6, 1.5, 2.2);
      if (!postOf(N + 1 - 13).good) this.tell("push", SORTER);
      else this.tell("copy", COPIER);
    }

    // -------- products: crate -> arm -> belt -> press
    for (const p of this.products) p.inHand = false;
    const seen = new Set<Mover>();
    const put = (n: number, pos: THREE.Vector3, yaw: number, sy = 1, glow = 1) => {
      const { m } = this.placeProduct(PRODUCT[brandOf(n)], n);
      m.become(n);
      m.mesh.position.copy(pos);
      m.mesh.rotation.y = yaw;
      m.mesh.scale.set(1 + (1 - sy) * 0.25, sy, 1 + (1 - sy) * 0.25);
      m.u("uGlow").value = glow;
      m.show(true);
      seen.add(m);
    };
    // on the belt: every fourth place, up to the press
    for (let n = Math.ceil(d); n <= d + 5.001; n++) {
      if (((n % 4) + 4) % 4 !== 0 || (n - d > 4.999 && h >= 0 && b % 1 < 0.97)) continue;
      const x = placeOf(n, d);
      let sy = 1;
      if (Math.abs(x - PRESS) < 0.05 && h >= 0) {
        if (h > 0.27) continue;
        sy = clamp((ramY - BELT_TOP) / 1.0, 0.05, 1);
      }
      put(n, P(x, 0, BELT_TOP), 0, sy);
    }
    this.arm(b, put);
    for (const p of this.products) if (!seen.has(p.m)) p.m.show(false);

    // -------- posts
    let si = 0;
    const near = (x: number) => Math.abs(x - camX) < 26;
    const lay = (key: number, n: number, pose: { x: number; y: number; z: number; lean?: number; yaw?: number; sy?: number; scale?: number; power?: number; foot?: boolean; lit?: number; scan?: number }) => {
      // keep each post on the same mesh from frame to frame
      let s = this.slabs.find((q) => q.key === key && !this.taken.has(q));
      if (!s) {
        while (si < this.slabs.length && (this.taken.has(this.slabs[si]) || this.kept.has(this.slabs[si].key))) si++;
        s = this.slabs[si];
        if (!s) return;
      }
      this.taken.add(s);
      const post = postOf(n);
      if (s.key !== key) {
        s.key = key; s.post = post; s.hover = 0;
        for (const m of [s.body, s.face, s.foot]) m.become(key);
        s.body.stretch.set((post.w - 1) / 2, (post.h - 1.78) / 2, 0, 0);
        (s.face.u("uSize").value as THREE.Vector2).set(post.w - 0.045, post.h - 0.045);
        (s.face.u("uPic").value as THREE.Vector4).fromArray(post.still);
        if (post.film) (s.face.u("uFilm").value as THREE.Vector4).fromArray(post.film);
      }
      s.x = pose.x;
      const sy = pose.sy ?? 1, sc = pose.scale ?? 1;
      const grp = this.tmpG;
      grp.position.set(pose.x, pose.z, -pose.y);
      grp.rotation.set(pose.lean ?? 0, pose.yaw ?? 0, 0, "YXZ");
      grp.scale.set(sc, sc * sy, sc);
      grp.updateMatrix();
      const set = (m: THREE.Mesh, y: number, z: number, sx = 1) => {
        m.matrixAutoUpdate = false;
        m.matrix.copy(grp.matrix).multiply(this.tmpM.makeTranslation(0, y, z));
        if (sx !== 1) m.matrix.multiply(this.tmpM.makeScale(sx, 1, 1));
        m.matrixWorldNeedsUpdate = true;
      };
      const foot = pose.foot ?? true;
      set(s.body.mesh, 0.09 + post.h / 2, 0);
      set(s.face.mesh, 0.09 + post.h / 2, 0.0365);
      set(s.foot.mesh, 0, 0);
      s.body.show(true); s.face.show(true); s.foot.show(foot);
      s.hover += ((key === this.hoverKey ? 1 : 0) - s.hover) * Math.min(1, dt * 10);
      s.face.u("uPower").value = (pose.power ?? 1) * 1.55 * (1 + s.hover * 0.25);
      s.face.u("uUseFilm").value = post.film && this.postFilm ? 1 : 0;
      s.face.u("uLit").value = pose.lit ?? 0;
      s.face.u("uScan").value = pose.scan ?? 0;
      s.face.u("uHover").value = s.hover;
    };
    this.kept.clear();
    this.taken.clear();
    const list: [number, number, Parameters<typeof lay>[2]][] = [];
    const lastN = Math.floor(d + 1e-6), firstN = Math.floor(d - (LEAVE - PRESS) / STEP) - 4;
    let reading = 0;
    for (let n = firstN; n <= lastN; n++) {
      const x = placeOf(n, d), post = postOf(n);
      const key = n * 3 + 1;
      if (x < PRESS - 0.01) continue;
      if (Math.abs(x - PRESS) < 0.05 && h >= 0 && !rise) continue;
      if (!post.good && x > SORTER - 0.02) {
        // pushed off, into the bin
        const gone = b - this.arrive(n, 13), t = gone;
        if (gone > 5.98) continue;
        const push = ss(0.06, 0.26, t), fall = clamp((t - 0.2) / 0.34);
        let y = -0.56 * push, z = BELT_TOP, lean = 0;
        const later = Math.min(2, Math.floor(Math.max(0, gone - 0.02) / 2)), into = ss(0.24, 0.5, gone % 2), back = later ? later - 1 + into : 0;
        if (fall > 0) {
          y = mix(-0.56, -2.95, fall * (2 - fall));
          z = BELT_TOP + 1.2 * fall - 1.97 * fall * fall;
          lean = -0.16 * fall - 0.18 * Math.sin(fall * Math.PI);
          y += back * 0.34;
        }
        const sink = ss(4.2, 5.9, gone);
        list.push([key, n, { x: SORTER + 0.35 * fall + (((n * 37) % 7) / 7 - 0.5) * 0.7 * fall, y, z: z - sink * 1.6, lean, yaw: (((n * 53) % 9) / 9 - 0.5) * 0.24 * fall, power: mix(1, 0.1, ss(0.15, 0.8, t)) }]);
        continue;
      }
      if (x > READER - 1.2 && x < READER + 0.6) reading = Math.max(reading, 1);
      if (x > READER && n > this.readTold) {
        this.readTold = n; this.boardKey = n;
        this.tell(post.good ? "good" : "read", READER);
        this.crew.react(post.good);
        if (post.good && this.near(READER)) this.crew.throwAt(1, READER + 0.5, 2.7, 0.4, 0.5, 1.6, 1.6);
      }
      const many = post.good && x > COPIER;
      for (let c = many ? -1 : 0; c <= (many ? 1 : 0); c++) {
        const xx = x + (c * 2 * STEP) / 3;
        if (many && c && xx < COPIER - 1.2) continue;
        if (xx < LEAVE) {
          if (!near(xx)) continue;
          const fresh = Math.abs(x - PRESS) < STEP ? Math.exp(-Math.max(0, x - PRESS) * 1.6) * (x - PRESS < 0.05 ? this.flash * 1.2 + 0.12 : 0.35) : 0;
          const copied = many ? Math.exp(-Math.max(0, xx - 64.8) * 1.5) * 0.45 * (xx > 64 ? 1 : 0) : 0;
          const sy = Math.abs(x - PRESS) < 0.05 && h >= 0 ? clamp((ramY - BELT_TOP - 0.02) / (post.h + 0.12), 0.02, 1) : 1;
          list.push([key + c, n, { x: xx, y: 0, z: BELT_TOP, sy, lit: fresh + copied, scan: 1 }]);
        } else {
          // off the end and up on to a channel
          const t0 = this.crossing(n + (LEAVE - PRESS) / STEP - (c * 2) / 3), f = (b - t0) / 1.25;
          const tile = this.tileOf(n * 3 + c);
          if (f >= 1) {
            if (f < 1.5) this.land(tile, n * 3 + c);
            continue;
          }
          if (camX < 56) continue;
          const e = f * f * (3 - 2 * f), g = 1 - e;
          const at = this.wallAt.array, tx = 84.1, ty = 4.65 + at[tile * 4 + 1], tz = -(-1 + at[tile * 4]);
          const cy = 2.0 + 3.4;
          const sc = mix(1, TILE_H / (post.h + 0.1), e);
          const px = g * g * LEAVE + 2 * g * e * 78.4 + e * e * tx, py = 2 * g * e * -0.5 + e * e * tz, pz = g * g * (BELT_TOP + 0.09 + post.h / 2) + 2 * g * e * cy + e * e * ty;
          list.push([key + c, n, { x: px, y: py, z: pz - (0.09 + post.h / 2) * sc, yaw: -(Math.PI / 2) * ss(0.05, 0.85, f), lean: Math.sin(f * Math.PI) * -0.25, scale: sc, foot: false, lit: 0.12 * Math.sin(f * Math.PI) }]);
        }
      }
    }
    for (const [k] of list) this.kept.add(k);
    for (const [k, n, pose] of list) lay(k, n, pose);
    for (const s of this.slabs) if (!this.taken.has(s)) {
      s.body.show(false); s.face.show(false); s.foot.show(false);
      s.key = -1e9;
    }

    // -------- pusher
    const dud = !postOf(Math.round(d) - 13).good;
    const push = h >= 0 && dud ? ss(0.1, 0.5, h) * (1 - ss(0.62, 1, h)) : 0;
    this.pusher.mesh.position.copy(P(SORTER, 1.12 - push * 1.62, 1.55));

    // -------- the reader's board
    const post = postOf(this.boardKey);
    for (let i = 0; i < 6; i++) this.bars[i] += (post.bars[i] - this.bars[i]) * Math.min(1, dt * (5 + i * 0.8));
    const v = this.board.u("uVerdict").value as THREE.Vector2;
    v.x += ((post.good ? 1 : 0) - v.x) * Math.min(1, dt * 14); v.y += ((post.good ? 0 : 1) - v.y) * Math.min(1, dt * 14);
    this.point(1, READER, 2.2, 0.55, 4.2, 5.5 * (0.4 + reading), 7 * (0.4 + reading), 0.3);
    const cop = Math.exp(-Math.abs(((d - (COPIER - PRESS) / STEP) % 2) - 1) * 2);
    this.point(2, 65.5, 2.3, 0.4, 4.5, 3 + 7 * cop, 4 + 8 * cop, 0.4);
  }
  private near(x: number) {
    return Math.abs(x - this.cam.position.x) < 13;
  }
  private readonly taken = new Set<Slab>();
  private readonly kept = new Set<number>();
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpG = new THREE.Object3D();
  private readonly tmpM = new THREE.Matrix4();
  /** The beat at which thing n comes to rest `k` places past the press. */
  private arrive(n: number, k: number) {
    return n + k - 0.4;
  }
  private tileOf(k: number) {
    return (((k * 17) % TILES) + TILES) % TILES;
  }
  private landed = new Map<number, number>();
  private land(tile: number, key: number) {
    if (this.landed.get(tile) === key) return;
    this.landed.set(tile, key);
    this.wallOn[tile] = 1;
    this.wallAt.array[tile * 4 + 3] = this.time;
    this.wallAt.needsUpdate = true;
    this.tell("land", 80);
  }

  private arm(b: number, put: (n: number, pos: THREE.Vector3, yaw: number, sy?: number, glow?: number) => void) {
    // a round takes four beats and ends with a product let go on the belt just before it moves
    const D = Math.ceil((b + 0.02 - 3) / 4) * 4 + 3, t = b + 0.02 - D; // -4..0
    const n = D + 5, kind = PRODUCT[brandOf(n)] as keyof typeof GRIP, [H, half] = GRIP[kind];
    const old = PRODUCT[brandOf(n - 4)] as keyof typeof GRIP, H0 = GRIP[old][0];
    const crate = P(12.4, 2.75, 0.76), place = P(placeOf(n, D), 0, BELT_TOP);
    const c0 = Math.atan2(-(crate.z + 2.35), crate.x - 10.6), p0 = Math.atan2(-(place.z + 2.35), place.x - 10.6);
    const rC = Math.hypot(crate.x - 10.6, crate.z + 2.35), rP = Math.hypot(place.x - 10.6, place.z + 2.35);
    const over = 0.4;
    const swingBack = ss(-3.7, -2.75, t), swing = ss(-1.85, -0.75, t);
    const yaw = t < -2.3 ? mix(p0, c0, swingBack) : mix(c0, p0, swing);
    const r = t < -2.3 ? mix(rP, rC, swingBack) : mix(rC, rP, swing);
    const Hh = t < -3.2 ? H0 : H;
    const grab = Hh - 0.15 + 0.546;
    const yPlace = place.y + grab, yCrate = crate.y + grab;
    let y: number;
    if (t < -2.3) y = mix(mix(yPlace, yPlace + over, ss(-3.98, -3.6, t)), yCrate, swingBack) + 0.55 * Math.sin(Math.PI * ss(-3.8, -2.45, t)) + (1 - ss(-2.8, -2.42, t)) * 0.25 * swingBack;
    else y = mix(yCrate, yPlace, ss(-1.5, -0.9, t)) + 0.62 * ss(-2.2, -1.7, t) * (1 - ss(-0.55, -0.1, t));
    const { base, upper, fore, hand, f1, f2 } = this.robot;
    base.rotation.y = yaw;
    const hy = y - (0.3 + 0.72 * ROBOT), L = Math.min(Math.hypot(r, hy), ARM1 + ARM2 - 0.01);
    const a = Math.atan2(hy, r), k1 = Math.acos(clamp((ARM1 * ARM1 + L * L - ARM2 * ARM2) / (2 * ARM1 * L), -1, 1)), k2 = Math.acos(clamp((ARM1 * ARM1 + ARM2 * ARM2 - L * L) / (2 * ARM1 * ARM2), -1, 1));
    upper.rotation.z = a + k1;
    fore.rotation.z = k2 - Math.PI;
    hand.rotation.z = -(upper.rotation.z + fore.rotation.z);
    const closed = ss(-2.42, -2.3, t) * (1 - ss(-0.1, -0.02, t)), g = (half + 0.045 + (1 - closed) * 0.09) / ROBOT;
    f1.position.x = g; f2.position.x = -g;
    // what it carries, and what waits in the crate
    if (t > -2.32) put(n, this.tmpV.set(10.6 + Math.cos(yaw) * r, y - grab, -2.35 - Math.sin(yaw) * r), yaw - p0);
    else put(n, this.tmpV.set(crate.x, crate.y - (1 - ss(-3.9, -3.1, t)) * 0.75, crate.z), c0 - p0);
  }

  // ---------------------------------------------------------------- a frame
  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.pace(now - this.last);
    this.last = now;
    this.step(dt);
  };

  /** Drops detail when the machine can't keep up, before anyone has to watch it stutter. */
  private pace(ms: number) {
    if (ms > 250 || this.time - this.born < 2.5) return;
    const p = this.slow;
    p.n++; p.t += ms;
    if (p.n < 50) return;
    const avg = p.t / p.n;
    p.n = p.t = 0;
    this.fps = Math.round(1000 / avg);
    if (!this.opt.auto) return;
    // room to spare for a good while: try the next size up, once
    this.calm = avg < 17.4 ? this.calm + 1 : 0;
    if (this.calm > 6 && this.pipe.scaleMul < 1 && !this.tried) {
      this.tried = true;
      this.pipe.scaleMul = Math.min(1, this.pipe.scaleMul / 0.84);
      this.pipe.resize(this.css.w, this.css.h, this.css.dpr);
    } else if (avg > 23) {
      if (this.pipe.scaleMul > 0.72) this.pipe.scaleMul *= 0.84;
      else if (this.pipe.tier > 0) this.setTier((this.pipe.tier - 1) as Tier, 0.9);
      else return;
      this.pipe.resize(this.css.w, this.css.h, this.css.dpr);
    }
  }
  private fps = 0;
  private calm = 0;
  private tried = false;
  setFx(k: keyof typeof FX, on: boolean) {
    this.pipe.fx[k] = on;
  }
  setTiming(on: boolean) {
    this.pipe.timing = on;
  }
  setView(n: number) {
    this.pipe.view = n;
  }
  /** For the look panel. */
  stats() {
    const r = this.counted, p = this.pipe;
    return { fps: this.fps, tier: p.tier, view: p.view, fx: { ...p.fx }, inside: `${p.inW}x${p.inH}`, outside: `${p.outW}x${p.outH}`, calls: r.calls, triangles: r.triangles, textures: this.gl.info.memory.textures, cost: [...p.cost] };
  }
  private readonly counted = { calls: 0, triangles: 0 };
  private setTier(t: Tier, mul: number) {
    this.pipe.tier = t;
    this.pipe.scaleMul = mul;
    for (const m of this.floor as THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>[]) if (!TIERS[t].mirror && m.material.defines.MIRROR) {
      m.material.defines.MIRROR = 0;
      m.material.needsUpdate = true;
    }
    if (this.dust) this.dust.geometry.setDrawRange(0, TIERS[t].dust);
  }

  /** Moves the world on by dt seconds and draws it. */
  step(dt: number) {
    if (!this.ready) return;
    const sh = this.shared, look = this.look;
    this.time += dt;
    this.dt = dt;
    const age = this.time - this.born;
    sh.uTime.value = this.time;

    // scroll, followed like a dolly on rails
    if (this.manual) this.s = this.want;
    else {
      const w = 7.5, x = this.s - this.want, e = Math.exp(-w * dt), c = this.sv + w * x;
      this.s = this.want + (x + c * dt) * e;
      this.sv = (this.sv - w * c * dt) * e;
      this.ptrS.lerp(this.ptr, 1 - Math.exp(-3.5 * dt));
    }
    const s = clamp(this.s, 0, 8), v = shotAt(s, ss(1.15, 0.72, this.cam.aspect), this.shot);
    this.dialS += (this.dialValue - this.dialS) * (1 - Math.exp(-8 * dt));

    const cam = this.cam, tall = ss(1.15, 0.72, cam.aspect);
    cam.position.copy(P(v[0], v[1], v[2]));
    const target = P(v[3], v[4], v[5] + 0.4 * this.party);
    cam.up.set(0, 1, 0);
    cam.lookAt(target);
    cam.updateMatrixWorld();
    const reach = cam.position.distanceTo(target);
    const t = this.time;
    cam.translateX(this.ptrS.x * 0.035 * reach + Math.sin(t * 0.43) * 0.012 + Math.sin(t * 0.91 + 1) * 0.006);
    cam.translateY(-this.ptrS.y * 0.018 * reach + Math.sin(t * 0.57 + 2) * 0.008);
    cam.position.y = Math.max(0.5, cam.position.y);
    cam.position.z = Math.min(8.6, cam.position.z);
    cam.lookAt(target);
    this.trauma = Math.max(0, this.trauma - dt * 1.9);
    if (this.trauma > 0 && this.pipe.fx.shake && !this.manual) {
      const k = this.trauma * this.trauma, n = (a: number) => Math.sin(t * 71 + a) * 0.6 + Math.sin(t * 113 + a * 2.7) * 0.4;
      cam.translateY(n(1) * k * 0.022);
      cam.rotateX(n(3) * k * 0.0042);
      cam.rotateZ(n(5) * k * 0.0052);
    }
    cam.fov = v[6] + (this.manual || !this.pipe.fx.shake ? 0 : 2.6 * ss(0.15, 1.8, Math.abs(this.sv))); // the lens opens a little as you run
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] -= (v[15] ?? 0) * (1 - tall);
    cam.projectionMatrix.elements[9] -= 0.17 * tall * ss(0.4, 1, s);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert();

    // the hour, and the lamps coming on row by row when you arrive
    const at6 = ss(5.85, 6.1, s);
    const dawn = this.manual ? (this.early ? DAWN : 1) : mix(DAWN, 1, ss(1.1, 3.6, age));
    const day = v[7] * dawn;
    sh.uDay.value = day;
    (sh.uSkyTint.value as THREE.Vector3).set(v[8], v[9], v[10]);
    (sh.uSunCol.value as THREE.Vector3).set(16 * v[8], 13.8 * v[9], 10.6 * v[10] * 1.0).multiplyScalar(ss(0, 0.5, v[7]));
    sh.uSun.value = v[11] * dawn;
    const front = this.manual ? (this.early ? -30 : 200) : -9 + Math.pow(Math.max(0, age - 0.25), 1.5) * 26;
    sh.uLampFront.value = front;
    const wild = ss(0.77, 0.92, this.dialS) * at6;
    if (wild > 0.5 && this.party <= 0.5) this.events?.("party", 1);
    this.party = wild;
    sh.uLamp.value = mix(1, 0.62, day) * (1 - 0.66 * wild);
    const row = Math.min(13, Math.floor(front / 6));
    if (row > this.lampRow && !this.manual) {
      this.lampRow = row;
      this.events?.("lamp", 0.8 / (1 + Math.max(0, row) * 0.35));
    }
    let signOn = 0;
    for (const [i, m] of this.signs.entries()) {
      const tubes = m.u("uTube").value as Float32Array;
      let sum = 0;
      for (let k = 0; k < 7; k++) sum += tubes[k] = this.manual ? (this.early ? 0 : 1) : tube(i * 7 + k, age - 1.05 - i * 0.3 - rnd(i * 7 + k) * 0.5, t);
      signOn += sum / 14;
    }

    // the line runs faster as the dial goes up
    const speed = mix(1, mix(0.45, 3.1, this.dialS * this.dialS * 0.6 + this.dialS * 0.4), at6) * (this.manual ? 0 : 1);
    this.beats += (dt / 1.9) * speed;
    this.crew.step({ t, dt, cam, ptr: this.ptrS, party: wild, night: 1 - day, still: this.manual });
    if (wild > 0.3 && Math.floor(t * TEMPO) !== this.beat) {
      this.beat = Math.floor(t * TEMPO);
      this.events?.("beat", wild);
      if (this.beat % 4 === 0) this.crew.throwAt(1, 78 + Math.random() * 4, 1.2, -2 + Math.random() * 5, 0, 5.5, 0);
    }
    this.phone.step({ t, dt, s, tall, ptr: this.ptrS, still: this.manual });
    this.crew.lights((...a) => this.point(...a), cam.position.x);
    this.runLine(dt);
    this.dial.mesh.rotation.y = THREE.MathUtils.degToRad(135 - 270 * this.dialS);

    // the wall fills as you walk up to it; at the desk the dial decides
    const level = mix(ss(4.85, 5.55, s) * 1.05, 0.1 + this.dialS * 0.95, at6);
    let dirty = false, lit = 0;
    for (let i = 0; i < TILES; i++) {
      const on = this.wallRank[i] < level ? 1 : 0;
      lit += on;
      if (on !== this.wallOn[i] && !(this.wallOn[i] && this.landed.has(i) && !at6)) {
        this.wallOn[i] = on;
        this.wallAt.array[i * 4 + 3] = on ? (this.manual ? -5 : this.time + Math.random() * 0.2) : 1e9;
        if (!on) this.landed.delete(i);
        dirty = true;
      }
    }
    if (dirty) this.wallAt.needsUpdate = true;
    this.wall.u("uFade").value = this.time;
    const w = lit / TILES;
    this.point(3, 80.5, 4.2, -0.5, 11, 26 * w, 23 * w, 24 * w);
    if (s < 2) this.point(4, -0.4, 5.7, 0, 9, 15 * signOn, 12 * signOn, 8.4 * signOn); // what the name over the gate throws on the steel around it
    else if (this.phone.glow > 0) {
      const g = this.phone.glow, p = this.phone.at;
      this.point(4, p.x - 2.3, p.y + 1.5, p.z + 1.1, 6, 24 * g, 20 * g, 16 * g); // a lamp of its own
    } else this.point(4, 76.4, 2.9, 3.4, 3, 2.2 * at6, 2.4 * at6, 1.1 * at6);
    if (s > 2.6) this.wallMedia();

    look.exposure = v[12]; look.aperture = v[13] * (tall ? 0.7 : 1); look.focus = v[14];
    look.haze.set(mix(0.035, 0.40 * v[8], day), mix(0.032, 0.42 * v[9], day), mix(0.036, 0.45 * v[10], day));
    look.amb.set(mix(0.1, 0.34 * v[8], day), mix(0.085, 0.34 * v[9], day), mix(0.075, 0.37 * v[10], day)).multiplyScalar(1 - 0.5 * wild);
    look.glow = mix(0.15, 0.09, day) + 0.05 * wild;
    this.draw(this.manual ? 1 : ss(0, 0.9, age));
  }

  private readonly nearSun = new THREE.Matrix4();
  private readonly tmpVP = new THREE.Matrix4();
  private readonly fr = new THREE.Frustum();
  private readonly fr2 = new THREE.Frustum();
  private draw(fade: number) {
    const sh = this.shared, cam = this.cam;
    this.scene.updateMatrixWorld();
    for (const m of this.movers) {
      m.before();
      (m.u("uTurn")?.value as THREE.Matrix3 | undefined)?.setFromMatrix4(m.mesh.matrixWorld);
    }

    const vp = this.tmpVP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.fr.setFromProjectionMatrix(vp);
    this.fr2.setFromProjectionMatrix(vp.multiply(FLIP));
    for (const c of this.statics) c.mesh.visible = this.fr.intersectsBox(c.box) || (c.map !== "floor" && this.fr2.intersectsBox(c.box));
    if (this.dust) (this.dust.material as THREE.RawShaderMaterial).uniforms.uPix.value = this.pipe.inH;

    if (!this.farDone) {
      const vis = this.movers.map((m) => m.twin?.visible);
      for (const m of this.movers) if (m.twin) m.twin.visible = false;
      this.pipe.depthOnly(this.sunScene, this.far, sh.uSunFar.value as THREE.Matrix4);
      this.movers.forEach((m, i) => m.twin && (m.twin.visible = vis[i]!));
      this.farDone = true;
    }
    if ((sh.uDay.value as number) > 0.01 || !this.sunDone) { // drawn once even at night: the shaders need a map to look at
      this.sunDone = true;
      const f = this.tmpV;
      cam.getWorldDirection(f);
      const mid = cam.position.x + f.x * 7, x0 = mid - 11, x1 = mid + 11;
      const m = this.sunBox(x0, x1, this.pipe.sun.width, this.pipe.sun.height, this.nearSun);
      for (const c of this.statics) c.twin.visible = c.map !== "floor" && c.box.max.x > x0 - 2 && c.box.min.x < x1 + 8;
      for (const c of this.movers) if (c.twin) c.twin.visible = c.mesh.visible;
      this.pipe.depthOnly(this.sunScene, this.pipe.sun, m);
      sh.uSunMat.value = m;
      sh.uSunStep.value = 0.5 * Math.hypot(m.elements[2], m.elements[6], m.elements[10]); // a metre, in the map's own depth
      for (const c of this.statics) c.twin.visible = true;
    }
    this.gl.info.reset();
    this.pipe.render(this.scene, cam, this.look, this.floor, fade, this.dt);
    this.counted.calls = this.gl.info.render.calls;
    this.counted.triangles = this.gl.info.render.triangles;
    for (const m of this.movers) m.after();
  }

  /** Walks the hall once behind the loader, so every picture is on the graphics card before anyone scrolls. */
  async warm() {
    this.manual = true;
    for (const s of [7.6, 6.4, 5.5, 4.5, 3.4, 2.4, 1.3, 0]) {
      this.want = s;
      this.step(1 / 60);
      await new Promise((r) => setTimeout(r));
      if (this.opt.signal.aborted) return;
    }
    // three frames against the clock, while the shutter is still down: better to start at the right size than to find out later
    if (this.opt.auto) for (const [i, s] of [3.4, 5.5].entries()) {
      this.want = s;
      this.step(1 / 60);
      this.pipe.finish();
      const t0 = performance.now();
      for (let k = 0; k < 3; k++) this.step(1 / 60);
      this.pipe.finish();
      const ms = (performance.now() - t0) / 3;
      if (ms > 17 && this.pipe.tier > 0) {
        this.setTier((this.pipe.tier - (ms > 34 && this.pipe.tier > 1 ? 2 : 1)) as Tier, 1);
        this.pipe.resize(this.css.w, this.css.h, this.css.dpr);
        if (!i) this.step(1 / 60);
      }
      await new Promise((r) => setTimeout(r));
      if (this.opt.signal.aborted) return;
    }
    this.manual = false;
    this.sv = 0;
    this.pipe.cut();
  }
  start() {
    if (this.raf || !this.ready) return;
    if (!this.born) {
      this.born = this.time || 1e-6;
      this.s = this.want;
      this.pipe.cut();
    }
    this.last = performance.now();
    for (const v of this.videos) v.el.play().catch(() => {});
    this.raf = requestAnimationFrame(this.frame);
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    for (const v of this.videos) v.el.pause();
  }

  // ---------------------------------------------------------------- hands on
  /** A worker, or one of the copier's eyes, under a point. */
  who(nx: number, ny: number) {
    const o = this.cam.position.clone(), d = new THREE.Vector3(nx, ny, 0.5).unproject(this.cam).sub(o).normalize();
    return this.crew.pick(new THREE.Ray(o, d))?.who ?? null;
  }
  poke(who: string) {
    this.crew.poke(who);
    this.events?.(who.startsWith("eye") ? "ow" : "poke", 1);
  }
  /** The key of the telephone under a point: the character it types. */
  key(nx: number, ny: number) {
    const o = this.cam.position.clone(), k = this.phone.pick(new THREE.Ray(o, new THREE.Vector3(nx, ny, 0.5).unproject(this.cam).sub(o).normalize()));
    this.phone.hover(k);
    return k;
  }
  typed(v: string) {
    this.phone?.type(v);
  }
  call(c: Call) {
    this.phone?.state(c);
  }
  /** Where a speech bubble goes, in shares of the picture. */
  bubble(who: string) {
    const p = this.crew.top(who, new THREE.Vector3());
    if (!p) return null;
    p.project(this.cam);
    return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, on: p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.1 };
  }
  /** The post under a point (-1..1 each way), nearest first. */
  pick(nx: number, ny: number): { post: Post; brand: string; key: number } | null {
    const inv = new THREE.Matrix4(), a = new THREE.Vector3(nx, ny, -1).unproject(this.cam), b = new THREE.Vector3(nx, ny, 0.99).unproject(this.cam);
    let best: Slab | null = null, bd = 1e9;
    for (const s of this.slabs) {
      if (!s.body.mesh.visible || !s.post) continue;
      inv.copy(s.body.mesh.matrixWorld).invert();
      const o = a.clone().applyMatrix4(inv), e = b.clone().applyMatrix4(inv).sub(o);
      const t = -o.z / e.z;
      if (t <= 0) continue;
      const x = o.x + e.x * t, y = o.y + e.y * t;
      if (Math.abs(x) < s.post.w / 2 && Math.abs(y) < s.post.h / 2 && t < bd) {
        bd = t;
        best = s;
      }
    }
    // nothing is picked through the press or the copier
    if (best && ((best.x > 60 && best.x < 65) || (best.x > 18 && best.x < 26 && Math.abs(best.x - PRESS) > 2))) best = null;
    return best ? { post: best.post!, brand: NAMES[best.post!.brand], key: best.key } : null;
  }
  hover(key: number | null) {
    this.hoverKey = key ?? -1e9;
  }
  /** Where the dial sits on the canvas, in -1..1, and how wide it looks (as a share of the height). */
  dialSpot() {
    const c = new THREE.Vector3().setFromMatrixPosition(this.dial.mesh.matrixWorld), e = c.clone().add(new THREE.Vector3(0, 0.3, 0));
    c.project(this.cam); e.project(this.cam);
    return { x: c.x, y: c.y, r: Math.abs(e.y - c.y) * 0.5, on: this.s > 5.85 };
  }

  dispose() {
    this.stop();
    this.canvas.removeEventListener("webglcontextlost", this.lost);
    for (const v of this.videos) { v.el.removeAttribute("src"); v.el.load(); v.tex.dispose(); }
    for (const t of this.textures) t.dispose();
    const mats = new Set<THREE.Material>(), geos = new Set<THREE.BufferGeometry>();
    for (const root of [this.scene, this.sunScene]) root.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) { geos.add(m.geometry); mats.add(m.material as THREE.Material); } });
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    this.far?.dispose();
    this.phone?.dispose();
    this.pipe.dispose();
    this.gl.dispose();
  }
}
