import * as T from "three";

/**
 * The camera's film. The scene is drawn many times, each time a little different (lens, lights, sub-pixel, shutter),
 * and every picture lands here and is averaged. Soft shadows, focus, smooth edges and soft room light all come from that.
 * Everything stays linear until the one grade at the end.
 */
const VERT = "varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }";
const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 v;\n${fragmentShader}`, uniforms, depthTest: false, depthWrite: false, toneMapped: false });

const GRADE = `
uniform sampler2D a, b1, b2, b3; uniform float exposure, time, bloom; uniform vec2 px;
vec3 curve(vec3 x) { vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232; }
vec3 agx(vec3 c) {
  c = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104) * c;
  c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
  c = curve(c);
  // a gentle look: a little more colour and contrast than flat
  float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.16)); c = mix(vec3(l), c, 1.22);
  c = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116) * c;
  return pow(max(c, 0.), vec3(2.2));
}
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec3 c = texture2D(a, v).rgb;
  vec3 glow = (texture2D(b1, v).rgb + texture2D(b2, v).rgb + texture2D(b3, v).rgb) / 3.;
  c = (c + glow * bloom) * exposure;
  vec2 q = (v - .5) * vec2(1.05, 1.); c *= mix(1., .5, smoothstep(.12, .62, dot(q, q) * 1.5));
  c = agx(c);
  c = mix(c, 1. - (1. - c) * (1. - vec3(.0042, .0048, .0062)), 1.); // blacks are a touch up, and cool
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float n = hash(gl_FragCoord.xy + time) + hash(gl_FragCoord.xy + time + 71.3) - 1.;
  gl_FragColor = vec4(c + n * (.007 + .009 * (1. - c.g)), 1.);
}`;

export class Film {
  private one: T.WebGLRenderTarget;
  private mean: T.WebGLRenderTarget[];
  private hist: T.WebGLRenderTarget[];
  private glow: T.WebGLRenderTarget[];
  private quad = new T.Mesh(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
  private cam = new T.Camera();
  private add = pass("uniform sampler2D a, b; uniform float k; void main(){ vec3 x = texture2D(b, v).rgb; x = max(x, 0.); x *= min(1., 3.5 / max(max(x.r, x.g), max(x.b, 1e-4))); if (!(x.r + x.g + x.b < 1e4)) x = vec3(0.); gl_FragColor = vec4(k >= 1. ? x : mix(texture2D(a, v).rgb, x, k), 1.); }", { a: { value: null }, b: { value: null }, k: { value: 1 } });
  private down = pass("uniform sampler2D a; uniform vec2 px; uniform float cut; void main(){ vec3 s = vec3(0.); float w = 0.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { float g = exp(-float(x * x + y * y) * .35); vec3 c = min(texture2D(a, v + vec2(x, y) * px).rgb, vec3(9.)); if (cut > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(cut, cut * 2.5, l); } s += c * g; w += g; } gl_FragColor = vec4(s / w, 1.); }", { a: { value: null }, px: { value: new T.Vector2() }, cut: { value: 0 } });
  private grade = pass(GRADE, { a: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, exposure: { value: 1 }, time: { value: 0 }, bloom: { value: 0.045 }, px: { value: new T.Vector2() } });
  /** How many pictures are in the average now. */
  count = 0;
  private fresh = true;

  constructor(private r: T.WebGLRenderer) {
    const deep = r.extensions.has("EXT_color_buffer_float") ? T.FloatType : T.HalfFloatType;
    const make = (type: T.TextureDataType, depthBuffer = false, filter: T.MagnificationTextureFilter = T.LinearFilter) => new T.WebGLRenderTarget(4, 4, { type, depthBuffer, magFilter: filter, minFilter: filter });
    this.one = make(T.HalfFloatType, true, T.NearestFilter);
    this.mean = [make(deep, false, T.NearestFilter), make(deep, false, T.NearestFilter)];
    this.hist = [make(T.HalfFloatType), make(T.HalfFloatType)];
    this.glow = [0, 1, 2, 3].map(() => make(T.HalfFloatType));
    this.quad.frustumCulled = false;
  }
  resize(w: number, h: number) {
    for (const t of [this.one, ...this.mean, ...this.hist]) t.setSize(w, h);
    this.glow.forEach((t, i) => t.setSize(Math.max(1, w >> (i + 2)), Math.max(1, h >> (i + 2))));
    this.count = 0;
    this.fresh = true;
  }
  private run(m: T.ShaderMaterial, to: T.WebGLRenderTarget | null) {
    this.quad.material = m;
    this.r.setRenderTarget(to);
    this.r.render(this.quad, this.cam);
  }
  /** One more picture into the average. No single picture may be far brighter than white, or its glints stay behind as sparkles along the edges. */
  expose(scene: T.Scene, cam: T.Camera) {
    this.r.setRenderTarget(this.one);
    this.r.render(scene, cam);
    const u = this.add.uniforms;
    u.a.value = this.mean[0].texture;
    u.b.value = this.one.texture;
    u.k.value = 1 / ++this.count;
    this.run(this.add, this.mean[1]);
    this.mean.reverse();
  }
  /** Develops the average to the screen. `k` is how much of it is new; the rest is the last frame. */
  show(k: number, exposure: number, time: number) {
    let u = this.add.uniforms;
    u.a.value = this.hist[0].texture;
    u.b.value = this.mean[0].texture;
    u.k.value = this.fresh ? 1 : k;
    this.fresh = false;
    this.run(this.add, this.hist[1]);
    this.hist.reverse();
    u = this.down.uniforms;
    this.glow.forEach((t, i) => {
      const from = i ? this.glow[i - 1] : this.hist[0];
      u.a.value = from.texture;
      u.px.value.set((i ? 1 : 1.6) / from.width, (i ? 1 : 1.6) / from.height);
      u.cut.value = i ? 0 : 1.1;
      this.run(this.down, t);
    });
    u = this.grade.uniforms;
    u.a.value = this.hist[0].texture;
    [u.b1.value, u.b2.value, u.b3.value] = this.glow.slice(1).map((t) => t.texture);
    u.exposure.value = exposure;
    u.time.value = time;
    this.run(this.grade, null);
  }
  /** The average as it is, square-rooted to fit a picture file (see `WALL`). */
  raw() {
    const m = pass("uniform sampler2D a; void main(){ gl_FragColor = vec4(sqrt(clamp(texture2D(a, v).rgb / 5., 0., 1.)), 1.); }", { a: { value: this.mean[0].texture } });
    this.run(m, null);
    m.dispose();
  }
  dispose() {
    for (const t of [this.one, ...this.mean, ...this.hist, ...this.glow]) t.dispose();
    for (const m of [this.add, this.down, this.grade]) m.dispose();
    this.quad.geometry.dispose();
  }
}

/** R2: points that fill a square evenly however many you take. */
export const r2 = (i: number, a = 0.5, b = 0.5): [number, number] => [(a + i * 0.7548776662466927) % 1, (b + i * 0.5698402909980532) % 1];
export const disc = ([a, b]: [number, number]): [number, number] => [Math.sqrt(a) * Math.cos(b * Math.PI * 2), Math.sqrt(a) * Math.sin(b * Math.PI * 2)];
