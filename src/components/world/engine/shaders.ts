/**
 * Every shader in the world. The hall's light is baked (day and night apart, blended live), the sun,
 * its shadows, the machine lights and the reflections are worked out per frame.
 */

export const FULL = /* glsl */ `precision highp float;
out vec2 vUv;
void main(){ vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0); }`;

/** How many machine lights there are. */
export const POINT_COUNT = 7;
const P = `#define POINTS ${POINT_COUNT}\n`;

/** The mirror ball: which way its beams go, and what colour each one is. */
const BALL = /* glsl */ `
uniform vec4 uBall;   // where it hangs, how much party there is
vec3 beams(vec3 p, float t){
  vec3 d = p - uBall.xyz; float r2 = dot(d, d);
  if (uBall.w < .01 || r2 > 260.0) return vec3(0);
  d /= sqrt(r2);
  float lat = asin(clamp(d.y, -1.0, 1.0)) * 4.4, row = floor(lat + .5);
  float n = max(3.0, floor(27.0 * cos(row / 4.4) + .5)), lon = (atan(d.z, d.x) / 6.28318 + t * .035 * (mod(row, 2.0) < .5 ? 1.0 : -1.0)) * n, cell = floor(lon + .5);
  vec2 e = vec2(lon - cell, lat - row);
  float h = fract(sin(row * 91.7 + mod(cell, n) * 47.3) * 43758.5);
  float spot = smoothstep(.27, .15, length(e)) * step(.34, h);
  float beat = .55 + .45 * exp(-fract(t * 2.0333 + h * .25) * 3.0);
  vec3 c = h < .52 ? vec3(1.0, .10, .42) : h < .68 ? vec3(.74, 1.0, .04) : h < .84 ? vec3(.24, .22, 1.0) : vec3(1.0, .36, .04);
  return c * spot * beat * uBall.w * smoothstep(260.0, 90.0, r2);
}`;

/** Uniforms shared by everything that is lit. */
const SCENE = P + BALL + /* glsl */ `
uniform float uTime, uDay, uLamp, uLampFront, uBelt, uFlash;
uniform vec3 uSunDir, uSunCol, uSkyTint, uEye;
uniform mat4 uSunMat, uSunFar;     // near: live, follows the camera. far: the whole hall, drawn once
uniform vec2 uRange;              // brightness of the probe pictures: day, night
uniform vec3 uProbeAt[8];
uniform vec4 uPointPos[POINTS];        // xyz, radius
uniform vec3 uPointCol[POINTS];
uniform highp sampler2DShadow tSun, tSunFar;
uniform sampler2D tEnvDay, tEnvNight, tGrunge;
uniform vec4 uFxA;       // switches: soft sun, reflections on screen, bounced light on screen, contact shadows
uniform float uSunStep;  // one metre along the sun, in its map
`;

const LIGHT = /* glsl */ `
#define PI 3.14159265
float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))); }

// Lamps come on row by row: how lit is this place along the hall.
float lampOn(float x){
  float row = floor(x / 6.0 + .5) * 6.0;
  float on = smoothstep(0.0, .35, uLampFront - row);
  float t = uLampFront - row;
  float flick = t < 1.6 ? step(.32, fract(sin(floor(t * 14.0) * 12.98 + row) * 43758.5)) : 1.0;
  return on * mix(1.0, flick, step(t, 1.6)) * uLamp;
}
float lampSoft(float x){ return smoothstep(-5.0, 5.0, uLampFront - x) * uLamp; }

vec2 cellUv(int probe, vec2 uv, vec4 cell){
  vec2 o = vec2(float(probe % 4), float(probe / 4)) * 512.0;
  vec2 p = o + cell.xy + 2.0 + uv * (cell.zw - 4.0);
  return p / vec2(2048.0, 1024.0);
}
const vec4 CELLS[5] = vec4[5](vec4(0,0,512,256), vec4(0,256,256,128), vec4(256,256,256,128), vec4(0,384,256,128), vec4(256,384,256,128));
vec3 envLevel(int probe, vec2 uv, int l, vec2 mixDN){
  vec2 p = cellUv(probe, uv, CELLS[l]);
  vec3 c = vec3(0);
  if (mixDN.x > .002) c += textureLod(tEnvDay, p, 0.0).rgb * uRange.x * mixDN.x * uSkyTint;
  if (mixDN.y > .002) c += textureLod(tEnvNight, p, 0.0).rgb * uRange.y * mixDN.y;
  return c;
}
// the pictures were taken looking away from the viewer (-z), bottom row first
vec2 dirUv(vec3 d){ return vec2(atan(d.x, -d.z) / (2.0 * PI) + .5, .5 + asin(clamp(d.y, -1.0, 1.0)) / PI); }
vec3 envAt(int probe, vec3 d, float rough, vec2 dn){
  vec2 uv = dirUv(d);
  float l = rough < .16 ? rough / .16 : rough < .36 ? 1.0 + (rough - .16) / .2 : rough < .62 ? 2.0 + (rough - .36) / .26 : 3.0 + min((rough - .62) / .38, 1.0);
  int a = int(l); float f = l - float(a);
  vec3 c = envLevel(probe, uv, a, dn);
  if (f > .01 && a < 4) c = mix(c, envLevel(probe, uv, a + 1, dn), f);
  return c;
}
const vec3 BOX0 = vec3(-9.0, 0.0, -11.0), BOX1 = vec3(86.0, 8.4, 9.0);
vec3 boxed(vec3 p, vec3 r, vec3 c){
  vec3 inv = 1.0 / (r + vec3(1e-5));
  vec3 b0 = BOX0, b1 = BOX1; b0.x = p.x - 22.0; b1.x = p.x + 22.0;
  vec3 t = max((b0 - p) * inv, (b1 - p) * inv);
  return p + r * min(min(t.x, t.y), t.z) - c;
}
void nearest(float x, out int a, out int b, out float f){
  a = 0;
  for (int i = 1; i < 8; i++) if (uProbeAt[i].x <= x) a = i;
  b = min(a + 1, 7);
  f = b == a ? 0.0 : clamp((x - uProbeAt[a].x) / (uProbeAt[b].x - uProbeAt[a].x), 0.0, 1.0);
  f = smoothstep(.2, .8, f);
}
vec3 envSpec(vec3 p, vec3 r, float rough, vec2 dn){
  int a, b; float f; nearest(p.x, a, b, f);
  vec3 c = vec3(0);
  if (f < .99) c += envAt(a, normalize(mix(boxed(p, r, uProbeAt[a]), r, rough * rough)), rough, dn) * (1.0 - f);
  if (f > .01) c += envAt(b, normalize(mix(boxed(p, r, uProbeAt[b]), r, rough * rough)), rough, dn) * f;
  return c;
}
vec3 envDiffuse(vec3 p, vec3 n, vec2 dn){
  int a, b; float f; nearest(p.x, a, b, f);
  vec2 uv = dirUv(n);
  return mix(envLevel(a, uv, 4, dn), envLevel(b, uv, 4, dn), f);
}
vec2 envBRDF(float rough, float nv){   // Karis' fit
  vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
  float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  return vec2(-1.04, 1.04) * a + r.zw;
}
float ggx(float nh, float a){ float a2 = a * a; float d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (PI * d * d); }
float vis(float nl, float nv, float a){ float k = a * .5; return .25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)); }

float sunShadow(vec3 p, vec3 n, float jitter){
  vec4 s = uSunMat * vec4(p + n * .025, 1.0);
  vec3 q = s.xyz * .5 + .5;
  if (q.x < .01 || q.y < .01 || q.x > .99 || q.y > .99){
    q = (uSunFar * vec4(p + n * .06, 1.0)).xyz * .5 + .5;
    return texture(tSunFar, vec3(q.xy, q.z - .0012));
  }
  float a = jitter * 6.2831, r = 1.5 / float(textureSize(tSun, 0).x), sum = 0.0;
  mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a));
#if SHADOW_TAPS > 3
  // how far off is whatever stands in the way? ask again a metre and three metres nearer the sun: the farther, the softer the edge
  if (uFxA.x > .5){
    float far = 0.0;
    for (int i = 0; i < 4; i++){
      vec2 o = m * vec2(cos(float(i) * 1.5708 + .6), sin(float(i) * 1.5708 + .6)) * r * 3.2;
      far += 2.0 - texture(tSun, vec3(q.xy + o, q.z - uSunStep)) - texture(tSun, vec3(q.xy + o, q.z - uSunStep * 3.0));
    }
    r *= mix(.7, 3.4, far * .125);
  }
#endif
  for (int i = 0; i < SHADOW_TAPS; i++){
    float t = (float(i) + .5) / float(SHADOW_TAPS);
    vec2 o = m * vec2(cos(float(i) * 2.39996), sin(float(i) * 2.39996)) * sqrt(t) * r * 1.6;
    sum += texture(tSun, vec3(q.xy + o, q.z - .0007));
  }
  return sum / float(SHADOW_TAPS);
}
vec3 skyCol(vec3 d){
  float h = clamp(d.y, 0.0, 1.0);
  vec3 day = mix(vec3(1.05, 1.0, .92), vec3(.34, .55, .95), pow(h, .5)) * 5.0;
  float c = texture(tGrunge, d.xz / (d.y + .15) * .12 + uTime * .0006).b * texture(tGrunge, d.xz / (d.y + .15) * .05 + .3).r;
  day += c * vec3(5.0);
  vec3 night = mix(vec3(.05, .055, .09), vec3(.012, .018, .045), h);
  return mix(night, day * uSkyTint, uDay);
}
`;

const VERT_HEAD = /* glsl */ `precision highp float;
layout(location=0) in vec3 position;
uniform mat4 modelMatrix;
`;

/** One vertex shader for the hall (with baked light coordinates) and for things that move. */
export const SURFACE_VERT = VERT_HEAD + /* glsl */ `
layout(location=1) in vec3 aN;
layout(location=2) in vec4 aC;
layout(location=3) in vec4 aM;
layout(location=4) in vec2 aL;
uniform mat4 uPrevVP, uPrevModel, uJitterVP;
uniform vec4 uStretch;   // for the post panel: half extents to push the middle out by
out vec3 vP, vN, vO, vON; out vec4 vC; out vec4 vM; out vec2 vL; out vec4 vNow, vWas;
uniform mat4 uVP;
void main(){
  vec3 p = position;
  p.xy += sign(p.xy) * uStretch.xy;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vP = w.xyz; vO = p; vON = aN;
  vN = mat3(modelMatrix) * aN;
  vC = vec4(pow(aC.rgb, vec3(2.2)), aC.a); vM = aM; vL = aL;
  vNow = uVP * w; vWas = uPrevVP * uPrevModel * vec4(p, 1.0);
  gl_Position = uJitterVP * w;
}`;

