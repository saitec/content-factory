/**
 * GLSL for the wall. The stone is a function of world position, so a painting
 * redraws the same rock under its pigment and the seams never show. Colours are
 * sRGB in, sRGB out: the renderer does no colour conversion.
 */

const common = /* glsl */ `
uniform vec2 uRes;
uniform sampler2D uWet;
uniform float uMotion;
varying vec2 vUv;
varying vec2 vWorld;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v / 0.875;
}

vec3 stone(vec2 w) {
  float big = fbm(w * 0.7);
  float h0 = fbm(w * 7.0 + 3.1);
  float fine = vnoise(w * 140.0) * 0.5 + vnoise(w * 380.0) * 0.5;

  vec3 col = mix(vec3(0.865, 0.79, 0.67), vec3(0.9, 0.835, 0.725), smoothstep(0.15, 0.85, big));
  // iron stains and old soot, faint
  col = mix(col, vec3(0.80, 0.60, 0.40), smoothstep(0.55, 0.85, fbm(w * 1.1 + 7.0)) * 0.16);
  col *= 1.0 - smoothstep(0.62, 0.9, vnoise(vec2(w.x * 9.0, w.y * 0.9) + 2.0)) * 0.05;
  // light from the upper left, raking across the grain (screen-space slope: no extra noise)
  vec2 slope = vec2(dFdx(h0) / max(abs(dFdx(w.x)), 1e-6), dFdy(h0) / max(abs(dFdy(w.y)), 1e-6));
  col *= clamp(1.0 + (slope.y - slope.x * 0.7) * 0.012, 0.975, 1.025);
  // a few hairline cracks
  float crack = 1.0 - smoothstep(0.0, 0.006, abs(fbm(w * 1.6 + 11.0) - 0.5));
  crack *= smoothstep(0.5, 0.68, vnoise(w * 2.2 + 5.0));
  col *= 1.0 - crack * 0.14;
  // pitting
  col *= 1.0 - step(0.985, vnoise(w * 260.0)) * 0.12;
  col *= 0.95 + fine * 0.07;
  return col;
}

vec3 finish(vec3 col) {
  vec2 s = gl_FragCoord.xy / uRes;
  float wet = texture2D(uWet, s).r * uMotion;
  // wet rock goes darker and its colours come up
  col *= 1.0 - wet * 0.2;
  col = pow(col, vec3(1.0 + wet * 0.55));
  // a soft vignette
  vec2 v = s - 0.5;
  col *= 1.0 - dot(v, v) * 0.32;
  return col;
}
`;

export const vertex = /* glsl */ `
varying vec2 vUv;
varying vec2 vWorld;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xy;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const wallFragment = /* glsl */ `
${common}
void main() {
  gl_FragColor = vec4(finish(stone(vWorld)), 1.0);
}
`;

/**
 * A painting arrives like a diffusion sample: a patch of pigment noise, then
 * coarse blocks of the picture, finer each step, until the figure is clean.
 */
export const paintFragment = /* glsl */ `
${common}
uniform sampler2D uArt;
uniform vec2 uArtPx;
uniform float uPaint;
uniform float uSeed;

vec3 speckColour(float h) {
  if (h < 0.3) return vec3(0.58, 0.21, 0.12);
  if (h < 0.55) return vec3(0.77, 0.53, 0.23);
  if (h < 0.8) return vec3(0.17, 0.13, 0.11);
  return vec3(0.18, 0.33, 0.83);
}

void main() {
  vec3 base = stone(vWorld);
  float steps = 30.0;
  float k = floor(uPaint * steps + 0.0001);
  float ps = k / steps;

  // coarse "latent" blocks early, the real picture late
  float cell = mix(34.0, 1.0, pow(ps, 0.6));
  vec2 g = floor(vUv * uArtPx / cell);
  vec4 coarse = texture2D(uArt, (g + 0.5) * cell / uArtPx);
  vec4 fineA = texture2D(uArt, vUv);
  vec4 art = mix(coarse, fineA, smoothstep(0.55, 0.95, ps));

  float n = hash(g * 1.31 + uSeed);
  float vis = smoothstep(n - 0.1, n + 0.1, ps * 1.3 - 0.12);

  // noise across the whole patch, thinning out every step
  vec2 sg = floor(vUv * uArtPx / 5.0);
  float sn = hash(sg + k * 1.7 + uSeed * 3.0);
  // a soft, uneven cloud of noise rather than a box
  vec2 q = (vUv - 0.5) * 2.0;
  float cloud = smoothstep(1.05, 0.55, length(q * vec2(0.92, 1.0)) + (vnoise(vUv * 6.0 + uSeed) - 0.5) * 0.35);
  float live = step(0.001, uPaint) * (1.0 - step(0.999, uPaint));
  float speck = step(1.0 - 0.26 * (1.0 - ps) * (1.0 - ps), sn) * cloud * live;

  float grain = vnoise(vWorld * 160.0);
  float a = clamp(art.a * vis * (0.74 + 0.36 * grain), 0.0, 1.0);
  vec3 pigment = art.rgb / max(art.a, 0.001);
  vec3 col = mix(base, pigment * (0.9 + 0.12 * grain), a * 0.9);
  col = mix(col, speckColour(hash(sg * 0.7 + k + uSeed)), speck * 0.8);
  gl_FragColor = vec4(finish(col), 1.0);
}
`;
