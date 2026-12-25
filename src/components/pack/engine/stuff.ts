import * as T from "three";

/** What things are made of. Each surface has a colour, a roughness and a height that all come from the same marks. */
export type Uniforms = Record<string, T.IUniform>;

/** One tiling sheet of marks: cloudy, grain, scratches, big stains. */
export function marks() {
  const n = 256, px = new Uint8Array(n * n * 4);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const field = (f: number) => {
    const g = Float32Array.from({ length: f * f }, rnd), s = (t: number) => t * t * (3 - 2 * t);
    return (x: number, y: number) => {
      const X = (x / n) * f, Y = (y / n) * f, i = Math.floor(X), j = Math.floor(Y), u = s(X - i), v = s(Y - j), at = (a: number, b: number) => g[((b % f) * f + (a % f)) | 0];
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
    };
  };
  const cloud = [8, 16, 32, 64].map(field), grain = [64, 128].map(field), stain = [3, 7, 19].map(field), line = new Float32Array(n * n);
  for (let k = 0; k < 90; k++) {
    let x = rnd() * n, y = rnd() * n, a = rnd() * 6.28;
    const len = 12 + rnd() * 70, hard = 0.25 + rnd() * 0.75;
    for (let i = 0; i < len; i++) {
      line[((Math.floor(y) + n) % n) * n + ((Math.floor(x) + n) % n)] = hard;
      x = (x + Math.cos(a) + n) % n;
      y = (y + Math.sin(a) + n) % n;
      a += (rnd() - 0.5) * 0.06;
    }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, sum = (l: ((x: number, y: number) => number)[], w: number[]) => l.reduce((s, f, k) => s + f(x, y) * w[k], 0) / w.reduce((a, b) => a + b);
    px[i] = 255 * sum(cloud, [8, 4, 2, 1.4]);
    px[i + 1] = 255 * (0.6 * sum(grain, [1, 1]) + 0.4 * rnd());
    px[i + 2] = 255 * line[i / 4];
    px[i + 3] = 255 * sum(stain, [4, 2, 1]);
  }
  const t = new T.DataTexture(px, n, n, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Room light is sampled, with shadows, picture by picture. The environment is only for reflections. */
export const mirrorsOnly = (s: { fragmentShader: string }) => {
  s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_maps>", T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\([^;]*;/, ""))
    // each take turns the shadow's sampling a little, so a few takes melt into one soft edge instead of a stack of hard ones
    .replace("#include <shadowmap_pars_fragment>", T.ShaderChunk.shadowmap_pars_fragment.replace("interleavedGradientNoise( gl_FragCoord.xy ) * PI2;", "interleavedGradientNoise( gl_FragCoord.xy ) * PI2 + shadowRadius * 1000.;"));
};

const KIND = {
  // brushed paint over wood: worn through on the corners, fine brush lines, chips
  paint: `float w = smoothstep(.42, .8, edge * .75 + m.r * .5 + m.b * .12 - .12); float chip = smoothstep(.69, .73, m.r + m.b * .1);
    w = max(w, chip * .9); vec4 f = tri(p * vec3(.35, 6., 6.), n); h = f.g * .0016 + m.r * .003 - w * .004;
    if (uPlank > 0.) { float y = fract(p.y * uPlank); float g = smoothstep(.06, .0, min(y, 1. - y)); h -= g * .01; c *= 1. - g * .75; c *= .9 + .2 * fract(sin(floor(p.y * uPlank) * 91.7 + id) * 43.7); }
    c *= .8 + .36 * m.r + .1 * (f.g - .5); c = mix(c, vec3(.2, .115, .06) * (.6 + f.g * .7), w); r = mix(.42 + m.a * .3, .82, w);`,
  wood: `vec4 f = tri(p * uGrain, n); float l = f.r * .65 + f.g * .35; h = l * .004 - m.b * .003; c *= .5 + l * .95; c *= .86 + m.a * .3; c *= 1. - m.b * .25; c = mix(c, c * vec3(1.25, 1.18, 1.1), edge * .5); r = .5 + l * .3;`,
  metal: `vec4 f = tri(p * vec3(1., 9., 1.), n); c *= .62 + m.r * .6; c = mix(c, vec3(.62, .6, .56), edge * .7 * m.g); h = f.g * .0012 - m.b * .002; r = clamp(.28 + m.r * .34 + m.b * .2, .1, 1.); float d = smoothstep(.55, .8, m.a); c = mix(c, c * vec3(.62, .46, .34), d * .6); r += d * .25;`,
  plastic: `h = m.r * .0012 - m.b * .0012; r = .3 + m.r * .16 + smoothstep(.55, .75, m.a) * .14 + m.b * .15; c *= .9 + m.r * .16; c = mix(c, c * 1.15 + .03, edge * .35);`,
  rubber: `h = m.g * .002; r = .62 + m.r * .25; c *= .75 + m.r * .5; c = mix(c, c * 1.9 + .012, smoothstep(.5, .8, m.r) * .35 + edge * .3);`,
  felt: `vec4 f = tri(p * 3.1, n); h = (f.g * .6 + f.r * .4) * .006; c *= .66 + f.g * .42 + m.r * .22; r = 1.;`,
  board: `vec4 f = tri(p * vec3(.5, 2.4, .5), n); float flute = sin((abs(n.y) > .5 ? p.x : p.x + p.z) * 34.); h = m.g * .004 + flute * .004 + m.r * .006; c *= .74 + m.r * .3 + (f.g - .5) * .34 + flute * .02; c *= 1. - smoothstep(.62, .85, m.a) * .16; c = mix(c, c * 1.35, edge * .55); r = .82 + m.g * .15;`,
  brick: `vec2 q = vec2(vUvB.x * uKnit.x, vUvB.y * uKnit.y); float row = floor(q.y); q.x += mod(row, 2.) * .5; vec2 a = fract(q); float gap = min(min(a.x, 1. - a.x) * uKnit.y / uKnit.x * 2.2, min(a.y, 1. - a.y)); float b = smoothstep(.05, .16, gap + (m.r - .5) * .1);
    float k = fract(sin(dot(floor(q), vec2(12.9, 78.2)) + id) * 43758.5); h = b * .012 + m.g * .004; c = mix(vec3(.3, .28, .25), c * (.55 + k * .8), b) * (.7 + m.r * .5); r = .86;`,
  // stockinette: columns of Vs. Each leg is a fat strand with its own twist
  knit: `vec2 g = vUvB * uKnit; float col = floor(g.x), x = fract(g.x) - .5; float y = g.y - (.5 - abs(x)) * 1.05; float rw = floor(y), fy = fract(y) - .5;
    float seen = 1. - smoothstep(.35, 1.1, max(fwidth(g.x), fwidth(g.y)));
    float lx = (abs(x) - .25) / .25, leg = max(0., 1. - lx * lx) * (1. - pow(abs(fy) * 2., 5.) * .5);
    float ply = sin((fy * 2.4 + lx * sign(x) * .9) * 7.) * .5 + .5; float one = fract(sin(dot(vec2(col, rw), vec2(41.3, 289.1)) + id) * 45758.5);
    h = seen * (sqrt(leg) * .0105 + ply * leg * .0018); vec3 yarn = mix(c, uStripe, step(mod(floor(g.y), 12.), 3.5) * uBand);
    c = yarn * (.72 + one * .36 + m.r * .18) * mix(.72, mix(.3, 1.12, smoothstep(.0, .6, leg)) * (.86 + ply * .2), seen); r = .96;`,
  bench: `float sft = 1. + uSoft * .8 * abs(1. / uFocus - 1. / vViewPosition.z); float pl = floor(p.z / 1.35 + .37); float e = abs(fract(p.z / 1.35 + .37) - .5) * 1.35; float gp = smoothstep(.645 - .012 * sft, .668 + fwidth(e), e); vec2 u = vec2(p.x * .045 + pl * .37, p.z * .42 + pl * .13); vec2 gx = dFdx(u) * sft, gy = dFdy(u) * sft;
    vec4 f = textureGrad(uMarks, u, gx, gy), k2 = textureGrad(uMarks, p.xz * .11, dFdx(p.xz * .11) * sft, dFdy(p.xz * .11) * sft), fine = textureGrad(uMarks, u * vec2(3., 5.), gx * 4., gy * 4.);
    float l = f.r * .55 + f.g * .15 + fine.r * .3; h = l * .012 - gp * .008 - k2.b * .004; c *= (.12 + l * l * 2.3) * (.8 + .4 * fract(sin(pl * 91.3) * 47.5)); c *= mix(1., .62, smoothstep(.5, .78, k2.a)); c = mix(c, c * vec3(1.5, 1.42, 1.3) + .012, k2.b * .5 + smoothstep(.62, .8, k2.r) * .3); c *= 1. - gp * .85; c = mix(c, vec3(dot(c, vec3(.33))) * vec3(1.06, 1., .93), .38); r = .62 + l * .3 + smoothstep(.5, .7, k2.a) * .16 - smoothstep(.6, .75, f.a) * .12;`,
};
export type Kind = keyof typeof KIND;

type More = T.MeshPhysicalMaterialParameters & { plank?: number; grain?: [number, number, number]; knit?: [number, number]; stripe?: T.ColorRepresentation; band?: number; lit?: number; scale?: number; worn?: number };
/** `lit` is how much light the thing gets from the phone screen under it. */
export function stuff(u: Uniforms, kind: Kind, color: T.ColorRepresentation, more: More = {}) {
  const { plank = 0, grain = [6, 0.5, 6], knit = [70, 60], stripe = 0xffffff, band = 0, lit = 1, scale = 1, worn = 1, ...rest } = more;
  const m = new T.MeshPhysicalMaterial({ color, roughness: 1, envMapIntensity: 0.35, ...rest });
  const own: Uniforms = { uPlank: { value: plank }, uGrain: { value: new T.Vector3(...grain) }, uKnit: { value: new T.Vector2(...knit) }, uStripe: { value: new T.Color(stripe) }, uBand: { value: band }, uLit: { value: lit }, uScale: { value: scale }, uWorn: { value: worn } };
  m.customProgramCacheKey = () => `stuff-${kind}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, own);
    mirrorsOnly(s);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vO, vON, vWN; varying float vId; varying vec2 vUvB;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
vO = position; vON = normal; vUvB = uv; vId = 0.; vWN = mat3(modelMatrix) * normal;
#ifdef USE_INSTANCING
vId = fract(sin(float(gl_InstanceID) * 12.9898) * 437.585) * 20.; vWN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
#endif
${kind === "bench" ? "vO = (modelMatrix * vec4(position, 1.)).xyz;" : ""}`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vO, vON, vWN; varying float vId; varying vec2 vUvB; uniform sampler2D uMarks; uniform float uPlank, uBand, uLit, uScale, uSoft, uFocus, uWorn; uniform vec3 uGrain, uStripe, uGlow; uniform vec2 uKnit;
float sH, sR;
vec4 tri(vec3 p, vec3 n) { vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z; return texture2D(uMarks, p.zy) * w.x + texture2D(uMarks, p.xz) * w.y + texture2D(uMarks, p.xy) * w.z; }
void surface(inout vec3 c) {
  vec3 p = vO * uScale + vId * .37, n = normalize(vON); float id = vId, h = 0., r = .5;
  vec4 m = tri(p * .9, n);
  float edge = clamp(length(fwidth(n)) / max(length(fwidth(vO * uScale)), 1e-5) * .018, 0., 1.) * uWorn;
  ${KIND[kind]}
  float dust = smoothstep(.75, 1., normalize(vWN).y) * smoothstep(.35, .75, m.r) * ${["knit", "felt", "bench"].includes(kind) ? ".0" : ".1"};
  c = mix(c, vec3(.34, .32, .29), dust); r = mix(r, .95, dust * 3.);
  sH = h / uScale; sR = r;
}
vec3 press(vec3 vp, vec3 n, float h) { vec3 dx = dFdx(vp), dy = dFdy(vp), a = cross(dy, n), b = cross(n, dx); float d = dot(dx, a); return normalize(abs(d) * n - sign(d) * (dFdx(h) * a + dFdy(h) * b)); }`)
      .replace("#include <color_fragment>", "#include <color_fragment>\nsurface(diffuseColor.rgb);")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness * sR, .06, 1.);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = press(-vViewPosition, normal, sH);")
      .replace("#include <emissivemap_fragment>", kind === "bench" ? "#include <emissivemap_fragment>" : "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uGlow * uLit * exp(-max(vO.y, 0.) * 3.4) * (.62 - .38 * normalize(vWN).y);");
    if (kind === "bench")
      s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `#include <opaque_fragment>
vec2 away = vO.xz - uAt.xy; float back = dot(away, uAway) / uAt.z; float reach = length(away) / uAt.z;
gl_FragColor.rgb *= mix(1., .22, smoothstep(.7, 2.2, reach));
gl_FragColor.rgb += diffuseColor.rgb * vec3(1.5, .52, .13) * smoothstep(1.25, 2.2, back) * .5;
gl_FragColor.rgb = mix(gl_FragColor.rgb, wall(gl_FragCoord.xy / uRes), smoothstep(2.02, 2.2, back));`).replace("void surface(", `${WALL}\nuniform vec3 uAt; uniform vec2 uAway;\nvoid surface(`);
  };
  return m;
}

/** The wall behind, already out of focus. It hangs from the line where the bench ends. */
export const WALL = `uniform sampler2D uWall; uniform vec4 uHang; uniform vec2 uRes;
vec3 wall(vec2 q) { q = q * 2. - 1.; vec2 k = vec2((q.x - uHang.x) * uHang.z * .5 + .5, (q.y - uHang.y) * uHang.w); k.y = max(k.y, .004); vec3 c = texture2D(uWall, clamp(k, .002, .998)).rgb; return c * c * 2.6; }`;
export const wallMaterial = (u: Uniforms) => {
  const m = new T.ShaderMaterial({ uniforms: u, depthWrite: false, depthTest: false, vertexShader: "void main(){ gl_Position = vec4(position.xy, 1., 1.); }", fragmentShader: `${WALL}\nvoid main(){ gl_FragColor = vec4(wall(gl_FragCoord.xy / uRes), 1.); }` });
  return m;
};

/** Loose fibres: thin ribbons that face the lens. Never thinner than a pixel, only fainter. */
export function fuzz(u: Uniforms, g: T.BufferGeometry, count: number, o: { len: number; wide: number; color: (u: number, v: number, r: number) => T.Color; droop?: number }) {
  const src = g.index ? g.toNonIndexed() : g, P = src.attributes.position, N = src.attributes.normal, U = src.attributes.uv, tris = P.count / 3, area = new Float32Array(tris);
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3();
  let sum = 0;
  for (let i = 0; i < tris; i++) {
    a.fromBufferAttribute(P, i * 3);
    b.fromBufferAttribute(P, i * 3 + 1).sub(a);
    c.fromBufferAttribute(P, i * 3 + 2).sub(a);
    area[i] = sum += b.cross(c).length();
  }
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const root = new Float32Array(count * 3), dir = new Float32Array(count * 3), tint = new Float32Array(count * 3), odd = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const at = rnd() * sum;
    let lo = 0, hi = tris - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (area[mid] < at) lo = mid + 1;
      else hi = mid;
    }
    let x = rnd(), y = rnd();
    if (x + y > 1) [x, y] = [1 - x, 1 - y];
    const w = [1 - x - y, x, y], mix = (A: T.BufferAttribute | T.InterleavedBufferAttribute, to: T.Vector3) => to.set(0, 0, 0).add(c.fromBufferAttribute(A, lo * 3).multiplyScalar(w[0])).add(c.fromBufferAttribute(A, lo * 3 + 1).multiplyScalar(w[1])).add(c.fromBufferAttribute(A, lo * 3 + 2).multiplyScalar(w[2]));
    mix(P, a).toArray(root, i * 3);
    mix(N, n).normalize().toArray(dir, i * 3);
    let uu = 0, vv = 0;
    for (let k = 0; k < 3; k++) {
      uu += U.getX(lo * 3 + k) * w[k];
      vv += U.getY(lo * 3 + k) * w[k];
    }
    o.color(uu, vv, rnd()).toArray(tint, i * 3);
    odd.set([rnd() * 6.283, 0.3 + rnd() ** 4 * 2, rnd(), rnd()], i * 4);
  }
  const f = new T.InstancedBufferGeometry(), S = 4, pos: number[] = [], ix: number[] = [];
  for (let i = 0; i <= S; i++) pos.push(-1, i / S, 0, 1, i / S, 0);
  for (let i = 0; i < S; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  f.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  f.setAttribute("normal", new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  f.setIndex(ix);
  for (const [k, d, s] of [["aRoot", root, 3], ["aDir", dir, 3], ["aTint", tint, 3], ["aOdd", odd, 4]] as const) f.setAttribute(k, new T.InstancedBufferAttribute(d, s));
  f.instanceCount = count;
  const m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.62, side: T.DoubleSide, envMapIntensity: 0, specularIntensity: 0.6 });
  const own: Uniforms = { uLen: { value: o.len }, uWide: { value: o.wide }, uDroop: { value: o.droop ?? 0.25 } };
  m.customProgramCacheKey = () => "fuzz";
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, own);
    mirrorsOnly(s);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
attribute vec3 aRoot, aDir, aTint; attribute vec4 aOdd; uniform float uLen, uWide, uDroop; uniform vec2 uRes; varying vec4 vF; varying vec3 vT;
vec3 hair(float t) { vec3 a = normalize(cross(aDir, abs(aDir.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), b = cross(aDir, a); vec3 s = a * cos(aOdd.x) + b * sin(aOdd.x); float l = uLen * aOdd.y;
  float w = (aOdd.z - .5) * 9.; vec3 s2 = cross(aDir, s); vec3 q = aDir * (t - .6 * t * t * (.4 + aOdd.z)) + s * (t * (.35 + aOdd.w * .5) + sin(t * w) * .26) + s2 * (1. - cos(t * w * 1.3)) * .22 - vec3(0., uDroop * t * t, 0.); return aRoot + q * l; }`)
      .replace("#include <beginnormal_vertex>", "vec3 H0 = hair(position.y), H1 = hair(position.y + .05); vec3 along = normalize(H1 - H0); vec3 objectNormal = normalize(aDir + along * .35);")
      .replace("#include <begin_vertex>", `vec3 eye = normalize((inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz - H0); vec3 across = normalize(cross(along, eye));
float far = length((modelViewMatrix * vec4(H0, 1.)).xyz), sc = length(modelMatrix[0].xyz), pix = far * 2. / (projectionMatrix[1][1] * uRes.y) / sc; float wd = uWide * (1. - position.y * .8), use = max(wd, pix * .5);
vF = vec4(clamp(wd / use, 0., 1.), position.y, aOdd.w, aOdd.x); vT = aTint; vec3 transformed = H0 + across * position.x * use;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vF; varying vec3 vT; uniform float uSeed;")
      .replace("#include <normal_fragment_begin>", "float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;")
      .replace("#include <color_fragment>", "float dice = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uSeed * vec2(47.3, 31.7) + vF.w * 90., vec2(.06711056, .00583715)))); if (dice > vF.x) discard; diffuseColor.rgb = vT * mix(.5, 1.25, vF.y);");
  };
  const mesh = new T.Mesh(f, m);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return mesh;
}