export const DEPTH_VERT = VERT_HEAD + /* glsl */ `
uniform mat4 uSunMat; uniform vec4 uStretch;
void main(){ vec3 p = position; p.xy += sign(p.xy) * uStretch.xy; gl_Position = uSunMat * modelMatrix * vec4(p, 1.0); }`;
export const DEPTH_FRAG = /* glsl */ `precision mediump float; void main(){}`;

const VELOCITY = /* glsl */ `
vec2 velocity(){ return (vNow.xy / vNow.w - vWas.xy / vWas.w) * .5; }`;

/** Kinds match geo.py: 0 paint 1 concrete 2 metal 3 sky 4 lamp 5 glow 6 rubber 7 gloss 8 belt 9 floor paint 10 tube 11 card 12 wood 13 galvanised 14 printed label */
export const SURFACE_FRAG = /* glsl */ `
precision highp float;
precision highp int;
${SCENE}
in vec3 vP, vN, vO, vON; in vec4 vC; in vec4 vM; in vec2 vL; in vec4 vNow, vWas;
uniform sampler2D tDay, tNight, tMirror, tDecal;
uniform highp sampler2DArray tMat;
uniform vec2 uLightRange, uRes;
uniform float uFrame, uGlow, uSun;
uniform mat3 uTurn; uniform vec3 uPaint;
uniform mat4 uPrevVP; uniform sampler2D tPrev, tBounce; uniform vec2 uPrevRes; uniform float uFlat;   // last frame: colour and distance; the light that bounced in it
#ifdef SIGN
uniform float uTube[7], uGap[6];
#endif
layout(location=0) out vec4 oCol;
layout(location=1) out vec4 oVel;
${LIGHT}
${VELOCITY}

// ---- last frame as a map of what is near. Everything here falls back to the probes and the baked light where it finds nothing.
vec3 seen(vec3 p){ vec4 c = uPrevVP * vec4(p, 1.0); return vec3(c.xy / c.w * .5 + .5, c.w); }
float depthAt(vec2 uv){ return texelFetch(tPrev, ivec2(uv * uPrevRes), 0).a; }
bool inside(vec2 uv){ return uv.x > .002 && uv.y > .002 && uv.x < .998 && uv.y < .998; }
/** Follows a reflection across the picture. rgb: what it met, a: how sure we are. */
vec4 reflectOnScreen(vec3 p, vec3 r, float rough, float j){
  float toward = dot(r, normalize(p - uEye));           // a ray that comes back at the lens leaves the picture
  float sure = smoothstep(-.35, .1, toward) * smoothstep(.42, .22, rough);
  if (sure < .01) return vec4(0);
  float st = .07, t = st * (.4 + j), was = 0.0;
  for (int i = 0; i < SSR_STEPS; i++){
    vec3 s = seen(p + r * t);
    if (s.z < .1 || !inside(s.xy)) return vec4(0);
    float d = s.z - depthAt(s.xy);
    if (d > .004 * s.z && d < min(st * 1.4 + .06, .4)){
      float a = was, b = t;
      for (int k = 0; k < 4; k++){ float m = (a + b) * .5; vec3 h = seen(p + r * m); if (h.z > depthAt(h.xy)) b = m; else a = m; }
      vec2 h = seen(p + r * b).xy; vec2 e = min(h, 1.0 - h);
      float edge = smoothstep(0.0, .09, e.x) * smoothstep(0.0, .09, e.y);
      return vec4(min(textureLod(tPrev, h, 0.0).rgb, vec3(9.0)), sure * edge * smoothstep(14.0, 7.0, b));
    }
    was = t; st *= SSR_GROW; t += st;
  }
  return vec4(0);
}
/** Does something close stand between here and the light? Only for the last hand's breadth, which maps are too coarse for. */
float touching(vec3 p, vec3 l, float reach, float thick, bool moving, float j){
  float sum = 0.0;
  for (int i = 0; i < 6; i++){
    float t = (float(i) + .3 + j) / 6.3; vec3 s = seen(p + l * t * reach);
    if (!inside(s.xy)) break;
    float d = s.z - depthAt(s.xy);
    if (d > .012 && d < thick && (!moving || textureLod(tBounce, s.xy, 0.0).a > .5)) sum = max(sum, 1.0 - t * .75);
  }
  return sum;
}

// ---- materials: slope x, slope y, roughness, tone, one layer each (blender/world/textures.py)
const float LACQUER = 1.0, BARE = 7.0;
vec2 mUv, mDx, mDy;               // where we are on the face, in metres, and how fast that changes
vec4 mat(float layer, float per, vec2 shift){
  vec4 t = textureGrad(tMat, vec3(mUv * per + shift, layer), mDx * per * .7, mDy * per * .7);   // sharper than the pixels: the frames average out
  t.xy = (t.xy - 128.0 / 255.0) * 2.0;
  return t;
}
// Two looks at the same tile, far apart and swapped by a slow noise, so the eye never finds the repeat.
vec4 matWide(float layer, float per, float pick){
  float k = smoothstep(.38, .62, pick);
  vec4 a = k < .99 ? mat(layer, per, vec2(0)) : vec4(0), b = k > .01 ? mat(layer, per * .87, vec2(.37, .61)) : vec4(0);
  return mix(a, b, k);
}
void main(){
  int kind = int(vM.z * 255.0 + .5);
  float rough = vM.x, metal = vM.y, extra = vM.w;
  vec3 N = normalize(vN), V = uEye - vP;
  float dist = length(V); V /= dist;
  if (dot(N, V) < 0.0) N = -N;
  vec3 col = vC.rgb;
  if (kind == 7) col *= mix(vec3(1), uPaint, step(.9, min(col.r, min(col.g, col.b))));
  oVel = vec4(velocity(), STATIC == 1 ? 0.0 : .5, 1.0);

  if (kind == 3){ oCol = vec4(skyCol(normalize(vP - uEye)), 0.0); return; }
  if (kind == 4 || kind == 10){
    float on = STATIC == 1 ? lampOn(vP.x) : uGlow;
#ifdef SIGN
    int letter = 0; for (int i = 0; i < 6; i++) if (vO.z > uGap[i]) letter++;
    on = .34 * uTube[letter];
#endif
    vec3 e = kind == 4 ? vec3(1.0, .80, .56) * 26.0 : vec3(.96, .98, 1.0) * 15.0;
    oCol = vec4(mix(vec3(.10), e, on), 0.0); return;
  }
  if (kind == 5){
    float k = STATIC == 1 ? lampOn(vP.x) : uGlow;
    if (STATIC == 1 && abs(vP.x - 22.0) < 4.0) k *= .55 + 1.1 * uFlash;
    oCol = vec4(vC.rgb * (.35 + 8.5 * k), 0.0); return;
  }

  // surface detail, laid on by place, along whichever axis the face looks
  vec3 q = STATIC == 1 ? vP : vO, an = abs(STATIC == 1 ? N : vON);
  vec2 tuv = an.y > max(an.x, an.z) ? q.xz : an.x > an.z ? q.zy : q.xy;
  vec3 gr = texture(tGrunge, tuv * .31).rgb;
  float big = texture(tGrunge, tuv * .047 + .37).r;
  float fine = 1.0 - smoothstep(14.0, 34.0, dist);
  // On round things two directions meet: choose between them per pixel and let the frames average it out.
  vec3 T, B;
  {
    vec3 qx = dFdx(q), qy = dFdy(q), wt = pow(an, vec3(6.0)); wt /= wt.x + wt.y + wt.z;
    float pick = ign(gl_FragCoord.xy + 17.0 + uFrame * 5.588);
    if (pick < wt.y){ mUv = q.xz; mDx = qx.xz; mDy = qy.xz; T = vec3(1,0,0); B = vec3(0,0,1); }
    else if (pick < wt.y + wt.x){ mUv = q.zy; mDx = qx.zy; mDy = qy.zy; T = vec3(0,0,1); B = vec3(0,1,0); }
    else { mUv = q.xy; mDx = qx.xy; mDy = qy.xy; T = vec3(1,0,0); B = vec3(0,1,0); }
#if STATIC == 0
    T = normalize(uTurn * T); B = normalize(uTurn * B);
    if (kind != 14){ mUv *= 2.6; mDx *= 2.6; mDy *= 2.6; }
#endif
  }
  vec2 slope = vec2(0);
  float coat = 0.0, mirror = 0.0;
  float cover = 1.0, flake = 0.0, wet = 0.0;

  if (kind == 0){
    float edge = vC.a;
    vec4 m = matWide(LACQUER, 1.1, gr.r);
    vec3 g3 = texture(tGrunge, tuv * 1.13 + .21).rgb;
    float raw = g3.b * .42 + g3.r * .30 + gr.r * .16 + edge * .27 - (1.0 - extra) * .22;
    float chip = smoothstep(.71, .735, raw) * step(.02, extra);
    float lip = smoothstep(.675, .715, raw) * (1.0 - chip) * step(.02, extra);     // the broken edge of the paint, primer showing
    float scr = smoothstep(.25, .8, gr.g) * extra * .5 * fine;
    col *= mix(1.0, .74 + .34 * big, extra) * (1.0 - .16 * extra * gr.r) * (.86 + .28 * m.a);
    col = mix(col, col * 1.25 + .02, scr * .35);
    col = mix(col, vec3(lum(col)) * .7 + .12, lip * .5 * fine);
    metal = mix(metal, .85, chip * .8);
    rough = rough + (m.b - .36) * .75 * (.35 + extra * .65) + (big - .5) * .10;
    slope = m.xy * mix(.45, 1.0, extra);
    if (chip > .01){
      vec4 u = mat(BARE, 1.3, vec2(.2));
      col = mix(col, mix(vec3(.17, .075, .035), vec3(.31, .30, .29), smoothstep(.25, .6, u.a)), chip * .92);
      rough = mix(rough, u.b, chip); slope = mix(slope, u.xy, chip);
      metal *= mix(1.0, smoothstep(.2, .6, u.a), chip);
    }
    coat = (1.0 - chip) * mix(.25, .85, smoothstep(.4, .1, abs(extra - .6))) * (1.0 - lip) * (1.0 - .4 * gr.r);
    // big sheets are never quite flat, and they are riveted together: a lapped seam every metre and a half, a row of heads beside it
    slope += (texture(tGrunge, tuv * .19 + .11).rg - .5) * .10 * extra;
#if STATIC == 1
    if (extra > .3 && max(an.x, an.z) > .985 && dist < 26.0){
      float near = smoothstep(26.0, 12.0, dist), px = max(length(mDx), length(mDy));
      float u = (fract(mUv.x / 1.5 + .5) - .5) * 1.5, lap = smoothstep(.007 + px, .002, abs(u));
      vec2 rv = vec2(abs(u) - .05, (fract(mUv.y / .16) - .5) * .16);
      float r = length(rv) / .0135, head = smoothstep(1.0, .86 - px * 40.0, r);
      col *= 1.0 - .55 * lap * near; coat *= 1.0 - lap * near;
      slope.x -= smoothstep(.02, .0, abs(u)) * .25 * near;
      slope += vec2(rv.x * (u < 0.0 ? -1.0 : 1.0), rv.y) / .0135 * head * -1.1 * near;
      float run = smoothstep(.02, .0, abs(rv.x)) * smoothstep(.45, .8, gr.b + big * .3) * (1.0 - head);      // rust weeping from under them
      col *= 1.0 - (.30 * smoothstep(1.7, 1.0, r) * (1.0 - head) + .22 * run) * near;
      chip *= 1.0 - head;
    }
#endif
    // metal flake under the lacquer: each speck catches the light at its own angle
    if (dist < 14.0 && extra > .55 && extra < .65){
      vec2 fk = tuv * 210.0; vec2 id = floor(fk); vec3 rn = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5453);
      vec3 fN = normalize(N + (rn - .5) * .9);
      float gl = pow(clamp(dot(reflect(-V, fN), uSunDir) * .5 + .5, 0.0, 1.0), 60.0) * uDay + pow(clamp(dot(reflect(-V, fN), vec3(0, 1, 0)), 0.0, 1.0), 40.0) * .35;
      flake = gl * smoothstep(.45, .1, length(fract(fk) - .5)) * smoothstep(14.0, 3.0, dist) * (1.0 - chip);
    }
  } else if (kind == 1 || kind == 9){
    vec4 m = matWide(0.0, .42, big), m2 = mat(0.0, 1.9, vec2(.13, .47));
    slope = m.xy + m2.xy * .5 * fine;
    float isFloor = step(.99, N.y) * step(vP.y, .02);
    vec3 conc = vec3(.29, .275, .25);
    float worn = 1.0;
    if (kind == 9){
      worn = smoothstep(.50, .66, gr.b * .5 + gr.r * .28 + big * .22 + gr.g * .4 + (m.b - .5) * .35);
      col = mix(col, conc, worn * .9);
      slope *= mix(.45, 1.0, worn);          // paint fills the pores
    }
    col *= .70 + .42 * big; col *= .90 + .18 * gr.b;
    col *= mix(1.0, .52 + .96 * m.a, worn) * (.84 + .32 * m2.a);
    if (isFloor > .5){
      vec2 e = abs(fract(vP.xz / 5.0 + .2) - .5) * 5.0;       // saw cuts every five metres
      float cut = 1.0 - smoothstep(.008, .02, 2.5 - max(e.x, e.y));
      col *= 1.0 - .55 * cut * fine;
      rough = .16 + .32 * smoothstep(.2, .85, big * .6 + gr.r * .5) + gr.g * .12 + (m.b - .45) * .75 + (m2.b - .45) * .2 + cut * .4;
      if (kind == 9) rough = mix(.36 + (m.b - .45) * .3, rough, worn);
      // tyre tracks along the aisle
      float ty = smoothstep(.17, .10, abs(abs(vP.z - 5.15) - .62)) * smoothstep(.35, .7, texture(tGrunge, vec2(vP.x * .11, vP.z * .8)).r);
      col *= 1.0 - .30 * ty; rough = clamp(mix(rough, .30, ty * .5), .09, .85);
      mirror = 1.0; slope *= .6;
      // it was hosed down this morning: puddles in the low places, a damp edge around them
      float low = texture(tGrunge, vP.xz * .061 + vec2(.13, .57)).r * .72 + texture(tGrunge, vP.xz * .23).r * .28 - m.x * .04;
      wet = smoothstep(.565, .60, low);
      float damp = smoothstep(.44, .57, low);
      col *= 1.0 - .52 * damp; rough = mix(rough, rough * .55, damp);
      rough = mix(rough, .035, wet); slope *= 1.0 - wet;
      // drips from the roof
      if (wet > .01 && dist < 22.0) for (int k = 0; k < 2; k++){
        vec2 g = vP.xz * .55 + float(k) * vec2(.37, .61), id = floor(g); float h = fract(sin(dot(id, vec2(127.1, 311.7)) + float(k) * 9.0) * 43758.5);
        float age = fract(uTime * .33 + h) * 3.0; vec2 to = (fract(g) - .5 - (vec2(h, fract(h * 17.0)) - .5) * .5) / .55; float r = length(to);
        float w = r - age * .42; slope += to / (r + .01) * sin(w * 46.0) * exp(-w * w * 180.0) * exp(-age * 1.7) * .16 * wet;
      }
    } else rough = clamp(rough + (m.b - .45) * .5, .2, 1.0);
  } else if (kind == 2){
    vec4 m = matWide(2.0, 1.2, gr.r);
    slope = m.xy;
    rough = clamp(rough + (m.b - .42) * .8 + (gr.r - .5) * .18, .07, .9);
    col *= (.80 + .24 * gr.r) * (.8 + .4 * m.a);
    float rust = smoothstep(.70, .95, big * gr.r + vC.a * .14);
    if (rust > .01){ vec4 u = mat(BARE, 1.3, vec2(.2)); rust *= 1.0 - smoothstep(.35, .6, u.a) * .7; col = mix(col, vec3(.17, .075, .035), rust * .7); rough = mix(rough, .85, rust); metal *= 1.0 - rust * .8; }
  } else if (kind == 13){
    vec4 m = matWide(3.0, .85, big);
    slope = m.xy * .7;
    rough = clamp(m.b + (gr.r - .5) * .12, .16, .9);
    col *= .55 + 1.05 * m.a; col *= .85 + .2 * big;
  } else if (kind == 11){
    vec4 m = mat(5.0, 1.45, vec2(0));
    slope = m.xy; rough = m.b;
    col *= (.55 + .9 * m.a) * (.84 + .24 * gr.r) * (1.0 - vC.a * .10);
    col = mix(col, col * 1.35 + .02, vC.a * .35 * gr.b);            // corners go pale where they rub
  } else if (kind == 12){
    vec4 m = matWide(6.0, .95, gr.r);
    slope = m.xy; rough = clamp(m.b + (gr.r - .5) * .1, .3, 1.0);
    col *= mix(vec3(.38, .33, .30), vec3(1.28, 1.24, 1.16), m.a) * (.8 + .3 * big);
  } else if (kind == 6){
    vec4 m = mat(4.0, 2.4, vec2(0));
    slope = m.xy; rough = clamp(rough + (m.b - .62) * .7, .2, 1.0);
    col *= (.8 + .5 * gr.r) * (.6 + .9 * m.a); col += gr.g * .02;
  } else if (kind == 8){
    // ribs on the belt, running with it
    mUv.x -= uBelt;
    vec4 m = mat(4.0, 2.2, vec2(0));
    slope = m.xy * .8;
    float u = (vP.x - uBelt) * 9.0 + abs(vP.z) * 5.5;
    float w = fwidth(u);
    float rib = smoothstep(.62 - w, .70 + w, abs(fract(u) - .5) * 2.0) * (1.0 - smoothstep(.4, 1.2, w));
    vec2 buv = vec2(vP.x - uBelt, vP.z) * .3;
    float dust = texture(tGrunge, buv).r;
    col = mix(col, col * 2.6, rib * .5) * (.6 + .9 * m.a) + vec3(.024, .022, .018) * dust;
    rough = .46 + .25 * dust - rib * .12 + (m.b - .62) * .6;
    N = normalize(N + vec3((fract(u) - .5) * rib * .8, 0, 0));
    // the belt's seam
    float sm = abs(mod(vP.x - uBelt, 12.0) - 6.0); col = mix(col, vec3(.10), smoothstep(.02, .012, sm) * .6);
  } else if (kind == 7){
    vec4 m = mat(LACQUER, 2.2, vec2(0));
    slope = m.xy * .26;
    coat = 1.0; rough = clamp(rough + (gr.r - .5) * .05 + (m.b - .36) * .22, .04, 1.0);
#if STATIC == 0
    // a working life: moulded grain on the dark parts, rubbed corners, scuffs down low, dust on whatever faces up
    if (extra < .01 && dist < 16.0){
      float dark = smoothstep(.16, .05, lum(col));
      vec4 g = mat(4.0, 3.4, vec2(.2));
      slope += g.xy * .55 * dark; rough = mix(rough, .30 + g.b * .35, dark); coat *= 1.0 - .7 * dark;
      vec3 w = texture(tGrunge, tuv * 1.7 + .4).rgb;
      float scuff = smoothstep(.46, .70, w.g * .75 + w.b * .35) * (.35 + .65 * smoothstep(.9, .2, vP.y)) * (1.0 - dark);
      col = mix(col, col * .55 + .05, scuff * .55); rough = mix(rough, .62, scuff); coat *= 1.0 - .8 * scuff;
      float dust = smoothstep(.55, 1.0, N.y) * smoothstep(.3, .75, w.r);
      col = mix(col, vec3(.34, .31, .27), dust * .22); rough = mix(rough, .7, dust * .5);
    }
#endif
  }
#if DECAL == 1
  {
    vec4 d = texture(tDecal, vL, -.7);
    if (d.a < .02) discard;
    vec4 m = mat(LACQUER, 1.6, vec2(.3));
    col = d.rgb / max(d.a, .01); cover = d.a; rough = mix(.55, .4, m.b) + (gr.r - .5) * .2; slope = m.xy * .5; metal = 0.0; coat = 0.0;
    col *= .82 + .3 * m.a;
  }
#endif
  slope *= 1.0 - smoothstep(10.0, 40.0, dist) * .6;
#if STATIC == 0
  slope *= .55;      // things you could pick up are finished finer than the building
#endif
  N = normalize(N - T * slope.x - B * slope.y);
  {   // where the surface turns faster than the pixels can follow, blur the highlight instead of letting it crawl
    vec3 nx = dFdx(N), ny = dFdy(N);
    float r4 = rough * rough; r4 *= r4;
    rough = sqrt(sqrt(clamp(r4 + min(.22 * (dot(nx, nx) + dot(ny, ny)), .16), 0.0, 1.0)));
  }

  vec2 dn = vec2(uDay, lampSoft(vP.x));
  vec3 irr;
  float so;
#if STATIC == 1
  vec3 dayL = texture(tDay, vL).rgb * uLightRange.x * uSkyTint, nightL = texture(tNight, vL).rgb * uLightRange.y;
  irr = dayL * dn.x + nightL * dn.y;
  vec3 open = envDiffuse(vP, N, dn);
  so = clamp(lum(irr) / (lum(open) + 1e-4), 0.0, 1.0); so = mix(so, 1.0, .12);
  irr += open * .035;
#else
#if DECAL == 1
  // a label is lit by whatever light was baked under it
  irr = vC.rgb * uLightRange.x * uSkyTint * dn.x + vec3(1.0, .82, .60) * vC.a * vC.a * uLightRange.y * dn.y;
  so = clamp(lum(irr) / (lum(envDiffuse(vP, N, dn)) + 1e-4), .1, 1.0);
#else
  irr = envDiffuse(vP, N, dn);
  float low = clamp((vP.y - 1.0) * 1.4, 0.0, 1.0);
  so = mix(.55, 1.0, max(low, N.y));
  irr *= so;
#endif
#endif

  float jit = ign(gl_FragCoord.xy + uFrame * 5.588);
#if SSR_STEPS > 0 && DECAL == 0
  if (uFlat < .5){
    vec3 here = vec3(vWas.xy / vWas.w * .5 + .5, vWas.w);
    bool known = inside(here.xy);
    if (known && uFxA.z > .5){
      vec4 g = textureLod(tBounce, here.xy, 0.0);
      irr += g.rgb * (STATIC == 1 ? .8 : 1.15) * smoothstep(.12, .04, abs(depthAt(here.xy) - here.z) / here.z);
    }
#if STATIC == 1
    // the high-bays shine down: whatever rolls or rides here keeps their light off the ground under it
    if (known && uFxA.w > .5 && N.y > .7 && dist < 16.0 && vP.y < 1.6){
      vec3 up = normalize(vec3((jit - .5) * .5, 1.0, (fract(jit * 7.31) - .5) * .5));
      irr *= 1.0 - .72 * touching(vP + vec3(0, .015, 0), up, .85, .7, true, fract(jit * 3.77)) * (1.0 - .6 * uDay);
    }
#endif
  }
#endif
  float nv = clamp(dot(N, V), .02, 1.0);
  col = clamp(col, vec3(.007), vec3(.86));      // nothing real is blacker than coal or whiter than snow
  vec3 f0 = mix(vec3(.04), col, metal), dif = col * (1.0 - metal);
  float a = max(rough * rough, .004);
  vec3 ambient = irr * dif;
  vec3 R = reflect(-V, N);
  vec2 ab = envBRDF(rough, nv);
  vec3 spec;
  float occ = clamp(pow(nv + so, exp2(-14.0 * rough - 1.0)) - 1.0 + so, 0.0, 1.0);
  vec3 env = envSpec(vP, R, rough, dn) * occ;
#if MIRROR == 1
  if (mirror > .5){
    vec2 suv = gl_FragCoord.xy / uRes + (N.xz - vec2(0)) * vec2(.10, .16);
    float blur = rough * (2.2 + 2.0 / (1.0 + dist * .12)) * 3.0;
    vec3 m = vec3(0); float ws = 0.0;
    float j = ign(gl_FragCoord.xy + uFrame * 5.588);
    for (int i = 0; i < 5; i++){
      float an2 = 6.2831 * (float(i) / 5.0 + j), rr = sqrt((float(i) + .5) / 5.0) * exp2(blur) * 1.4;
      vec2 o = vec2(cos(an2) * .7, sin(an2) * 1.5) * rr / uRes * .5;   // reflections stretch towards you
      m += textureLod(tMirror, suv + o, max(blur - .8, 0.0)).rgb; ws += 1.0;
    }
    env = m / ws; ab = envBRDF(rough * .8, nv);
    f0 = mix(vec3(.07), vec3(.045), wet); if (wet > .0) env *= 1.0 + .5 * wet;
  }
#endif
  vec4 near = vec4(0);
#if SSR_STEPS > 0 && DECAL == 0
  if (uFlat < .5 && uFxA.y > .5 && dist < 24.0 && !(MIRROR == 1 && mirror > .5)){
    bool skin = coat > .3;      // lacquer reflects from its own smooth surface, bare metal and wet floors from theirs
    vec3 rn = vec3(jit, fract(jit * 7.31), fract(jit * 13.7)) - .5;
    float rr = skin ? .07 : rough;
    near = reflectOnScreen(vP + normalize(vN) * .012, normalize((skin ? reflect(-V, normalize(mix(normalize(vN) * sign(dot(vN, V)), N, .35))) : R) + rn * rr * rr * 1.6), rr, fract(jit * 3.77));
    near.rgb = min(near.rgb, env * 5.0 + .6);        // one bright window must not pepper a dark beam
    if (!skin) env = mix(env, near.rgb, near.a);
    else if (rough < .3) env = mix(env, near.rgb, near.a * .6);
  }
#endif
  spec = env * (f0 * ab.x + ab.y);
  vec3 lit = vec3(0);

  // the sun, live
  float nl = dot(N, uSunDir);
  if (uDay > .01 && nl > 0.0){
    float sh = sunShadow(vP, normalize(vN) * sign(dot(normalize(vN), uSunDir)), jit);
#if SSR_STEPS > 0 && STATIC == 1 && DECAL == 0
    if (sh > 0.0 && uFlat < .5 && uFxA.w > .5 && dist < 14.0) sh *= 1.0 - .85 * touching(vP + normalize(vN) * .01, uSunDir, .22, .16, false, fract(jit * 3.77));
#endif
    if (sh > 0.0){
      vec3 H = normalize(V + uSunDir);
      float nh = clamp(dot(N, H), 0.0, 1.0), vh = clamp(dot(V, H), 0.0, 1.0);
      vec3 F = f0 + (1.0 - f0) * pow(1.0 - vh, 5.0);
      vec3 s = F * ggx(nh, max(a, .02)) * vis(nl, nv, max(a, .02));
      if (coat > 0.0) s += coat * ggx(nh, .02) * vis(nl, nv, .02) * (.04 + .96 * pow(1.0 - vh, 5.0));
      lit += (dif / PI + min(s, vec3(12.0))) * uSunCol * nl * sh * uSun;
    }
  }
  // the machines' own lights
  for (int i = 0; i < POINTS; i++){
    vec3 L = uPointPos[i].xyz - vP; float d2 = dot(L, L), r2 = uPointPos[i].w * uPointPos[i].w;
    if (d2 > r2 || uPointCol[i].x + uPointCol[i].y + uPointCol[i].z < .001) continue;
    float d = sqrt(d2); L /= d;
    float l = dot(N, L); if (l <= 0.0) continue;
    float fall = 1.0 - d2 / r2; fall *= fall / (d2 + .15);
    vec3 H = normalize(V + L); float nh = clamp(dot(N, H), 0.0, 1.0);
    float a1 = max(a, .06);
    vec3 F = f0 + (1.0 - f0) * pow(1.0 - clamp(dot(V, H), 0.0, 1.0), 5.0);
    lit += (dif / PI + min(F * ggx(nh, a1) * vis(l, nv, a1), vec3(4.0))) * uPointCol[i] * l * fall;
  }
  // lacquer
  if (coat > 0.0){
    float fc = (.04 + .96 * pow(1.0 - nv, 5.0)) * coat;
    vec3 c = envSpec(vP, reflect(-V, normalize(vN) * sign(dot(vN, V))), .07, dn) * mix(so, 1.0, .3);
    c = mix(c, near.rgb, near.a);
    ambient *= 1.0 - fc; spec = spec * (1.0 - fc) + c * fc;
  }
  // the mirror ball goes round
  if (uBall.w > .01){ vec3 L = uBall.xyz - vP; float d = length(L); lit += beams(vP, uTime) * (dif * .9 + .06) * max(dot(N, L / d), 0.0) * 34.0 / (1.0 + d * .16); }
  vec3 em = vec3(0);
  if (kind == 7 && abs(extra - .77) < .02){   // the ball itself: each little mirror flashes as it passes a lamp
    vec3 r = reflect(-V, N);
    for (int k = 0; k < 5; k++){ float a = float(k) * 1.2566 + 2.6; vec3 d = normalize(vec3(cos(a), .25 + .35 * float(k % 2), sin(a)));
      vec3 c = k == 0 ? vec3(1.0, .75, .5) : k == 1 ? vec3(1.0, .12, .45) : k == 2 ? vec3(.8, 1.0, .1) : k == 3 ? vec3(.3, .28, 1.0) : vec3(1.0, .45, .08);
      lit += c * (pow(max(dot(r, d), 0.0), 70.0) * 26.0 + pow(max(dot(r, d), 0.0), 6.0) * .35) * uBall.w; }
  }
#if STATIC == 0
  // an edge of light from the lamps behind, so the ones who work here stand clear of the dark
  lit += pow(1.0 - nv, 3.5) * max(N.y * .6 + .5, 0.0) * (dif * .7 + .035) * (uDay * uSkyTint * .9 + lampSoft(vP.x) * vec3(1.0, .80, .56) * 1.5);
#endif
  lit += flake * mix(col, vec3(1.0), .4) * (lum(irr) * 5.0 + 2.2 * uDay);
  if (kind == 7 && extra > 0.0 && STATIC == 0 && abs(extra - .77) > .02) em = vC.rgb * extra * (.35 + 1.9 * uGlow) * (.5 + .8 * nv);
#if DECAL == 1
  if (extra > .5) em = col * smoothstep(.2, .6, lum(col)) * 2.4 * max(uGlow, .4);
#endif
  vec3 amb = ambient + spec;
  vec3 total = amb + lit + em;
  oCol = vec4(min(total, vec3(60.0)), clamp(lum(ambient + spec * .6) / (lum(total) + 1e-4), 0.0, 1.0));
#if DECAL == 1
  oCol.a = cover; oVel.a = cover;
#endif
}`;

