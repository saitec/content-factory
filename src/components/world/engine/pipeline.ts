import * as THREE from "three";
import * as S from "./shaders";

export type Tier = 0 | 1 | 2 | 3;
/** What each quality step pays for. `maxOut`: pixels on the canvas; `scale`: how much of that is truly drawn (the rest is rebuilt over time). */
export const TIERS = [
  { name: "low", maxOut: 1.0e6, scale: 0.67, sun: 1024, shadowTaps: 3, mirror: 0, air: 6, ao: 1, ssr: 0, gi: 0, dof: false, blur: false, dust: 0 },
  { name: "medium", maxOut: 1.6e6, scale: 0.7, sun: 1536, shadowTaps: 4, mirror: 0.33, air: 9, ao: 2, ssr: 9, gi: 6, dof: true, blur: false, dust: 300 },
  { name: "high", maxOut: 2.6e6, scale: 0.75, sun: 2048, shadowTaps: 6, mirror: 0.5, air: 14, ao: 2, ssr: 12, gi: 8, dof: true, blur: true, dust: 700 },
  { name: "ultra", maxOut: 4.2e6, scale: 0.9, sun: 3072, shadowTaps: 9, mirror: 0.6, air: 22, ao: 3, ssr: 16, gi: 12, dof: true, blur: true, dust: 1100 },
] as const;

