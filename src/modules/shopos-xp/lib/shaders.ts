/**
 * GLSL for the experience. Mechanics follow the reference:
 * - a sheet of paper stands up out of the ground and paints itself in three
 *   noise-driven layers (pale wash, mid tone, detail) with darker rims where
 *   the water front stops, over ~15 s;
 * - the cursor leaves a wet trail (a decaying, bleeding field in screen space)
 *   that deepens the pigment and paints in what is still unpainted;
 * - holding a painting dissolves it to the picture underneath.
 */

const noise = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
// fbm sits roughly in 0.15–0.8; stretch it to 0–1.
float nfbm(vec2 p) { return clamp((fbm(p) - 0.18) / 0.6, 0.0, 1.0); }
`;

export const paperVertex = /* glsl */ `
uniform float uCurve;
uniform vec2 uSize;
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec3 p = position;
  // While it unfolds the sheet is still bowed, like wet paper.
  float k = 1.0 - uCurve;
  float cx = (uv.x - 0.5) * 2.0;
  p.z -= k * 0.22 * uSize.x * cx * cx;
  p.z += k * 0.12 * uSize.y * (1.0 - uv.y) * (1.0 - uv.y);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

export const paperFragment = /* glsl */ `
uniform sampler2D uMap;
uniform sampler2D uWet;
uniform vec4 uCrop;      // centre x, centre y (from the top), width, height in uv
uniform vec2 uTexel;     // one texel of the map, in sheet uv
uniform vec2 uRes;       // drawing buffer size, for the wet map
uniform float uAspect;   // sheet width / height
uniform float uShape;    // 0 sheet, 1 blob
uniform float uSeed;
uniform float uReveal;   // 0 → 15
uniform float uAlpha;
uniform float uReal;     // 0 painted → 1 the picture underneath
uniform float uHoverFx;
uniform float uFog;      // 0 clear → 1 gone
uniform vec3 uBg;
varying vec2 vUv;
varying float vDepth;
${noise}

const vec3 PAPER = vec3(0.957, 0.953, 0.937);

vec2 cropUv(vec2 uv) {
  return vec2(uCrop.x + (uv.x - 0.5) * uCrop.z, (1.0 - uCrop.y) + (uv.y - 0.5) * uCrop.w);
}

vec3 picture(vec2 uv) { return texture2D(uMap, cropUv(uv)).rgb; }

// A photo, loosened into watercolour: wobbled, lightly pooled into flat tones,
// lifted toward the paper, darker where tones meet, granulated.
vec3 watercolour(vec2 uv) {
  vec2 q = uv * vec2(uAspect, 1.0) * 6.0;
  vec2 wob = (vec2(vnoise(q + uSeed), vnoise(q + uSeed + 7.3)) - 0.5) * 0.014;
  vec2 t = cropUv(uv + wob);
  vec3 c = texture2D(uMap, t).rgb;
  vec2 o = uTexel * 2.5;
  float gx = dot(texture2D(uMap, t + vec2(o.x, 0.0)).rgb - texture2D(uMap, t - vec2(o.x, 0.0)).rgb, vec3(0.333));
  float gy = dot(texture2D(uMap, t + vec2(0.0, o.y)).rgb - texture2D(uMap, t - vec2(0.0, o.y)).rgb, vec3(0.333));
  float edge = clamp(length(vec2(gx, gy)) * 2.4, 0.0, 1.0);
  c = mix(c, floor(c * 7.0 + 0.5) / 7.0, 0.35);
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(c, vec3(l), 0.1);
  c = mix(PAPER, c, 0.86);
  float g = vnoise(uv * vec2(uAspect, 1.0) * 170.0 + uSeed * 11.0);
  c *= 0.95 + 0.09 * g;
  c *= 1.0 - edge * 0.42;
  return c;
}

float shapeMask(vec2 uv) {
  vec2 a = vec2(uAspect, 1.0);
  float n1 = fbm(uv * a * 3.2 + uSeed * 3.1);
  float n2 = fbm(uv * a * 12.0 + uSeed * 1.7);
  if (uShape < 0.5) {
    vec2 p = (uv - 0.5) * a;
    vec2 q = abs(p) - (a * 0.5 - 0.035);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    d += (n1 - 0.47) * 0.08 + (n2 - 0.47) * 0.035;
    return smoothstep(0.01, -0.006, d);
  }
  float e = length((uv - 0.5) * 2.0);
  float d = e - 0.8 + (n1 - 0.47) * 0.75 + (n2 - 0.47) * 0.22;
  return smoothstep(0.04, -0.01, d);
}

float cover(float l, float n, float w) { return smoothstep(n, n + w, l * (1.0 + w)); }
float rim(float l, float n, float w) {
  float x = l * (1.0 + w);
  return smoothstep(n, n + w, x) * (1.0 - smoothstep(n + w, n + w * 3.5, x));
}

void main() {
  vec2 uv = vUv;
  vec2 a = vec2(uAspect, 1.0);
  float mask = shapeMask(uv);
  if (mask < 0.003) discard;

  float n1 = nfbm(uv * a * 2.2 + uSeed * 5.0);
  float n2 = nfbm(uv * a * 5.0 + uSeed * 9.0);
  float n3 = nfbm(uv * a * 11.0 + uSeed * 13.0);

  vec2 suv = gl_FragCoord.xy / uRes;
  float wet = clamp(texture2D(uWet, suv).r, 0.0, 1.0) * uHoverFx;

  float w = 0.09;
  float l1 = clamp(uReveal / 3.0, 0.0, 1.0);
  float l2 = clamp((uReveal - 0.8) / 4.5, 0.0, 1.0);
  float l3 = clamp((uReveal - 2.0) / 7.0, 0.0, 1.0);
  float c1 = cover(l1, n1, w);
  float c2 = cover(l2, n2, w);
  float c3 = max(cover(l3, n3, w), smoothstep(0.12, 0.5, wet) * c1);

  vec3 pig = watercolour(uv);
  vec3 col = PAPER;
  col = mix(col, mix(PAPER, pig, 0.35), c1);
  col = mix(col, mix(PAPER, pig, 0.75), c2);
  col = mix(col, pig, c3);
  col *= 1.0 - 0.16 * rim(l1, n1, w) - 0.12 * rim(l2, n2, w) - 0.08 * rim(l3, n3, w);

  // Wet trail: pigment pools and deepens, darker at the edge of the wet patch.
  col = mix(col, col * col * 0.92, wet * 0.8 * c1);
  float wetEdge = smoothstep(0.04, 0.2, wet) * (1.0 - smoothstep(0.2, 0.55, wet));
  col *= 1.0 - 0.14 * wetEdge * c1;

  // Held: the picture underneath comes through in a watery dissolve.
  float real = smoothstep(n2 - 0.08, n2, uReal * 1.12);
  col = mix(col, picture(uv), real);

  float paint = uShape < 0.5 ? 1.0 : max(c1, real);
  float alpha = mask * paint * uAlpha;

  float far = smoothstep(16.0, 30.0, vDepth);
  col = mix(col, uBg, far);
  alpha *= (1.0 - far * 0.85) * (1.0 - uFog);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

export const groundVertex = /* glsl */ `
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