/** Turns one material's three tiles (height, roughness, tone) into a layer of the array: slopes, roughness, tone. */
export const MATERIAL = /* glsl */ `precision highp float;
in vec2 vUv; layout(location=0) out vec4 o;
uniform sampler2D tMap; uniform float uDeep; uniform vec2 uPx;
float at(vec2 p, float tile){ return texture(tMap, vec2((fract(p.x) * (1.0 - uPx.x) + .5 * uPx.x + tile) / 3.0, fract(p.y))).r; }
void main(){
  float gx = 0.0, gy = 0.0;
  for (int i = -1; i <= 1; i++){
    float w = i == 0 ? 2.0 : 1.0;
    gx += w * (at(vUv + vec2(uPx.x, float(i) * uPx.y), 0.0) - at(vUv + vec2(-uPx.x, float(i) * uPx.y), 0.0));
    gy += w * (at(vUv + vec2(float(i) * uPx.x, uPx.y), 0.0) - at(vUv + vec2(float(i) * uPx.x, -uPx.y), 0.0));
  }
  o = vec4(clamp(vec2(gx, gy) * uDeep / uPx.x / 1024.0 * .5 + .5, 0.0, 1.0), at(vUv, 1.0), at(vUv, 2.0));
}`;

/** A lit picture: the front of a post, a tile of the wall, the reader's board. */
export const SCREEN_VERT = VERT_HEAD + /* glsl */ `
layout(location=1) in vec2 aUv;
#ifdef WALL
layout(location=5) in vec4 iAt;    // xyz of the tile, start time
layout(location=6) in vec4 iCell;  // film cell
#endif
uniform mat4 uVP, uPrevVP, uPrevModel, uJitterVP;
uniform vec2 uSize; uniform float uCut;
out vec2 vUv; out vec3 vP, vN; out vec4 vNow, vWas; flat out vec4 vCell; flat out float vStart;
void main(){
  vUv = aUv;
  vec3 p = vec3(position.xy * uSize, 0.0);
#ifdef WALL
  p += iAt.xyz; vCell = iCell; vStart = iAt.w;
#endif
  vec4 w = modelMatrix * vec4(p, 1.0);
  vP = w.xyz; vN = mat3(modelMatrix) * vec3(0, 0, 1);
  vNow = uVP * w; vWas = uPrevVP * uPrevModel * vec4(p, 1.0);
  gl_Position = uJitterVP * w;
}`;

