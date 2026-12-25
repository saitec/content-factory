import * as THREE from "three";
import * as S from "./shaders";

export type Tier = 0 | 1 | 2 | 3;
/** What each quality step pays for. `maxOut`: pixels on the canvas; `scale`: how much of that is truly drawn (the rest is rebuilt over time). */
export const TIERS = [
  { name: "low", maxOut: 1.0e6, scale: 0.67, sun: 1024, shadowTaps: 3, mirror: 0, air: 6, ao: 1, dof: false, blur: false, dust: 0 },
  { name: "medium", maxOut: 1.6e6, scale: 0.7, sun: 1536, shadowTaps: 4, mirror: 0.33, air: 9, ao: 2, dof: true, blur: false, dust: 300 },
  { name: "high", maxOut: 2.6e6, scale: 0.75, sun: 2048, shadowTaps: 6, mirror: 0.5, air: 14, ao: 2, dof: true, blur: true, dust: 700 },
  { name: "ultra", maxOut: 4.2e6, scale: 0.9, sun: 3072, shadowTaps: 9, mirror: 0.6, air: 22, ao: 3, dof: true, blur: true, dust: 1100 },
] as const;

type U = Record<string, { value: unknown }>;
const HF = THREE.HalfFloatType;

function target(w: number, h: number, o: THREE.RenderTargetOptions = {}) {
  return new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: HF, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
}

export function sunTarget(w: number, h: number) {
  const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true, format: THREE.RedFormat });
  const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  d.compareFunction = THREE.LessEqualCompare;
  d.minFilter = d.magFilter = THREE.LinearFilter;
  t.depthTexture = d;
  return t;
}

const HALTON = Array.from({ length: 16 }, (_, i) => {
  const h = (b: number) => {
    let f = 1, r = 0;
    for (let k = i + 1; k > 0; k = Math.floor(k / b)) r += (f /= b) * (k % b);
    return r - 0.5;
  };
  return [h(2), h(3)] as const;
});

export type Look = { focus: number; aperture: number; exposure: number; warm: THREE.Vector3; haze: THREE.Vector3; blur: number; dim: number; steam: number; glow: number; amb: THREE.Vector3 };

/**
 * The frame, start to finish:
 *   sun depth -> floor mirror (half size, blurred) -> lit scene + motion -> contact shade and light in the air
 *   -> temporal anti-aliasing and upscale -> lens blur -> motion blur -> bloom -> film
 */
export class Pipeline {
  tier: Tier = 2;
  scaleMul = 1;
  frame = 0;
  outW = 1;
  outH = 1;
  inW = 1;
  inH = 1;
  sun!: THREE.WebGLRenderTarget;
  readonly shared: U;
  private cur = 0;
  private reset = 1;
  private scene!: THREE.WebGLRenderTarget;
  private mirror: THREE.WebGLRenderTarget | null = null;
  private air!: THREE.WebGLRenderTarget;
  private air2!: THREE.WebGLRenderTarget;
  private comb!: THREE.WebGLRenderTarget;
  private hist!: THREE.WebGLRenderTarget[];
  private dof: THREE.WebGLRenderTarget | null = null;
  private lens: THREE.WebGLRenderTarget | null = null;
  private bloom: THREE.WebGLRenderTarget[] = [];
  private streaks: THREE.WebGLRenderTarget[] = [];
  private readonly tri: THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>;
  private readonly flat = new THREE.Scene();
  private readonly dummy = new THREE.Camera();
  private passes!: Record<"air" | "airBlur" | "combine" | "taa" | "dof" | "lens" | "down" | "up" | "streak" | "film", THREE.RawShaderMaterial>;
  private readonly prevVP = new THREE.Matrix4();
  private readonly jit = new THREE.Vector2();

  constructor(readonly gl: THREE.WebGLRenderer, shared: U) {
    this.shared = shared;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
    this.tri = new THREE.Mesh(g, new THREE.RawShaderMaterial());
    this.tri.frustumCulled = false;
    this.flat.add(this.tri);
    this.flat.matrixWorldAutoUpdate = false;
  }

  get q() {
    return TIERS[this.tier];
  }

  private pass(frag: string, u: U, defines: Record<string, number> = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) {
    return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: S.FULL, fragmentShader: frag, uniforms: u, defines, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
  }