/** Every effect, and whether it is on. The look panel (`/?look`) flips these. */
export const FX = { softSun: true, reflections: true, bounce: true, contact: true, shade: true, air: true, lens: true, motionBlur: true, bloom: true, streaks: true, aberration: true, sharpen: true, eye: true, vignette: true, grain: true, shake: true };
export const VIEWS = ["picture", "lit scene", "shade", "distance", "motion", "air", "bounced light", "bloom"] as const;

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
  private passes!: Record<"air" | "airBlur" | "combine" | "taa" | "dof" | "lens" | "down" | "up" | "streak" | "meter" | "view" | "film", THREE.RawShaderMaterial>;
  readonly fx: Record<keyof typeof FX, boolean> = { ...FX };
  view = 0;
  private air3!: THREE.WebGLRenderTarget;
  private readonly meter = [0, 1].map(() => target(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
  private readonly m4 = new THREE.Matrix4();
  private readonly flip = new THREE.Matrix4().makeScale(1, -1, 1);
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
    [this.air, this.air2, this.air3] = [0, 1, 2].map(() => target(aw, ah, { count: 2 }));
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
    (sh.uPrevRes.value as THREE.Vector2).set(w, h);
    sh.tPrev.value = this.comb.texture;
    sh.tBounce.value = this.air.textures[1];
    const st = this.bloom[Math.min(1, this.bloom.length - 1)];
    this.streaks = [0, 1].map(() => target(st.width, st.height));
    const v2 = (x = 0, y = 0) => ({ value: new THREE.Vector2(x, y) });
    const d = { value: depth };
    this.passes = {
      air: this.pass(S.AIR, { ...sh, tDepth: d, uInvVP: { value: new THREE.Matrix4() }, uProj: { value: 1 }, uSteam: { value: 1 }, uAmb: { value: new THREE.Vector3() }, uRes: v2(aw, ah), tCol: { value: this.scene.textures[0] }, tVel: { value: this.scene.textures[1] }, tWas: { value: this.air.textures[1] }, uGi: { value: 1 }, uBegin: { value: 1 } }, { AO_DIRS: q.ao, AIR_STEPS: q.air, GI_TAPS: q.gi }),
      airBlur: this.pass(S.AIR_BLUR, { tMap: { value: null }, tGi: { value: null }, tDepth: d, uDir: v2(), uNF: sh.uNF }),
      combine: this.pass(S.COMBINE, { tCol: { value: this.scene.textures[0] }, tAir: { value: this.air.textures[0] }, uOn: v2(1, 1), tDepth: d, uNF: sh.uNF, uHaze: { value: new THREE.Vector3() } }),
      taa: this.pass(S.TAA, { tNow: { value: this.comb.texture }, tWas: { value: null }, tVel: { value: this.scene.textures[1] }, tDepth: d, uIn: v2(w, h), uOut: v2(W, H), uJit: { value: this.jit }, uReset: { value: 1 } }),
      dof: this.pass(S.DOF, { tMap: { value: null }, tZ: { value: this.comb.texture }, uFocus: { value: 8 }, uAperture: { value: 0.5 }, uFrame: sh.uFrame, uRes: v2(W >> 1, H >> 1) }),
      lens: this.pass(S.LENS, { tMap: { value: null }, tDof: { value: this.dof?.texture ?? null }, tVel: { value: this.scene.textures[1] }, uBlur: { value: 0 }, uDofOn: { value: 0 }, uFrame: sh.uFrame, uRes: v2(W, H) }),
      down: this.pass(S.DOWN, { tMap: { value: null }, uPx: v2(), uFirst: { value: 0 } }),
      up: this.pass(S.UP, { tMap: { value: null }, uPx: v2(), uGain: { value: 0.62 } }, {}, { transparent: true, blending: THREE.NormalBlending }),
      streak: this.pass(S.STREAK, { tMap: { value: null }, uPx: v2(), uStep: { value: 1 }, uFirst: { value: 0 } }),
      meter: this.pass(S.METER, { tMap: { value: null }, tWas: { value: null }, uK: { value: 1 } }),
      view: this.pass(S.VIEW, { tMap: { value: null }, uMode: { value: 0 } }),
      film: this.pass(S.FILM, {
        tMeter: { value: null }, uFxB: { value: new THREE.Vector4() }, uFxC: { value: new THREE.Vector4() },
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

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, look: Look, hideInMirror: THREE.Object3D[], fade: number, dt = 1 / 60) {
    const { gl, shared: sh, passes: p, q } = this;
    const u = (m: THREE.RawShaderMaterial, k: string) => m.uniforms[k];
    this.frame++;
    sh.uFrame.value = this.frame % 64;
    const vp = this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const begin = this.reset, fx = this.fx, on = (b: boolean) => (b ? 1 : 0);
    if (begin) this.prevVP.copy(vp);
    (sh.uFxA.value as THREE.Vector4).set(on(fx.softSun), on(fx.reflections && !!q.ssr), on(fx.bounce && !!q.gi), on(fx.contact && !!q.ssr));
    const eye = sh.uEye.value as THREE.Vector3;
    (sh.uNF.value as THREE.Vector2).set(cam.near, cam.far);
    const VP = sh.uVP.value as THREE.Matrix4, JVP = sh.uJitterVP.value as THREE.Matrix4;
    (sh.uPrevVP.value as THREE.Matrix4).copy(this.prevVP);

    // what the polished floor sees
    this.time("floor mirror");
    if (this.mirror) {
      VP.copy(vp).multiply(this.flip);
      sh.uFlat.value = 1;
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
    sh.uFlat.value = begin; // nothing to look back at after a cut
    this.time("scene");
    gl.setRenderTarget(this.scene);
    gl.clear(true, true, false);
    gl.render(scene, cam);
    this.time("air and shade");

    (u(p.air, "uInvVP").value as THREE.Matrix4).copy(JVP).invert();
    u(p.air, "uProj").value = cam.projectionMatrix.elements[5] * 0.5;
    u(p.air, "uSteam").value = look.steam;
    (u(p.air, "uAmb").value as THREE.Vector3).copy(look.amb);
    u(p.air, "uGi").value = on(fx.bounce);
    u(p.air, "uBegin").value = begin;
    this.blit(p.air, this.air2);
    for (let i = 0; i < 2; i++) {
      const from = i ? this.air3 : this.air2, to = i ? this.air : this.air3, x = 1 - i, y = i;
      u(p.airBlur, "tMap").value = from.textures[0];
      u(p.airBlur, "tGi").value = from.textures[1];
      (u(p.airBlur, "uDir").value as THREE.Vector2).set(x / this.air.width, y / this.air.height);
      this.blit(p.airBlur, to);
    }
    (u(p.combine, "uHaze").value as THREE.Vector3).copy(look.haze);
    (u(p.combine, "uOn").value as THREE.Vector2).set(on(fx.shade), on(fx.air));
    this.blit(p.combine, this.comb);
    this.time("anti-aliasing");

    const was = this.hist[this.cur], now = this.hist[(this.cur ^= 1)];
    u(p.taa, "tWas").value = was.texture;
    u(p.taa, "uReset").value = this.reset;
    this.blit(p.taa, now);
    this.reset = 0;
    let out = now.texture;

    this.time("lens");
    const dof = this.dof && fx.lens && look.aperture > 0.02;
    const smear = q.blur && fx.motionBlur ? look.blur : 0;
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

    this.time("bloom");
    let src = out, sw = this.outW, shh = this.outH;
    this.bloom.forEach((b, i) => {
      u(p.down, "tMap").value = src;
      (u(p.down, "uPx").value as THREE.Vector2).set(1 / sw, 1 / shh);
      u(p.down, "uFirst").value = i ? 0 : 1;
      this.blit(p.down, b);
      src = b.texture; sw = b.width; shh = b.height;
    });
    // the eye, before the bloom is folded back together
    const [seen, sees] = this.frame % 2 ? this.meter : [this.meter[1], this.meter[0]];
    u(p.meter, "tMap").value = src;
    u(p.meter, "tWas").value = seen.texture;
    u(p.meter, "uK").value = begin ? 1 : 1 - Math.exp(-dt * 1.6);
    this.blit(p.meter, sees);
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

    this.time("film");
    if (this.view) {
      u(p.view, "tMap").value = [null, this.scene.textures[0], this.air.textures[0], this.comb.texture, this.scene.textures[1], this.air.textures[0], this.air.textures[1], this.bloom[0].texture][this.view];
      u(p.view, "uMode").value = [0, 1, 2, 3, 4, 1, 1, 1][this.view];
      this.blit(p.view, null);
      this.time(null);
      this.prevVP.copy(vp);
      return;
    }
    u(p.film, "tMeter").value = sees.texture;
    (u(p.film, "uFxB").value as THREE.Vector4).set(on(fx.aberration), on(fx.sharpen), on(fx.bloom), on(fx.streaks));
    (u(p.film, "uFxC").value as THREE.Vector4).set(on(fx.eye), on(fx.vignette), on(fx.grain), 0);
    u(p.film, "tMap").value = out;
    u(p.film, "uExposure").value = look.exposure;
    u(p.film, "uGlowUp").value = look.glow;
    u(p.film, "uFadeIn").value = fade;
    u(p.film, "uDim").value = look.dim;
    (u(p.film, "uWarm").value as THREE.Vector3).copy(look.warm);
    this.blit(p.film, null);
    this.time(null);
    this.prevVP.copy(vp);
  }

  /** Milliseconds on the graphics card, pass by pass, while the look panel is open. Null where the browser won't say. */
  readonly cost = new Map<string, number>();
  timing = false;
  private query: WebGLQuery | null = null;
  private readonly asked: { name: string; q: WebGLQuery }[] = [];
  private time(name: string | null) {
    const g = this.gl.getContext() as WebGL2RenderingContext, ext = this.timing || this.query ? (g.getExtension("EXT_disjoint_timer_query_webgl2") as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null) : null;
    if (!ext) return;
    if (this.query) g.endQuery(ext.TIME_ELAPSED_EXT);
    this.query = null;
    if (name && this.timing && this.asked.length < 40) {
      this.query = g.createQuery();
      g.beginQuery(ext.TIME_ELAPSED_EXT, this.query);
      this.asked.push({ name, q: this.query });
    }
    while (this.asked.length && this.asked[0].q !== this.query && g.getQueryParameter(this.asked[0].q, g.QUERY_RESULT_AVAILABLE)) {
      const { name: n, q } = this.asked.shift()!, ms = g.getQueryParameter(q, g.QUERY_RESULT) / 1e6;
      if (!g.getParameter(ext.GPU_DISJOINT_EXT)) this.cost.set(n, (this.cost.get(n) ?? ms) * 0.9 + ms * 0.1);
      g.deleteQuery(q);
    }
  }
  /** Waits until everything asked for so far is really drawn. */
  finish() {
    this.gl.readRenderTargetPixels(this.meter[0], 0, 0, 1, 1, new Uint16Array(4));
  }

  cut() {
    this.reset = 1;
  }

  dispose(all = true) {
    if (this.passes) for (const m of Object.values(this.passes)) m.dispose();
    this.scene?.depthTexture?.dispose();
    for (const t of [this.scene, this.mirror, this.air, this.air2, this.air3, this.comb, ...(this.hist ?? []), this.dof, this.lens, ...this.bloom, ...this.streaks]) t?.dispose();
    this.mirror = this.dof = this.lens = null;
    this.bloom = [];
    this.streaks = [];
    if (all) {
      this.sun?.dispose();
      for (const m of this.meter) m.dispose();
    }
  }
}