export const SCREEN_FRAG = /* glsl */ `
precision highp float;
precision highp int;
${SCENE}
in vec2 vUv; in vec3 vP, vN; in vec4 vNow, vWas; flat in vec4 vCell; flat in float vStart;
uniform sampler2D tPic, tFilm, tText;
uniform vec4 uPic, uFilm;
uniform float uUseFilm, uPower, uCorner, uLit, uScan, uFade, uHover;
uniform vec2 uSize;
uniform float uBars[6]; uniform vec2 uVerdict;
uniform vec4 uGaze;   // where it looks (x, y), how shut the eyes are, mood -1..1
uniform vec3 uInk; uniform float uKind;
layout(location=0) out vec4 oCol;
layout(location=1) out vec4 oVel;
${LIGHT}
${VELOCITY}
float corners(vec2 uv, float r){ vec2 q = abs(uv - .5) * uSize - uSize * .5 + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main(){
  float d = corners(vUv, uCorner);
  if (d > 0.0) discard;
  vec3 c; float power = uPower;
#ifdef FACE
  // two eyes and a mouth on a dotted display
  vec2 q = (vUv - .5) * uSize / uSize.y, look = uGaze.xy * vec2(.20, .11);
  vec2 dots = vUv * uSize * 105.0;
  float open = 1.0 - uGaze.z, mood = uGaze.w, on = 0.0;
  for (int k = 0; k < 2; k++){
    float sd = k == 0 ? -1.0 : 1.0; vec2 e = q - look - vec2(sd * .36, .09);
    float happy = smoothstep(.45, .8, mood);
    float o = length(max(abs(e / vec2(1.0, max(open, .09))) - vec2(.0, .11), 0.0)) - .125;       // a pill that shuts
    float lid = e.y - (.13 - sd * e.x * 1.1 + min(mood, 0.0) * .34); if (mood < -.2) o = max(o, lid);   // sad lids slope outwards
    float arc = max(abs(length(e + vec2(0, .10)) - .17) - .045, -(e.y + .06));                     // or a happy arch
    on = max(on, smoothstep(.02, -.02, mix(o, arc, happy)));
  }
  vec2 m = q - look * .8 - vec2(0, -.27); float bend = mood * 2.6 * m.x * m.x;
  float w = .13 + .05 * abs(mood);
  float mouth = max(abs(m.y - bend + mood * .035) - (mood > .6 ? .045 : .024), abs(m.x) - w);
  on = max(on, smoothstep(.015, -.015, mouth));
  float dot_ = mix(1.0, smoothstep(.62, .30, length(fract(dots) - .5)), smoothstep(7.0, 3.0, length(uEye - vP)) * .55);
  c = uInk * on * dot_ + vec3(.006, .007, .008) + uInk * .012;
#elif defined(EYEBALL)
  vec2 q = (vUv - .5) * 2.0; float r = length(q);
  vec2 look = uGaze.xy * .40 * (1.0 - .3 * length(uGaze.xy)); float z = sqrt(max(1.0 - r * r, 0.0));
  vec2 i2 = (q - look) / mix(1.0, .82, length(look)); float ir = length(i2), an = atan(i2.y, i2.x);
  float vein = texture(tGrunge, vec2(an * .32, r * .5)).g * smoothstep(.55, 1.0, r);
  vec3 ball = mix(vec3(.95, .92, .84), vec3(.75, .26, .16), vein * .55);
  vec3 iris = mix(vec3(.10, .32, .02), vec3(.80, 1.0, .05), smoothstep(.18, .50, ir) * (.5 + .7 * texture(tGrunge, vec2(an * 1.6, ir * .35)).b)) * smoothstep(.56, .50, ir);
  float pup = mix(.20, .33, clamp(uGaze.w, 0.0, 1.0));
  c = mix(ball * (.16 + .26 * z), iris * .75, smoothstep(.56, .53, ir)); c *= smoothstep(pup - .02, pup + .02, ir);
  c += vec3(2.6) * smoothstep(.13, .09, length(q - look * .5 - vec2(-.24, .30))) + vec3(.7) * smoothstep(.07, .04, length(q - look * .5 - vec2(.20, -.22)));
  // lids, painted like the machine
  float up = mix(1.05, -.06, uGaze.z), low = mix(-1.1, -.10, uGaze.z);
  float lidU = up - .18 * q.x * q.x, lidD = low + .22 * q.x * q.x;
  float lid = max(smoothstep(-.012, .012, q.y - lidU), smoothstep(-.012, .012, lidD - q.y));
  c = mix(c * smoothstep(-.02, .22, lidU - q.y + .06), vec3(.62, .78, .01) * (.10 + .24 * z + .2 * smoothstep(.05, .0, abs(q.y - lidU))), lid);
  c *= smoothstep(1.0, .93, r);
#else
#ifdef PHONE
  // a dot-matrix display: every dot is on or off
  vec2 n = vec2(128.0, 24.0), at = (vUv - .5) * uSize / uSize.x * n.x + n * .5, cell = floor(at);   // square dots
  float inside = step(0.0, cell.y) * step(cell.y, n.y - 1.0);
  float on = smoothstep(.35, .6, texture(tText, (cell + .5) / n).r) * inside;
  float dotty = mix(1.0, smoothstep(.56, .36, length(fract(at) - .5)), smoothstep(11.0, 5.0, length(uEye - vP)));
  c = uInk * (on * dotty * 1.5 + .018 * dotty + .02);
#elif defined(BOARD)
  vec4 t = texture(tText, vUv);
  c = vec3(.008) + t.r * vec3(.90, .89, .84) * 1.25;
  vec2 p = vUv;
  for (int i = 0; i < 6; i++){
    float y = 1.0 - (.335 + float(i) * .098);
    float in_y = smoothstep(.027, .024, abs(p.y - y));
    float x = (p.x - .40) / .54;
    float seg = step(.14, fract(x * 26.0));
    if (x > 0.0 && x < 1.0) c += in_y * (vec3(.05) + step(x, uBars[i]) * seg * mix(vec3(1.0, .28, .10), vec3(.80, .98, .03), step(.5, uBars[i])) * 1.1);
  }
  c += t.g * uVerdict.x * vec3(.80, .98, .03) * 1.6 + t.b * uVerdict.y * vec3(1.0, .20, .07) * 2.0;
  c *= .92 + .08 * sin(vUv.y * 900.0);
#else
  #ifdef WALL
    vec2 cuv = vCell.xy + vUv * vCell.zw;
    c = pow(mix(texture(tPic, cuv).rgb, texture(tFilm, cuv).rgb, uUseFilm), vec3(2.2));
    float age = uFade - vStart;
    power *= smoothstep(0.0, .5, age);
    c += vec3(.86, 1.0, .1) * 2.4 * exp(-abs(age - .25) * 7.0) * step(0.0, age);
    c += vec3(.012, .012, .014) / max(uPower, .01);
  #else
    c = pow(mix(texture(tPic, uPic.xy + vUv * uPic.zw).rgb, texture(tFilm, uFilm.xy + vUv * uFilm.zw).rgb, uUseFilm), vec3(2.2));
    float edge = smoothstep(-.030, -.004, d);
    c += edge * uHover * vec3(.8, .98, .03) * 1.4;
    // the reader's line passing over
    float sx = abs(vP.x - 44.0);
    c = mix(c, c * .55 + vec3(.72, .95, .05) * 2.2, exp(-sx * sx * 900.0) * uScan);
    c *= 1.0 + .18 * uScan * step(sx, .5) * step(.86, fract(vP.y * 46.0));
    // fresh out of the press: still hot
    c += vec3(1.0, .94, .55) * uLit;
  #endif
#endif
#endif
  vec3 V = normalize(uEye - vP), N = normalize(vN);
  float nv = max(dot(N, V), .0);
  float f = .05 + .95 * pow(1.0 - nv, 5.0);
  vec2 dn = vec2(uDay, lampSoft(vP.x));
  vec3 glass = envSpec(vP, reflect(-V, N), .09, dn) * f;
  if (nv <= 0.0) { glass = vec3(0); c = vec3(.01); }
  glass += beams(vP, uTime) * .5;
  oCol = vec4(c * power + glass, 0.0);
  #ifdef PHONE
  oVel = vec4(velocity(), uLit, 1.0);   // new words: nothing of the last picture is kept
#else
  oVel = vec4(velocity(), .5, 1.0);
#endif
}`;