  private mats: THREE.WebGLArrayRenderTarget | null = null;
  /** Cuts the materials' relief on the graphics card: one array texture, one layer each. */
  materialArray(maps: THREE.Texture[], deep: readonly number[]) {
    const n = (maps[0].image as ImageBitmap).height, gl = this.gl;
    const rt = (this.mats = new THREE.WebGLArrayRenderTarget(n, n, maps.length, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
    rt.texture.wrapS = rt.texture.wrapT = THREE.RepeatWrapping;
    rt.texture.anisotropy = this.tier > 1 ? 8 : 4;
    rt.texture.generateMipmaps = true;
    rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
    const m = this.pass(S.MATERIAL, { tMap: { value: null }, uDeep: { value: 1 }, uPx: { value: new THREE.Vector2(1 / n, 1 / n) } });
    maps.forEach((t, i) => {
      m.uniforms.tMap.value = t;
      m.uniforms.uDeep.value = deep[i] * 6;
      this.tri.material = m;
      gl.setRenderTarget(rt, i);
      gl.render(this.flat, this.dummy);
      t.dispose();
    });
    gl.setRenderTarget(null);
    m.dispose();
    return rt.texture;
  }

  /** (Re)builds every buffer for a canvas of this many CSS pixels. */
  resize(cssW: number, cssH: number, dpr: number) {
    const q = this.q;
    const want = cssW * cssH * dpr * dpr;
    const k = Math.min(1, Math.sqrt(q.maxOut / want)) * dpr;
    const W = Math.max(2, Math.round(cssW * k)), H = Math.max(2, Math.round(cssH * k));
    const s = q.scale * this.scaleMul;
    const w = Math.round(W * s), h = Math.round(H * s);
    if (W === this.outW && H === this.outH && w === this.inW && h === this.inH && this.scene) return;
    this.dispose(false);
    this.outW = W; this.outH = H; this.inW = w; this.inH = h;
    this.gl.setPixelRatio(1);
    this.gl.setSize(W, H, false);

    const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.scene = target(w, h, { count: 2, depthBuffer: true, depthTexture: depth });
    this.scene.textures[1].minFilter = this.scene.textures[1].magFilter = THREE.NearestFilter;
    if (q.mirror) this.mirror = target(w * q.mirror, h * q.mirror, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const aw = w >> 1, ah = h >> 1;
    this.air = target(aw, ah);
    this.air2 = target(aw, ah);
    this.comb = target(w, h);
    this.hist = [target(W, H), target(W, H)];
    if (q.dof) this.dof = target(W >> 1, H >> 1);
    if (q.dof || q.blur) this.lens = target(W, H);
    for (let i = 0, bw = W >> 1, bh = H >> 1; i < 6 && bh > 6; i++, bw >>= 1, bh >>= 1) this.bloom.push(target(bw, bh));
    if (!this.sun || this.sun.width !== q.sun) {
      this.sun?.dispose();
      this.sun = sunTarget(q.sun, q.sun);
    }
    const sh = this.shared;
    sh.tSun.value = this.sun.depthTexture;
    sh.tMirror.value = this.mirror?.texture ?? null;
    (sh.uRes.value as THREE.Vector2).set(w, h);
    const st = this.bloom[Math.min(1, this.bloom.length - 1)];
    this.streaks = [0, 1].map(() => target(st.width, st.height));
    const v2 = (x = 0, y = 0) => ({ value: new THREE.Vector2(x, y) });
    const d = { value: depth };
    this.passes = {
      air: this.pass(S.AIR, { ...sh, tDepth: d, uInvVP: { value: new THREE.Matrix4() }, uProj: { value: 1 }, uSteam: { value: 1 }, uAmb: { value: new THREE.Vector3() }, uRes: v2(aw, ah) }, { AO_DIRS: q.ao, AIR_STEPS: q.air }),
      airBlur: this.pass(S.AIR_BLUR, { tMap: { value: null }, tDepth: d, uDir: v2(), uNF: sh.uNF }),
      combine: this.pass(S.COMBINE, { tCol: { value: this.scene.textures[0] }, tAir: { value: this.air.texture }, tDepth: d, uNF: sh.uNF, uHaze: { value: new THREE.Vector3() } }),
      taa: this.pass(S.TAA, { tNow: { value: this.comb.texture }, tWas: { value: null }, tVel: { value: this.scene.textures[1] }, tDepth: d, uIn: v2(w, h), uOut: v2(W, H), uJit: { value: this.jit }, uReset: { value: 1 } }),
      dof: this.pass(S.DOF, { tMap: { value: null }, tZ: { value: this.comb.texture }, uFocus: { value: 8 }, uAperture: { value: 0.5 }, uFrame: sh.uFrame, uRes: v2(W >> 1, H >> 1) }),
      lens: this.pass(S.LENS, { tMap: { value: null }, tDof: { value: this.dof?.texture ?? null }, tVel: { value: this.scene.textures[1] }, uBlur: { value: 0 }, uDofOn: { value: 0 }, uFrame: sh.uFrame, uRes: v2(W, H) }),
      down: this.pass(S.DOWN, { tMap: { value: null }, uPx: v2(), uFirst: { value: 0 } }),
      up: this.pass(S.UP, { tMap: { value: null }, uPx: v2(), uGain: { value: 0.62 } }, {}, { transparent: true, blending: THREE.NormalBlending }),
      streak: this.pass(S.STREAK, { tMap: { value: null }, uPx: v2(), uStep: { value: 1 }, uFirst: { value: 0 } }),
      film: this.pass(S.FILM, {
        tStreak: { value: this.streaks[0].texture }, tGrunge: sh.tGrunge, uGlowUp: { value: 0.12 }, tMap: { value: null }, tBloom: { value: this.bloom[0].texture }, uExposure: { value: 1 }, uTime: sh.uTime, uSharp: { value: s < 0.95 ? 0.9 : 0.5 }, uFadeIn: { value: 1 }, uDim: { value: 1 }, uRes: v2(W, H), uWarm: { value: new THREE.Vector3(1, 1, 1) },
      }),
    };
    this.reset = 1;
  }

  materials() {
    return Object.values(this.passes);
  }

  private blit(m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.tri.material = m;
    this.gl.setRenderTarget(to);
    this.gl.render(this.flat, this.dummy);
  }

  depthOnly(scene: THREE.Scene, to: THREE.WebGLRenderTarget, mat: THREE.Matrix4) {
    const keep = this.shared.uSunMat.value;
    this.shared.uSunMat.value = mat;
    this.gl.setRenderTarget(to);
    this.gl.clear(true, true, false);
    this.gl.render(scene, this.dummy);
    this.shared.uSunMat.value = keep;
  }

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, look: Look, hideInMirror: THREE.Object3D[], fade: number) {
    const { gl, shared: sh, passes: p, q } = this;
    const u = (m: THREE.RawShaderMaterial, k: string) => m.uniforms[k];
    this.frame++;
    sh.uFrame.value = this.frame % 64;
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (this.reset) this.prevVP.copy(vp);
    const eye = sh.uEye.value as THREE.Vector3;
    (sh.uNF.value as THREE.Vector2).set(cam.near, cam.far);
    const VP = sh.uVP.value as THREE.Matrix4, JVP = sh.uJitterVP.value as THREE.Matrix4;
    (sh.uPrevVP.value as THREE.Matrix4).copy(this.prevVP);

    // what the polished floor sees
    if (this.mirror) {
      const flip = new THREE.Matrix4().makeScale(1, -1, 1);
      VP.copy(vp).multiply(flip);
      JVP.copy(VP);
      eye.setFromMatrixPosition(cam.matrixWorld);
      eye.y *= -1;
      for (const o of hideInMirror) o.visible = false;
      gl.setRenderTarget(this.mirror);
      gl.clear(true, true, false);
      gl.render(scene, cam);
      for (const o of hideInMirror) o.visible = true;
    }

    // the scene itself, a fraction of a pixel off
    const j = HALTON[this.frame % 16];
    this.jit.set(j[0], j[1]);
    VP.copy(vp);
    JVP.makeTranslation((2 * j[0]) / this.inW, (2 * j[1]) / this.inH, 0).multiply(vp);
    eye.setFromMatrixPosition(cam.matrixWorld);
    gl.setRenderTarget(this.scene);
    gl.clear(true, true, false);
    gl.render(scene, cam);

    (u(p.air, "uInvVP").value as THREE.Matrix4).copy(JVP).invert();
    u(p.air, "uProj").value = cam.projectionMatrix.elements[5] * 0.5;
    u(p.air, "uSteam").value = look.steam;
    (u(p.air, "uAmb").value as THREE.Vector3).copy(look.amb);
    this.blit(p.air, this.air);
    for (const [from, to, x, y] of [[this.air, this.air2, 1, 0], [this.air2, this.air, 0, 1]] as const) {
      u(p.airBlur, "tMap").value = from.texture;
      (u(p.airBlur, "uDir").value as THREE.Vector2).set(x / this.air.width, y / this.air.height);
      this.blit(p.airBlur, to);
    }
    (u(p.combine, "uHaze").value as THREE.Vector3).copy(look.haze);
    this.blit(p.combine, this.comb);

    const was = this.hist[this.cur], now = this.hist[(this.cur ^= 1)];
    u(p.taa, "tWas").value = was.texture;
    u(p.taa, "uReset").value = this.reset;
    this.blit(p.taa, now);
    this.reset = 0;
    let out = now.texture;

    const dof = this.dof && look.aperture > 0.02;
    const smear = q.blur ? look.blur : 0;
    if (this.lens && (dof || smear > 0.02)) {
      if (dof) {
        u(p.dof, "tMap").value = out;
        u(p.dof, "uFocus").value = look.focus;
        u(p.dof, "uAperture").value = look.aperture;
        this.blit(p.dof, this.dof);
      }
      u(p.lens, "tMap").value = out;
      u(p.lens, "uDofOn").value = dof ? 1 : 0;
      u(p.lens, "uBlur").value = smear;
      this.blit(p.lens, this.lens);
      out = this.lens.texture;
    }

    let src = out, sw = this.outW, shh = this.outH;
    this.bloom.forEach((b, i) => {
      u(p.down, "tMap").value = src;
      (u(p.down, "uPx").value as THREE.Vector2).set(1 / sw, 1 / shh);
      u(p.down, "uFirst").value = i ? 0 : 1;
      this.blit(p.down, b);
      src = b.texture; sw = b.width; shh = b.height;
    });
    // sideways streaks, from the second bloom level before the rest is folded back in
    [2, 7, 24].forEach((step, i) => {
      const from = i ? this.streaks[(i + 1) % 2] : this.bloom[Math.min(1, this.bloom.length - 1)], to = this.streaks[i % 2];
      u(p.streak, "tMap").value = from.texture;
      u(p.streak, "uStep").value = step / 4;
      u(p.streak, "uFirst").value = i ? 0 : 1;
      (u(p.streak, "uPx").value as THREE.Vector2).set(1 / to.width, 1 / to.height);
      this.blit(p.streak, to);
    });
    const auto = gl.autoClear;
    gl.autoClear = false;
    for (let i = this.bloom.length - 1; i > 0; i--) {
      const b = this.bloom[i];
      u(p.up, "tMap").value = b.texture;
      (u(p.up, "uPx").value as THREE.Vector2).set(1 / b.width, 1 / b.height);
      this.blit(p.up, this.bloom[i - 1]);
    }
    gl.autoClear = auto;

    u(p.film, "tMap").value = out;
    u(p.film, "uExposure").value = look.exposure;
    u(p.film, "uGlowUp").value = look.glow;
    u(p.film, "uFadeIn").value = fade;
    u(p.film, "uDim").value = look.dim;
    (u(p.film, "uWarm").value as THREE.Vector3).copy(look.warm);
    this.blit(p.film, null);
    this.prevVP.copy(vp);
  }

  cut() {
    this.reset = 1;
  }

  dispose(all = true) {
    if (this.passes) for (const m of Object.values(this.passes)) m.dispose();
    this.scene?.depthTexture?.dispose();
    for (const t of [this.scene, this.mirror, this.air, this.air2, this.comb, ...(this.hist ?? []), this.dof, this.lens, ...this.bloom, ...this.streaks]) t?.dispose();
    this.mirror = this.dof = this.lens = null;
    this.bloom = [];
    this.streaks = [];
    if (all) this.sun?.dispose();
  }
}