/** A wash of grass under each sheet with a soft shadow along its foot; it paints in with the sheet. */
export const groundFragment = /* glsl */ `
uniform float uReveal;
uniform float uAlpha;
uniform float uSeed;
uniform float uAspect;
uniform float uFog;
uniform float uGrass;   // 0 shadow only → 1 full green wash
uniform vec3 uBg;
varying vec2 vUv;
varying float vDepth;
${noise}
void main() {
  vec2 a = vec2(uAspect, 1.0);
  vec2 p = (vUv - 0.5) * 2.0;
  float n1 = fbm(vUv * a * 2.6 + uSeed * 4.0);
  float n2 = fbm(vUv * a * 9.0 + uSeed * 2.0);
  float e = length(p * vec2(1.0, 1.15));
  float grass = smoothstep(0.05, -0.05, e - 0.78 + (n1 - 0.47) * 0.9 + (n2 - 0.47) * 0.25);
  float grow = clamp(uReveal / 4.0, 0.0, 1.0);
  float n3 = nfbm(vUv * a * 3.0 + uSeed * 7.0);
  grass *= smoothstep(n3, n3 + 0.1, grow * 1.1);

  vec3 green = mix(vec3(0.62, 0.70, 0.47), vec3(0.545, 0.631, 0.404), n2);
  green = mix(green, vec3(0.8, 0.83, 0.72), smoothstep(0.5, 1.0, e));
  // Shadow: a soft dark band where the sheet meets the ground (v = 0.5), falling back behind it.
  float s = exp(-pow((vUv.y - 0.53) / 0.07, 2.0)) * smoothstep(1.0, 0.55, abs(p.x));
  vec3 col = mix(green, vec3(0.42, 0.44, 0.40), s * 0.5);
  float alpha = max(grass * 0.6 * uGrass, s * 0.22 * clamp(uReveal / 2.0, 0.0, 1.0));

  float far = smoothstep(16.0, 30.0, vDepth);
  col = mix(col, uBg, far);
  alpha *= uAlpha * (1.0 - far) * (1.0 - uFog);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

export const quadVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/** One step of the wet field: bleed a little (unevenly), dry a little, add the cursor's stroke. */
export const wetFragment = /* glsl */ `
uniform sampler2D uPrev;
uniform vec2 uTexel;
uniform vec2 uMouse;
uniform vec2 uMousePrev;
uniform float uAspect;
uniform float uRadius;
uniform float uActive;
uniform float uDecay;
uniform float uTime;
varying vec2 vUv;
${noise}
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
void main() {
  vec2 j = (vec2(vnoise(vUv * 38.0 + uTime * 0.2), vnoise(vUv * 38.0 + 9.1 - uTime * 0.2)) - 0.5) * uTexel * 3.0;
  float c = texture2D(uPrev, vUv + j).r;
  float s = texture2D(uPrev, vUv + j + vec2(uTexel.x, 0.0)).r + texture2D(uPrev, vUv + j - vec2(uTexel.x, 0.0)).r
          + texture2D(uPrev, vUv + j + vec2(0.0, uTexel.y)).r + texture2D(uPrev, vUv + j - vec2(0.0, uTexel.y)).r;
  float v = mix(c, s * 0.25, 0.3) * uDecay;
  vec2 k = vec2(uAspect, 1.0);
  float d = seg(vUv * k, uMousePrev * k, uMouse * k);
  float r = uRadius * (0.7 + 0.6 * vnoise(vUv * 22.0 + uTime));
  v += exp(-d * d / (r * r)) * 0.22 * uActive;
  gl_FragColor = vec4(clamp(v, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`;