/** Steam, dust and sparks: soft points. */
export const DUST_VERT = /* glsl */ `precision highp float;
in vec3 position;
#define aSeed position
uniform mat4 uVP, uJitterVP; uniform float uTime, uDay, uPix; uniform vec3 uEye, uSunDir; uniform mat4 uSunMat;
uniform highp sampler2DShadow tSun;
out float vA; out float vB;
void main(){
  vec3 box = vec3(16.0, 6.0, 9.0);
  vec3 drift = vec3(.10, -.035, .05) * uTime + vec3(sin(uTime * .3 + aSeed.y * 40.0), cos(uTime * .23 + aSeed.x * 31.0), sin(uTime * .27 + aSeed.z * 23.0)) * .22;
  vec3 c = uEye * vec3(1.0, 0.0, .3) + vec3(0.0, 3.2, 0.0);
  vec3 p = mod(aSeed * box + drift - c, box) - box * .5 + c;
  vec4 v = uVP * vec4(p, 1.0);
  vec4 s = uSunMat * vec4(p, 1.0);
  float sun = texture(tSun, vec3(s.xy * .5 + .5, s.z * .5 + .499));
  vB = length(p - uEye);
  vA = (sun * uDay * 2.6 + .05) * smoothstep(.4, 1.4, vB) * smoothstep(9.0, 5.0, vB);
  gl_Position = uJitterVP * vec4(p, 1.0);
  gl_PointSize = clamp(uPix * (.007 + .008 * fract(aSeed.x * 91.0)) / v.w, 1.0, 9.0);
}`;
export const DUST_FRAG = /* glsl */ `
precision highp float; in float vA; in float vB;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oVel;
void main(){ float r = length(gl_PointCoord - .5) * 2.0; float a = smoothstep(1.0, .2, r) * vA; if (a < .003) discard; oCol = vec4(vec3(1.0, .93, .80) * a, 0.0); oVel = vec4(0); }`;

/** Sparks and confetti. Nothing is remembered between frames: where a piece is follows from when it was thrown. */
export const BURSTS = 8, PIECES = 90;
export const BURST_VERT = /* glsl */ `precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec4 aSeed;
layout(location=2) in float aSlot;
uniform vec4 uAt[${BURSTS}];     // where, when
uniform vec4 uHow[${BURSTS}];    // which way (x, y, z), kind: 0 sparks 1 confetti
uniform mat4 uVP, uPrevVP, uJitterVP; uniform float uTime, uDt; uniform vec3 uEye;
out vec3 vC; out vec4 vNow, vWas; out vec3 vN, vP; flat out float vKind; out vec2 vQ;
vec3 at(vec4 A, vec4 H, float t, out vec3 vel){
  vec3 r = aSeed.xyz * 2.0 - 1.0;
  if (H.w < .5){
    vec3 v = H.xyz + r * vec3(3.4, 2.6, 2.6) * (.4 + aSeed.w) + vec3(0, 1.4 * aSeed.w, 0);
    vec3 p = A.xyz + v * t + vec3(0, -4.9, 0) * t * t; vel = v + vec3(0, -9.8, 0) * t;
    if (p.y < .02){ float b = .35; float t0 = (v.y + sqrt(v.y * v.y + 19.6 * A.y)) / 9.8, u = max(t - t0, 0.0), vy = (9.8 * t0 - v.y) * b; p.y = max(.02 + vy * u - 4.9 * u * u, .015); vel = vec3(v.x, vy - 9.8 * u, v.z) * step(.016, p.y); }
    return p;
  }
  vec3 v = H.xyz + r * vec3(2.6, 2.0, 2.6); float k = 2.1 + aSeed.w;           // paper: thrown hard, then it floats
  vec3 p = A.xyz + v * (1.0 - exp(-k * t)) / k * 1.5 + vec3(0, -.62 - .4 * aSeed.w, 0) * max(t - .25, 0.0);
  p.xz += vec2(sin(t * (2.0 + aSeed.x * 2.0) + aSeed.y * 6.3), cos(t * (1.7 + aSeed.z * 2.0) + aSeed.x * 6.3)) * .16 * min(t, 1.0);
  vel = vec3(0); p.y = max(p.y, .012 + aSeed.w * .01); return p;
}
void main(){
  int s = int(aSlot + .5); vec4 A = uAt[s], H = uHow[s]; float t = uTime - A.w - aSeed.w * (H.w < .5 ? .05 : .12);
  float life = H.w < .5 ? .5 + .9 * aSeed.x : 7.0;
  vKind = H.w; vQ = position.xy * 2.0; vN = vec3(0, 1, 0);
  if (t < 0.0 || t > life){ gl_Position = vec4(2, 2, 2, 1); vNow = vWas = vec4(0, 0, 0, 1); vC = vP = vec3(0); return; }
  vec3 vel, v2, p = at(A, H, t, vel), p0 = at(A, H, max(t - uDt, 0.0), v2), a, b;
  if (H.w < .5){
    vec3 d = normalize(vel + vec3(0, 1e-3, 0)), side = normalize(cross(d, uEye - p));
    a = side * .0045 * (1.0 + aSeed.y); b = d * (.012 + length(vel) * .011);
    float f = 1.0 - t / life; vC = mix(vec3(1.0, .16, .01), vec3(1.0, .52, .12), f * f) * 15.0 * f;
  } else {
    float lie = step(p.y, .03), w = t * (3.0 + aSeed.x * 6.0) * (1.0 - lie) + aSeed.y * 6.3, w2 = aSeed.z * 6.3 + t * 1.3 * (1.0 - lie);
    a = vec3(cos(w2), 0, sin(w2)); b = lie > .5 ? vec3(-sin(w2), 0, cos(w2)) : vec3(-sin(w2) * cos(w), sin(w), cos(w2) * cos(w));
    vN = normalize(cross(a, b)); float z = smoothstep(7.0, 6.0, t); a *= .034 * z; b *= .055 * z;
    float h = fract(aSeed.x * 7.0 + aSeed.y * 3.0);
    vC = h < .3 ? vec3(.79, 1.0, .01) : h < .5 ? vec3(1.0, .05, .20) : h < .66 ? vec3(.11, .03, .55) : h < .82 ? vec3(1.0, .30, .02) : vec3(.92, .88, .78);
  }
  vec3 o = a * position.x * 2.0 + b * position.y * 2.0; vP = p + o;
  vNow = uVP * vec4(p + o, 1.0); vWas = uPrevVP * vec4(p0 + o, 1.0); gl_Position = uJitterVP * vec4(p + o, 1.0);
}`;
export const BURST_FRAG = /* glsl */ `
precision highp float;
precision highp int;
${SCENE}
in vec3 vC, vN, vP; in vec4 vNow, vWas; flat in float vKind; in vec2 vQ;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oVel;
${LIGHT}
${VELOCITY}
void main(){
  oVel = vec4(velocity(), 0.0, 1.0);
  if (vKind < .5){ oCol = vec4(vC * (1.0 - vQ.x * vQ.x) + .02, 0.0); return; }
  vec3 V = normalize(uEye - vP), N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
  vec2 dn = vec2(uDay, lampSoft(vP.x));
  vec3 l = envDiffuse(vP, N, dn) + envDiffuse(vP, -N, dn) * .5;
  l += uSunCol * uDay * .10 * abs(dot(N, uSunDir));
  for (int i = 0; i < POINTS; i++){ vec3 L = uPointPos[i].xyz - vP; float d2 = dot(L, L), r2 = uPointPos[i].w * uPointPos[i].w; if (d2 < r2){ float f = 1.0 - d2 / r2; l += uPointCol[i] * f * f / (d2 + .4) * (.1 + .3 * abs(dot(N, L)) / sqrt(d2)); } }
  float g = pow(abs(dot(reflect(-V, N), vec3(.2, .95, .24))), 24.0);
  oCol = vec4(vC * l + g * (l * .8 + .3 * uBall.w) + beams(vP, uTime) * vC * 4.0, .5);
}`;

const POST = /* glsl */ `
precision highp float;
in vec2 vUv; layout(location=0) out vec4 o;
float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))); }
`;

/** Half size: light hanging in the air (rgb) and contact shade (a). */
export const AIR = POST + P + BALL + /* glsl */ `
uniform sampler2D tGrunge; uniform float uTime; uniform vec3 uAmb;
uniform highp sampler2D tDepth; uniform highp sampler2DShadow tSun, tSunFar;
uniform mat4 uInvVP, uSunMat, uSunFar; uniform vec3 uEye, uSunCol, uSunDir, uFwd; uniform float uFrame, uDay, uLamp, uLampFront, uSun, uProj, uSteam;
uniform vec4 uPointPos[POINTS]; uniform vec3 uPointCol[POINTS]; uniform vec2 uRes;
uniform sampler2D tCol, tVel, tWas; uniform float uGi, uBegin;
layout(location=1) out vec4 oGi;
vec3 world(vec2 uv, float d){ vec4 p = uInvVP * vec4(vec3(uv, d) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main(){
  float d = textureLod(tDepth, vUv, 0.0).r;
  vec3 p = world(vUv, d), ray = p - uEye; float L = length(ray); ray /= L;
  float j = ign(gl_FragCoord.xy + uFrame * 5.588);

  // shade where things meet
  float ao = 1.0;
  if (d < .9999){
    vec2 px = 1.0 / uRes;
    float dr = textureLod(tDepth, vUv + vec2(px.x, 0), 0.0).r, dl = textureLod(tDepth, vUv - vec2(px.x, 0), 0.0).r;
    float du = textureLod(tDepth, vUv + vec2(0, px.y), 0.0).r, dd = textureLod(tDepth, vUv - vec2(0, px.y), 0.0).r;
    vec3 X = abs(dr - d) < abs(dl - d) ? world(vUv + vec2(px.x, 0), dr) - p : p - world(vUv - vec2(px.x, 0), dl);
    vec3 Y = abs(du - d) < abs(dd - d) ? world(vUv + vec2(0, px.y), du) - p : p - world(vUv - vec2(0, px.y), dd);
    vec3 n = normalize(cross(X, Y));
    float rad = clamp(uProj * .55 / L, 4.0 * px.y, .16), sum = 0.0;
    for (int i = 0; i < AO_DIRS; i++){
      float an = (float(i) + j) * 3.14159 / float(AO_DIRS);
      vec2 dir = vec2(cos(an) * uRes.y / uRes.x, sin(an));
      vec2 hz = vec2(0.0);
      for (int s = 0; s < 4; s++){
        float t = (float(s) + fract(j * 7.31 + float(i) * .618)) / 4.0; t = t * t * rad + 1.5 * px.y;
        for (int k = 0; k < 2; k++){
          vec2 u = vUv + dir * t * (k == 0 ? 1.0 : -1.0);
          vec3 h = world(u, textureLod(tDepth, u, 0.0).r) - p;
          float l2 = dot(h, h), v = dot(h, n) / sqrt(l2 + 1e-6);
          v = clamp(v - .06, 0.0, 1.0) * clamp(1.0 - l2 / .45, 0.0, 1.0);
          if (k == 0) hz.x = max(hz.x, v); else hz.y = max(hz.y, v);
        }
      }
      sum += hz.x + hz.y;
    }
    ao = clamp(1.0 - sum / float(AO_DIRS) * .72, 0.0, 1.0);
  }

  // light that comes off the bright things in the picture: posts, neon, screens, the sunlit floor
  vec4 mv = textureLod(tVel, vUv, 0.0);
  oGi = vec4(0, 0, 0, step(.25, mv.z));
#if GI_TAPS > 0
  if (uGi > .5 && d < .9999 && L < 30.0){
    vec2 px = 1.0 / uRes;
    float dr = textureLod(tDepth, vUv + vec2(px.x, 0), 0.0).r, dl = textureLod(tDepth, vUv - vec2(px.x, 0), 0.0).r;
    float du = textureLod(tDepth, vUv + vec2(0, px.y), 0.0).r, dd = textureLod(tDepth, vUv - vec2(0, px.y), 0.0).r;
    vec3 X = abs(dr - d) < abs(dl - d) ? world(vUv + vec2(px.x, 0), dr) - p : p - world(vUv - vec2(px.x, 0), dl);
    vec3 Y = abs(du - d) < abs(dd - d) ? world(vUv + vec2(0, px.y), du) - p : p - world(vUv - vec2(0, px.y), dd);
    vec3 n = normalize(cross(X, Y)), sum = vec3(0);
    float rad = clamp(uProj * 2.4 / L, 12.0 * px.y, .55);
    for (int i = 0; i < GI_TAPS; i++){
      float an = (float(i) + fract(j * 5.17)) * 2.39996, t = (float(i) + fract(j * 11.3 + .37)) / float(GI_TAPS);
      vec2 u = vUv + vec2(cos(an) * uRes.y / uRes.x, sin(an)) * (t * rad + 2.0 * px.y);
      if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) continue;
      vec3 h = world(u, textureLod(tDepth, u, 0.0).r) - p; float l2 = dot(h, h), c = dot(h, n) / sqrt(l2 + 1e-5);
      if (c < .04) continue;
      vec4 s = textureLod(tCol, u, 0.0);
      // the hall's own bounce is baked already; what moves or glows is not
      float fresh = mix(.10, 1.0, step(.25, textureLod(tVel, u, 0.0).z)) * (1.0 - s.a * .7);
      sum += min(s.rgb, vec3(5.0)) * fresh * c * t * 9.0 / (1.0 + l2 * 1.6);
    }
    vec3 gi = sum / float(GI_TAPS) * 1.15;
    // keep most of what was gathered before, if it is still the same place
    vec2 w = vUv - mv.xy;
    if (uBegin < .5 && w.x > 0.0 && w.y > 0.0 && w.x < 1.0 && w.y < 1.0) gi = mix(gi, min(textureLod(tWas, w, 0.0).rgb, gi * 6.0 + .06), .86);
    oGi.rgb = gi;
  }
#endif

  // march towards the surface, asking the sun's map at each step
  vec3 fog = vec3(0);
  float end = min(L, 34.0), st = end / float(AIR_STEPS), t = st * j;
  float g = .55, mu = dot(ray, uSunDir);
  float ph = (1.0 - g * g) / (12.566 * pow(1.0 + g * g - 2.0 * g * mu, 1.5)) + .05;
  for (int i = 0; i < AIR_STEPS; i++, t += st){
    vec3 q = uEye + ray * t;
    // thin everywhere, and a slow blanket of it along the floor
    float roll = texture(tGrunge, q.xz * .052 + vec2(uTime * .009, uTime * .004)).r * .6 + texture(tGrunge, q.xz * .13 - vec2(uTime * .013, 0) + q.y * .1).r * .4;
    float mist = smoothstep(.34, .72, roll) * exp(-max(q.y, 0.0) * 2.1) * smoothstep(1.0, 5.0, t);
    float dens = .0098 * exp(-max(q.y - 1.0, 0.0) * .06) * (.75 + .5 * roll) + .05 * mist;
    fog += uAmb * (mist * .10 + .0012) * st;
    if (uDay > .01){
      vec4 s = uSunMat * vec4(q, 1.0); vec3 c = s.xyz * .5 + .5;
      float in_;
      if (c.x > .01 && c.x < .99 && c.y > .01 && c.y < .99) in_ = textureLod(tSun, vec3(c.xy, c.z - .0004), 0.0);
      else { c = (uSunFar * vec4(q, 1.0)).xyz * .5 + .5; in_ = textureLod(tSunFar, vec3(c.xy, c.z - .001), 0.0); }
      fog += uSunCol * uSun * in_ * ph * dens * st;
    }
    // cones under the high-bays
    if (uLamp > .01 && q.y < 6.6){
      float cx = floor(q.x / 6.0 + .5) * 6.0; float on = smoothstep(0.0, .5, uLampFront - cx);
      if (cx > -1.0 && cx < 80.0){
        for (int k = 0; k < 2; k++){
          vec3 l = q - vec3(cx, 6.6, k == 0 ? 3.6 : -4.2);
          float h = -l.y + .25, r = length(l.xz);
          float cone = smoothstep(1.05, .35, r / (h * .85 + .2));
          fog += vec3(1.0, .80, .55) * cone * on * uLamp * 6.5 / (h * h + 1.2) * dens * st;
        }
      }
    }
    for (int k = 0; k < POINTS; k++){
      vec3 l = uPointPos[k].xyz - q; float d2 = dot(l, l), r2 = uPointPos[k].w * uPointPos[k].w;
      if (d2 < r2){ float f = 1.0 - d2 / r2; fog += uPointCol[k] * f * f / (d2 + .3) * .10 * dens * st * uSteam; }
    }
    if (uBall.w > .01) fog += beams(q, uTime) * dens * st * 5.0 / (1.0 + distance(q, uBall.xyz) * .12);
  }
  o = vec4(fog, ao);
}`;

/** Smooths the half-size pass without crossing edges. */
export const AIR_BLUR = POST + /* glsl */ `
uniform sampler2D tMap, tGi; uniform highp sampler2D tDepth; uniform vec2 uDir; uniform vec2 uNF;
layout(location=1) out vec4 oGi;
float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
void main(){
  float z = lin(textureLod(tDepth, vUv, 0.0).r); vec4 s = textureLod(tMap, vUv, 0.0), g = textureLod(tGi, vUv, 0.0); float w = 1.0, flag = g.a;
  for (int i = -3; i <= 3; i++){ if (i == 0) continue;
    vec2 u = vUv + uDir * float(i); float z2 = lin(textureLod(tDepth, u, 0.0).r);
    float k = exp(-float(i * i) * .16) * exp(-abs(z2 - z) / (z * .02 + .02)); s += textureLod(tMap, u, 0.0) * k; g += textureLod(tGi, u, 0.0) * k; w += k; }
  o = s / w; oGi = vec4(g.rgb / w, flag);
}`;

/** Lit scene + shade + air. */
export const COMBINE = POST + /* glsl */ `
uniform sampler2D tCol, tAir; uniform highp sampler2D tDepth; uniform vec2 uNF; uniform vec3 uHaze; uniform vec2 uOn;
float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
void main(){
  vec4 c = textureLod(tCol, vUv, 0.0), a = textureLod(tAir, vUv, 0.0);
  float z = lin(textureLod(tDepth, vUv, 0.0).r);
  vec3 r = c.rgb * mix(1.0, a.a, c.a * .92 * uOn.x);
  float f = (1.0 - exp(-max(z - 8.0, 0.0) * .0040)) * uOn.y;
  r = mix(r, uHaze, f) + a.rgb * uOn.y;
  o = vec4(r, z);
}`;

/** Temporal anti-aliasing: every frame is drawn a hair apart and folded into the last ones. */
export const TAA = POST + /* glsl */ `
uniform sampler2D tNow, tWas, tVel; uniform highp sampler2D tDepth; uniform vec2 uIn, uOut, uJit; uniform float uReset; uniform mat4 uInvVPj, uPrevVP;
vec3 toY(vec3 c){ return vec3(c.r * .25 + c.g * .5 + c.b * .25, c.r * .5 - c.b * .5, -c.r * .25 + c.g * .5 - c.b * .25); }
vec3 fromY(vec3 c){ float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
vec3 tm(vec3 c){ return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 itm(vec3 c){ return c / max(1.0 - max(c.r, max(c.g, c.b)), .002); }
float held(vec2 uv){ return textureLod(tWas, uv, 0.0).a; }
vec3 hist(vec2 uv){   // Catmull-Rom in five reads
  vec2 p = uv * uOut, c = floor(p - .5) + .5, f = p - c;
  vec2 w0 = f * (-.5 + f * (1.0 - .5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w12 = w1 + w2, t0 = (c - 1.0) / uOut, t3 = (c + 2.0) / uOut, t12 = (c + w2 / w12) / uOut;
  vec4 r = vec4(textureLod(tWas, vec2(t12.x, t0.y), 0.0).rgb, 1.0) * w12.x * w0.y + vec4(textureLod(tWas, vec2(t0.x, t12.y), 0.0).rgb, 1.0) * w0.x * w12.y
   + vec4(textureLod(tWas, t12, 0.0).rgb, 1.0) * w12.x * w12.y + vec4(textureLod(tWas, vec2(t3.x, t12.y), 0.0).rgb, 1.0) * w3.x * w12.y + vec4(textureLod(tWas, vec2(t12.x, t3.y), 0.0).rgb, 1.0) * w12.x * w3.y;
  return max(r.rgb / r.a, vec3(0));
}
void main(){
  vec2 px = 1.0 / uIn, uv = vUv;
  vec2 pos = uv * uIn, base = floor(pos) + .5;
  // nearest thing in the neighbourhood decides the motion; colours are gathered round the true sample point
  vec3 m1 = vec3(0), m2 = vec3(0), sum = vec3(0), lo = vec3(1e9), hi = vec3(-1e9); float ws = 0.0, best = 2.0; vec2 bu = uv;
  float bestW = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 q = base + vec2(x, y), u = q * px;
    vec4 s = textureLod(tNow, u, 0.0); vec3 c = toY(tm(s.rgb));
    float d = textureLod(tDepth, u, 0.0).r; if (d < best){ best = d; bu = u; }
    vec2 k = q - uJit - pos; float w = exp(-2.2 * dot(k, k)); bestW = max(bestW, w);
    sum += c * w; ws += w; m1 += c; m2 += c * c; lo = min(lo, c); hi = max(hi, c);
  }
  vec3 now = sum / ws; m1 /= 9.0; vec3 sd = sqrt(max(m2 / 9.0 - m1 * m1, vec3(0)));
  vec3 v3 = textureLod(tVel, bu, 0.0).xyz; vec2 v = v3.xy;
  vec2 was = uv - v;
  vec3 r = now; float n = 0.0;
  if (uReset < .5 && was.x > 0.0 && was.y > 0.0 && was.x < 1.0 && was.y < 1.0){
    vec3 h = toY(tm(hist(was)));
    vec3 a = max(m1 - sd * 1.25, lo), b = min(m1 + sd * 1.25, hi);
    vec3 c = (a + b) * .5, e = (b - a) * .5 + 1e-4, k = (h - c) / e;
    float o_ = max(abs(k.x), max(abs(k.y), abs(k.z)));
    n = held(was) * (1.0 - step(.75, v3.z));
    if (o_ > 1.0){ h = c + (h - c) / o_; n = min(n, mix(14.0, 3.0, clamp(o_ - 1.0, 0.0, 1.0))); }
    float speed = length(v * uOut);
    n = min(n, mix(28.0, 7.0, clamp(speed / 24.0, 0.0, 1.0)));
    float k_ = mix(.3, 1.0, bestW), al = k_ / (n + 1.0);
    n += k_;
    float w1 = al / (1.0 + now.x * 1.5), w0 = (1.0 - al) / (1.0 + h.x * 1.5);
    r = (now * w1 + h * w0) / (w0 + w1);
  }
  o = vec4(max(itm(clamp(fromY(r), 0.0, .998)), vec3(0)), n);
}`;

/** Lens blur, half size: a disc of light for everything away from the focus. rgb, a = blur radius. */
export const DOF = POST + /* glsl */ `
uniform sampler2D tMap, tZ; uniform float uFocus, uAperture, uFrame; uniform vec2 uRes;
float coc(float z){ return clamp(uAperture * (z - uFocus) / z, -1.0, 1.0); }
void main(){
  float R = uRes.y * .022, c0 = coc(textureLod(tZ, vUv, 0.0).a);
  vec3 sum = textureLod(tMap, vUv, 0.0).rgb; float w = 1.0, far = abs(c0);
  for (int i = 1; i < 34; i++){
    float r = sqrt(float(i) / 34.0), a = float(i) * 2.39996;
    vec2 u = vUv + vec2(cos(a), sin(a)) * r * R / uRes;
    float c = coc(textureLod(tZ, u, 0.0).a);
    float reach = c > c0 ? min(abs(c), max(abs(c0), .0) * 1.0 + .02) : abs(c);  // the far blur never leaks over what is sharp
    float k = smoothstep(r - .12, r + .05, reach);
    vec3 s = min(textureLod(tMap, u, 0.0).rgb, vec3(24.0));
    k *= 1.0 + lum(s) * .08;
    sum += s * k; w += k; far = max(far, k > .5 ? min(abs(c), reach) : 0.0);
  }
  o = vec4(sum / w, far);
}`;

/** Full size: sharp picture and lens blur joined, then smeared along the camera's own movement. */
export const LENS = POST + /* glsl */ `
uniform sampler2D tMap, tDof, tVel; uniform float uBlur, uFrame, uDofOn; uniform vec2 uRes;
vec3 at(vec2 u){ vec3 c = textureLod(tMap, u, 0.0).rgb; if (uDofOn > .5){ vec2 h = 1.0 / uRes; vec4 d = (textureLod(tDof, u + h, 0.0) + textureLod(tDof, u - h, 0.0) + textureLod(tDof, u + vec2(h.x, -h.y), 0.0) + textureLod(tDof, u + vec2(-h.x, h.y), 0.0)) * .25; c = mix(c, d.rgb, smoothstep(.04, .22, d.a)); } return c; }
void main(){
  vec3 c = at(vUv);
  if (uBlur > .001){
    vec2 v = textureLod(tVel, vUv, 0.0).xy * uBlur; float l = length(v * uRes); float mx = uRes.y * .035;
    if (l > 1.5){ v *= min(1.0, mx / l); float j = ign(gl_FragCoord.xy + uFrame * 5.588) - .5;
      for (int i = 0; i < 8; i++) c += at(clamp(vUv + v * ((float(i) + .5 + j) / 8.0 - .5), vec2(.001), vec2(.999))); c /= 9.0; }
  }
  o = vec4(c, 1.0);
}`;

export const DOWN = POST + /* glsl */ `
uniform sampler2D tMap; uniform vec2 uPx; uniform float uFirst;
vec3 s(vec2 d){ vec3 c = textureLod(tMap, vUv + d * uPx, 0.0).rgb; if (uFirst > .5){ c = min(c, vec3(40.0)); c /= 1.0 + lum(c) * .12; } return c; }
void main(){
  vec3 a = s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1));
  vec3 b = s(vec2(-2, 0)) + s(vec2(2, 0)) + s(vec2(0, -2)) + s(vec2(0, 2));
  vec3 c = s(vec2(-2, -2)) + s(vec2(2, -2)) + s(vec2(-2, 2)) + s(vec2(2, 2));
  o = vec4(a * .125 + b * .0625 + c * .03125 + s(vec2(0)) * .125, 1.0);
}`;
export const UP = POST + /* glsl */ `
uniform sampler2D tMap; uniform vec2 uPx; uniform float uGain;
void main(){ vec3 c = textureLod(tMap, vUv, 0.0).rgb * 4.0;
  for (int i = 0; i < 4; i++){ vec2 d = vec2(i < 2 ? -1 : 1, i % 2 == 0 ? -1 : 1); c += textureLod(tMap, vUv + d * uPx, 0.0).rgb; }
  c += 2.0 * (textureLod(tMap, vUv + vec2(uPx.x, 0), 0.0).rgb + textureLod(tMap, vUv - vec2(uPx.x, 0), 0.0).rgb + textureLod(tMap, vUv + vec2(0, uPx.y), 0.0).rgb + textureLod(tMap, vUv - vec2(0, uPx.y), 0.0).rgb);
  o = vec4(c / 16.0, uGain); }`;

/** The lens smears the brightest lights sideways, as an anamorphic one does. */
export const STREAK = POST + /* glsl */ `
uniform sampler2D tMap; uniform float uStep, uFirst; uniform vec2 uPx;
void main(){
  vec3 c = vec3(0); float w = 0.0;
  for (int i = -4; i <= 4; i++){ float k = exp(-float(i * i) * .13); vec3 s = textureLod(tMap, vUv + vec2(float(i) * uStep * uPx.x, 0), 0.0).rgb;
    if (uFirst > .5){ float l = lum(s); s *= smoothstep(1.6, 5.0, l); s = min(s, vec3(14.0)); }
    c += s * k; w += k; }
  o = vec4(c / w, 1.0);
}`;

/** The eye: one number for how bright the picture is, following it slowly. */
export const METER = POST + /* glsl */ `
uniform sampler2D tMap, tWas; uniform float uK;
void main(){
  float s = 0.0, w = 0.0;
  for (int y = 0; y < 5; y++) for (int x = 0; x < 7; x++){
    vec2 u = (vec2(x, y) + .5) / vec2(7.0, 5.0); float k = exp(-dot(u - .5, u - .5) * 3.0);     // the middle counts most
    s += log2(lum(textureLod(tMap, u, 0.0).rgb) + .004) * k; w += k; }
  o = vec4(mix(texelFetch(tWas, ivec2(0), 0).r, s / w, uK), 0.0, 0.0, 1.0);
}`;

/** For the look panel: one buffer on its own. */
export const VIEW = POST + /* glsl */ `
uniform sampler2D tMap; uniform float uMode;
void main(){
  vec4 c = textureLod(tMap, vUv, 0.0); vec3 r = c.rgb;
  if (uMode < 1.5) r = r / (1.0 + r);                                   // light, squeezed into range
  else if (uMode < 2.5) r = vec3(c.a);                                 // shade
  else if (uMode < 3.5) r = vec3(1.0 - exp(-c.a * .06));               // distance
  else if (uMode < 4.5) r = vec3(.5 + c.xy * 12.0, c.z);               // motion
  o = vec4(pow(max(r, 0.0), vec3(uMode < 1.5 ? .4545 : 1.0)), 1.0);
}`;

/** Film: bloom, exposure, AgX, grade, vignette, grain. */
export const FILM = POST + /* glsl */ `
uniform sampler2D tMap, tBloom, tStreak, tGrunge, tMeter; uniform vec4 uFxB, uFxC; uniform float uGlowUp, uExposure, uTime, uSharp, uFadeIn, uDim; uniform vec2 uRes; uniform vec3 uWarm;
vec3 agx(vec3 c){
  const mat3 A = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  c = A * c; c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0);
  vec3 x2 = c * c, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
}
vec3 agxOut(vec3 c){
  const mat3 B = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  return B * c;
}
vec3 tap(vec2 u){ return textureLod(tMap, u, 0.0).rgb; }
void main(){
  vec2 e = vUv - .5; float r2 = dot(e, e);
  vec2 px = 1.0 / uRes, ca = e * r2 * .0045 * uFxB.x;
  vec3 c = vec3(tap(vUv + ca).r, tap(vUv).g, tap(vUv - ca).b);
  if (uSharp > 0.0){
    vec3 n = (tap(vUv + vec2(px.x, 0)) + tap(vUv - vec2(px.x, 0)) + tap(vUv + vec2(0, px.y)) + tap(vUv - vec2(0, px.y))) * .25;
    float l = lum(c), k = lum(n); float sh = clamp((l - k) / (l + k + .02), -.25, .25); c *= 1.0 + sh * uSharp * 2.0 * uFxB.y;
  }
  vec3 bl = textureLod(tBloom, vUv, 0.0).rgb, st = textureLod(tStreak, vUv, 0.0).rgb;
  float smear = texture(tGrunge, vUv * vec2(uRes.x / uRes.y, 1.0) * .7).g + smoothstep(.55, .95, texture(tGrunge, vUv * vec2(uRes.x / uRes.y, 1.0) * .5 + .3).b);   // fingerprints on the glass
  c = mix(c, bl, uGlowUp * uFxB.z) + bl * smear * .05 * uFxB.z + st * mix(vec3(1.0), vec3(.72, .9, 1.25), .5) * .17 * uFxB.w;
  // the shot sets the exposure; the eye only leans on it, a third of a stop at most
  float eye = clamp((log2(.135) - texelFetch(tMeter, ivec2(0), 0).r - log2(uExposure)) * .30, -.33, .33) * uFxC.x;
  c *= uExposure * exp2(eye) * uWarm;
  c *= 1.0 - r2 * .55 * uFxC.y;
  vec3 x = agx(c);
  float l = lum(x);
  x = pow(max(x, 0.0), vec3(1.24)) * 1.075;                // a touch more punch than plain AgX
  l = lum(x); x = l + (x - l) * 1.28;
  x = mix(x, x * vec3(.93, 1.0, 1.05) + vec3(.0, .003, .007), smoothstep(.35, .0, l));
  c = agxOut(x);
  c = clamp(c, 0.0, 1.0);
  float g = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.7, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  c += g * mix(mix(.008, .034, uFxC.z), mix(.008, .012, uFxC.z), sqrt(l));     // with the grain off this is only the dither that keeps gradients from banding
  o = vec4(c * uFadeIn * uDim, 1.0);
}`;
