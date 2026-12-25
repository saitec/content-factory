import{Box3 as Ce,BufferAttribute as W,BufferGeometry as pt,Camera as Re,CanvasTexture as Jt,ClampToEdgeWrapping as Ue,Color as Ut,CustomBlending as Zt,DataTexture as Ee,DepthTexture as te,DoubleSide as bt,Frustum as ee,GLSL3 as ut,Group as X,HalfFloatType as Ne,InstancedBufferAttribute as Mt,InstancedBufferGeometry as ie,LessEqualCompare as _e,LinearFilter as it,LinearMipmapLinearFilter as Et,LinearSRGBColorSpace as Oe,MathUtils as St,Matrix3 as Ie,Matrix4 as V,Mesh as at,NearestFilter as Pt,NoColorSpace as ae,NoToneMapping as Ve,NormalBlending as qe,Object3D as Be,OneFactor as Nt,OneMinusSrcAlphaFactor as We,PerspectiveCamera as Ge,Points as je,RawShaderMaterial as st,Ray as oe,RedFormat as He,RepeatWrapping as se,SRGBColorSpace as $e,Scene as kt,Sphere as Ye,SrcAlphaFactor as Ke,Texture as Xe,UnsignedIntType as re,Vector2 as I,Vector3 as A,Vector4 as B,VideoTexture as Qe,WebGLArrayRenderTarget as Je,WebGLRenderTarget as le,WebGLRenderer as Ze,ZeroFactor as ti}from"./chunk-36USYIAT.js";import"./chunk-SXQKJU6F.js";var ei=`precision highp float;
out vec2 vUv;
void main(){ vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0); }`,ne=`#define POINTS 7
`,ue=`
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
}`,_t=ne+ue+`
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
`,Ot=`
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
`,It=`precision highp float;
layout(location=0) in vec3 position;
uniform mat4 modelMatrix;
`,ii=It+`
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
}`,ai=It+`
uniform mat4 uSunMat; uniform vec4 uStretch;
void main(){ vec3 p = position; p.xy += sign(p.xy) * uStretch.xy; gl_Position = uSunMat * modelMatrix * vec4(p, 1.0); }`,oi="precision mediump float; void main(){}",Vt=`
vec2 velocity(){ return (vNow.xy / vNow.w - vWas.xy / vWas.w) * .5; }`,si=`
precision highp float;
precision highp int;
${_t}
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
${Ot}
${Vt}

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
}`,ri=`precision highp float;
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
}`,li=It+`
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
}`,ni=`
precision highp float;
precision highp int;
${_t}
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
${Ot}
${Vt}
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
}`,ui=`precision highp float;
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
}`,hi=`
precision highp float; in float vA; in float vB;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oVel;
void main(){ float r = length(gl_PointCoord - .5) * 2.0; float a = smoothstep(1.0, .2, r) * vA; if (a < .003) discard; oCol = vec4(vec3(1.0, .93, .80) * a, 0.0); oVel = vec4(0); }`,ht=8,he=90,vi=`precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec4 aSeed;
layout(location=2) in float aSlot;
uniform vec4 uAt[${ht}];     // where, when
uniform vec4 uHow[${ht}];    // which way (x, y, z), kind: 0 sparks 1 confetti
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
}`,ci=`
precision highp float;
precision highp int;
${_t}
in vec3 vC, vN, vP; in vec4 vNow, vWas; flat in float vKind; in vec2 vQ;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oVel;
${Ot}
${Vt}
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
}`,G=`
precision highp float;
in vec2 vUv; layout(location=0) out vec4 o;
float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))); }
`,fi=G+ne+ue+`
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
}`,mi=G+`
uniform sampler2D tMap, tGi; uniform highp sampler2D tDepth; uniform vec2 uDir; uniform vec2 uNF;
layout(location=1) out vec4 oGi;
float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
void main(){
  float z = lin(textureLod(tDepth, vUv, 0.0).r); vec4 s = textureLod(tMap, vUv, 0.0), g = textureLod(tGi, vUv, 0.0); float w = 1.0, flag = g.a;
  for (int i = -3; i <= 3; i++){ if (i == 0) continue;
    vec2 u = vUv + uDir * float(i); float z2 = lin(textureLod(tDepth, u, 0.0).r);
    float k = exp(-float(i * i) * .16) * exp(-abs(z2 - z) / (z * .02 + .02)); s += textureLod(tMap, u, 0.0) * k; g += textureLod(tGi, u, 0.0) * k; w += k; }
  o = s / w; oGi = vec4(g.rgb / w, flag);
}`,pi=G+`
uniform sampler2D tCol, tAir; uniform highp sampler2D tDepth; uniform vec2 uNF; uniform vec3 uHaze; uniform vec2 uOn;
float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
void main(){
  vec4 c = textureLod(tCol, vUv, 0.0), a = textureLod(tAir, vUv, 0.0);
  float z = lin(textureLod(tDepth, vUv, 0.0).r);
  vec3 r = c.rgb * mix(1.0, a.a, c.a * .92 * uOn.x);
  float f = (1.0 - exp(-max(z - 8.0, 0.0) * .0040)) * uOn.y;
  r = mix(r, uHaze, f) + a.rgb * uOn.y;
  o = vec4(r, z);
}`,di=G+`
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
}`,xi=G+`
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
}`,gi=G+`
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
}`,wi=G+`
uniform sampler2D tMap; uniform vec2 uPx; uniform float uFirst;
vec3 s(vec2 d){ vec3 c = textureLod(tMap, vUv + d * uPx, 0.0).rgb; if (uFirst > .5){ c = min(c, vec3(40.0)); c /= 1.0 + lum(c) * .12; } return c; }
void main(){
  vec3 a = s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1));
  vec3 b = s(vec2(-2, 0)) + s(vec2(2, 0)) + s(vec2(0, -2)) + s(vec2(0, 2));
  vec3 c = s(vec2(-2, -2)) + s(vec2(2, -2)) + s(vec2(-2, 2)) + s(vec2(2, 2));
  o = vec4(a * .125 + b * .0625 + c * .03125 + s(vec2(0)) * .125, 1.0);
}`,yi=G+`
uniform sampler2D tMap; uniform vec2 uPx; uniform float uGain;
void main(){ vec3 c = textureLod(tMap, vUv, 0.0).rgb * 4.0;
  for (int i = 0; i < 4; i++){ vec2 d = vec2(i < 2 ? -1 : 1, i % 2 == 0 ? -1 : 1); c += textureLod(tMap, vUv + d * uPx, 0.0).rgb; }
  c += 2.0 * (textureLod(tMap, vUv + vec2(uPx.x, 0), 0.0).rgb + textureLod(tMap, vUv - vec2(uPx.x, 0), 0.0).rgb + textureLod(tMap, vUv + vec2(0, uPx.y), 0.0).rgb + textureLod(tMap, vUv - vec2(0, uPx.y), 0.0).rgb);
  o = vec4(c / 16.0, uGain); }`,bi=G+`
uniform sampler2D tMap; uniform float uStep, uFirst; uniform vec2 uPx;
void main(){
  vec3 c = vec3(0); float w = 0.0;
  for (int i = -4; i <= 4; i++){ float k = exp(-float(i * i) * .13); vec3 s = textureLod(tMap, vUv + vec2(float(i) * uStep * uPx.x, 0), 0.0).rgb;
    if (uFirst > .5){ float l = lum(s); s *= smoothstep(1.6, 5.0, l); s = min(s, vec3(14.0)); }
    c += s * k; w += k; }
  o = vec4(c / w, 1.0);
}`,Mi=G+`
uniform sampler2D tMap, tWas; uniform float uK;
void main(){
  float s = 0.0, w = 0.0;
  for (int y = 0; y < 5; y++) for (int x = 0; x < 7; x++){
    vec2 u = (vec2(x, y) + .5) / vec2(7.0, 5.0); float k = exp(-dot(u - .5, u - .5) * 3.0);     // the middle counts most
    s += log2(lum(textureLod(tMap, u, 0.0).rgb) + .004) * k; w += k; }
  o = vec4(mix(texelFetch(tWas, ivec2(0), 0).r, s / w, uK), 0.0, 0.0, 1.0);
}`,Si=G+`
uniform sampler2D tMap; uniform float uMode;
void main(){
  vec4 c = textureLod(tMap, vUv, 0.0); vec3 r = c.rgb;
  if (uMode < 1.5) r = r / (1.0 + r);                                   // light, squeezed into range
  else if (uMode < 2.5) r = vec3(c.a);                                 // shade
  else if (uMode < 3.5) r = vec3(1.0 - exp(-c.a * .06));               // distance
  else if (uMode < 4.5) r = vec3(.5 + c.xy * 12.0, c.z);               // motion
  o = vec4(pow(max(r, 0.0), vec3(uMode < 1.5 ? .4545 : 1.0)), 1.0);
}`,Pi=G+`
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
}`,qt=Math.PI*2,H=(t,e=0,i=1)=>Math.min(i,Math.max(e,t)),vt=(t,e,i)=>{let a=H((i-t)/(e-t));return a*a*(3-2*a)},Bt=2.0333,ki=[{id:"pip",paint:"#ff6a10",ink:"#ffd7a0",from:[.9,-.1],to:[2.6,.15],up:.965,round:16,start:0,mood:1,hat:void 0},{id:"dot",paint:"#ffffff",ink:"#7be3ff",hat:"hat_hard",hold:"carton",from:[11.2,-1.75],to:[9.2,-1.8],round:17,start:.1,mood:.3},{id:"bam",paint:"#6a3be0",ink:"#ff8fd0",hat:"hat_phones",from:[30.2,-1.75],to:[28.4,-1.85],round:21,start:.05,mood:1},{id:"nerd",paint:"#1fb6a6",ink:"#d8ff3a",hat:"hat_beanie",from:[50,-1.5],to:[48.6,-1.6],round:19,start:.1,mood:.2},{id:"mop",paint:"#ff3d6e",ink:"#fff1c9",hold:"mop",from:[62.1,-2.3],to:[63,-2.4],round:9,start:0,mood:-.7},{id:"ziggy",paint:"#e7ff07",ink:"#c9ff5a",hat:"hat_party",from:[76.3,-1.65],to:[77.4,-1.75],round:14,start:.05,mood:1},{id:"boss",paint:"#ffffff",ink:"#ffc84a",hat:"hat_crown",from:[78,-3.1],to:[79,-2.2],round:23,start:.05,mood:.7}],dt=1.18,zi=class{constructor(t){this.kit=t,this.bots=[],this.eyes=[],this.signs=[],this.slot=0,this.t=0,this.mood=0,this.moodAt=-10,this.dt={value:1/60};let{geo:e,scene:i}=t;for(let h of ki){let n=new X,m=new X,u=[];n.scale.setScalar(dt),i.add(n),n.add(m);let x=(w,S,F=!0)=>{let E=t.part(e[w],S,F);return u.push(E),E},s=new Ut(h.paint),d=w=>w.u("uPaint").value.set(s.r,s.g,s.b);d(x("bot",m));let g=x("bot_wheel",n);g.mesh.position.y=.17;let v=[-1,1].map(w=>{let S=new X;return S.position.set(w*.29,.44,0),m.add(S),d(x("bot_arm",S,!1)),S});if(h.hat){let w=x(h.hat,m);w.mesh.position.set(h.hat==="hat_party"?.12:0,h.hat==="hat_party"?1.06:h.hat==="hat_crown"?1.075:h.hat==="hat_beanie"?1:1.05,0),h.hat==="hat_phones"&&(w.mesh.position.y=1.09),w.mesh.rotation.z={hat_party:-.28,hat_crown:.16,hat_hard:.05}[h.hat]??0}h.hold==="carton"&&x("carton",m).mesh.position.set(0,.42,.43),h.hold==="mop"&&x("mop",n).mesh.position.set(.12,0,.42);let p=new Ut(h.ink),f=t.screen({FACE:1},{uSize:{value:new I(.56,.31)},uCorner:{value:.125},uInk:{value:new A(p.r,p.g,p.b)},uPower:{value:3.4}},m);f.mesh.position.set(0,.86,.2495),u.push(f),this.bots.push({...h,g:n,lean:m,parts:u,face:f,wheel:g,arms:v,at:new A(h.from[0],0,-h.from[1]),yaw:0,v:0,roll:0,tilt:0,air:0,vy:0,spin:0,squash:0,pleased:0,gaze:new I,on:!1})}for(let h of[-1.45,0,1.45]){let n=t.screen({EYEBALL:1},{uSize:{value:new I(.9,.9)},uCorner:{value:.45}},i);n.mesh.position.set(62.5+h,2.15,1.81),this.eyes.push({part:n,shut:0,gaze:new I})}this.ball=t.part(e.ball,i);for(let[h,n,m,u,x,s]of[["neon_in",15.4,3.65,2.1,[1,.03,.2],.4],["neon_no",53.5,3.75,.1,[1,.04,.007],0],["neon_yes",68.4,3.6,.1,[.8,1,.01],0]]){let d=t.part(e[h],i,!1);d.mesh.position.set(n,m,-u),this.signs.push({part:d,x:n,rgb:[...x],from:s})}let a=new ie,r=ht*he,o=new Float32Array(r*4).map(()=>Math.random()),l=new Float32Array(r).map((h,n)=>Math.floor(n/he));a.setAttribute("position",new W(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),a.setIndex([0,1,2,0,2,3]),a.setAttribute("aSeed",new Mt(o,4)),a.setAttribute("aSlot",new Mt(l,1)),a.instanceCount=r,this.at=Array.from({length:ht},()=>new B(0,-9,0,-99)),this.how=Array.from({length:ht},()=>new B),this.bits=a}burstUniforms(){return{uAt:{value:this.at},uHow:{value:this.how},uDt:this.dt}}throwAt(t,e,i,a,r,o,l){let h=this.slot=(this.slot+1)%ht;this.at[h].set(e,i,a,this.t),this.how[h].set(r,o,l,t)}react(t){this.mood=t?1:-1,this.moodAt=this.t}step(t){let{t:e,dt:i,cam:a}=t,r=a.position.x,o=e*Bt,l=Math.exp(-(o%1)*4);this.t=e,this.dt.value=Math.max(i,1/240);let h=Math.exp(-Math.max(0,e-this.moodAt-.6)*1.2)*this.mood,n=new A;this.bots.forEach((s,d)=>{let g=s.at.x,v=Math.abs(s.at.x-r)<(s.id==="pip"?16:20);if(v!==s.on||!s.g.userData.set){s.on=s.g.userData.set=v,s.g.userData.set=!0;for(let O of s.parts)O.show(v)}if(!v)return;let p=(e/s.round+s.start)%1,f=s.hold==="mop",w=f?.5-.5*Math.cos(p*qt):vt(.42,.52,p)-vt(.9,1,p);s.at.x=s.from[0]+(s.to[0]-s.from[0])*w,s.at.z=-(s.from[1]+(s.to[1]-s.from[1])*w);let S=s.at.x-g,F=i>0?H(S/i,-4,4):0;s.v+=(F-s.v)*Math.min(1,i*9);let E=Math.atan2(a.position.x-s.at.x,a.position.z-s.at.z),U=H(E,-1.25,1.25);Math.abs(s.v)>.12&&!f&&(U=Math.sign(s.v)*1.15),f&&(U=U*.55+Math.sin(p*qt*2)*.12),t.party>.2&&(U+=Math.sin(o*Math.PI*.5+d)*.5*t.party),s.yaw+=(U-s.yaw)*(t.still?1:1-Math.exp(-5*i)),(s.vy||s.air)&&(s.vy-=13*i,s.air+=s.vy*i,s.spin=Math.max(0,s.spin-i/.62),s.air<=0&&(s.squash=H(-s.vy*.05,0,.3),s.air=s.vy=s.spin=0)),s.squash*=Math.exp(-7*i),s.pleased=Math.max(0,s.pleased-i*.4);let y=t.party*l,c=Math.sin(e*2.1+d*1.7)*.012;s.g.position.set(s.at.x,(s.up??0)+s.air+t.party*Math.abs(Math.sin(o*Math.PI))*.09,s.at.z),s.g.rotation.y=s.yaw+s.spin*s.spin*qt;let M=s.squash*Math.cos((.3-s.squash)*30)+y*.07;s.g.scale.set(dt*(1+M*.5),dt*(1-M+c),dt*(1+M*.5)),s.roll+=s.v*i/(.17*dt),s.wheel.mesh.rotation.x=s.roll*Math.sign(Math.sin(s.yaw)||1),s.tilt+=(H(Math.abs(s.v)*.09,0,.2)-s.tilt)*Math.min(1,i*5),s.lean.rotation.x=s.tilt+Math.sin(e*1.3+d)*.016,s.lean.rotation.z=Math.sin(e*1.7+d*2.4)*.026+t.party*Math.sin(o*Math.PI)*.13;let P=s.hold?0:Math.max(vt(.02,.05,p)*(1-vt(.2,.25,p))*(s.mood>.5?1:0),s.pleased,s.air>0?1:0),[b,R]=s.arms;if(b.rotation.set(0,0,-.16-.05*Math.sin(e*2+d)),R.rotation.set(0,0,.16+.05*Math.sin(e*2+d)),s.hold==="carton")b.rotation.set(-1.15,0,.12),R.rotation.set(-1.15,0,-.12);else if(f){let O=Math.sin(e*4.2);b.rotation.set(-1,.5+O*.2,.2),R.rotation.set(-1.25,-.2+O*.2,0),s.parts.find(j=>j.mesh.geometry===this.kit.geo.mop)?.mesh.rotation.set(-.42+O*.05,0,O*.3,"YXZ")}else R.rotation.z=.16+P*(2.45+Math.sin(e*11)*.32);!s.hold&&t.party>.05&&(b.rotation.z-=t.party*(1.6+Math.sin(o*Math.PI)*.9),R.rotation.z+=t.party*(1.6-Math.sin(o*Math.PI)*.9)*(1-P)),n.set(s.at.x,.98+(s.up??0),s.at.z).project(a);let L=Math.sin(e*.37+d*2)>.72?Math.sin(e*.9+d):0,k=H((t.ptr.x-n.x)*1.5+L*.6,-1,1),T=H((t.ptr.y-n.y)*1.3,-1,1);s.gaze.x+=(k-s.gaze.x)*Math.min(1,i*9),s.gaze.y+=(T-s.gaze.y)*Math.min(1,i*9);let z=(e*.31+d*.37)%1,_=z<.045?1-Math.abs(z/.0225-1):0,D=H(s.mood+h*(s.mood>0?.8:.4)+s.pleased*2+t.party*2,-1,1);s.face.u("uGaze").value.set(s.gaze.x,s.gaze.y,_,D)});let m=Math.abs(r-62.5)<19;this.eyes.forEach((s,d)=>{if(s.part.show(m),!m)return;n.copy(s.part.mesh.position).project(a);let g=Math.abs(t.ptr.x)+Math.abs(t.ptr.y)>.001,v=g?H((t.ptr.x-n.x)*1.6,-1,1):H((r-62.5)*.16,-1,1)+Math.sin(e*.5)*.2,p=g?H((t.ptr.y-n.y)*1.5,-1,1):-.1,f=Math.min(1,i*(12-d*2));s.gaze.x+=(v-s.gaze.x)*f,s.gaze.y+=(p-s.gaze.y)*f,s.shut=Math.max(0,s.shut-i*.75);let w=(e*.23+d*.018)%1,S=w<.05?1-Math.abs(w/.025-1):0;s.part.u("uGaze").value.set(s.gaze.x,s.gaze.y,Math.max(S,vt(0,.25,s.shut),.12),t.party+Math.max(0,h))});for(let[s,d]of this.signs.entries()){let g=Math.abs(d.x-r)<26;if(d.part.show(g),!g)continue;let v=Math.sin(e*.7+s*2.1)>.93&&Math.sin(e*57)>.1,p=s?Math.max(0,s===1?-h:h):0;d.part.u("uGlow").value=(v&&!t.still?.12:.55+.03*Math.sin(e*31))*(.55+.45*t.night)+p*.5}let u=vt(0,.5,t.party),x=this.ball;x.show(t.party>.002),x.mesh.position.set(79.4,8.4-u*5.35,2.1),x.mesh.rotation.y=e*.22,this.kit.shared.uBall.value.set(79.4,x.mesh.position.y,2.1,t.party*u)}lights(t,e){let i=this.signs[0],a=this.bots[0];for(let m of this.signs)Math.abs(m.x-e-1)<Math.abs(i.x-e-1)&&(i=m);for(let m of this.bots)Math.abs(m.at.x-e-1.5)<Math.abs(a.at.x-e-1.5)&&(a=m);let r=i.part.u("uGlow").value*15,o=i.part.mesh.position;t(5,o.x,o.y-.1,o.z+.7,5.5,i.rgb[0]*r,i.rgb[1]*r,i.rgb[2]*r);let l=a.face.u("uInk").value,h=Math.sin(a.yaw),n=Math.cos(a.yaw);t(6,a.at.x+h*.75,.85+(a.up??0)+a.air,a.at.z+n*.75,2.2,l.x*.8,l.y*.8,l.z*.8)}pick(t){let e=null,i=new A,a=new A,r=(o,l)=>{t.closestPointToPoint(i,a);let h=a.distanceTo(t.origin);a.distanceTo(i)<l&&(!e||h<e.far)&&(e={who:o,far:h})};for(let o of this.bots)o.on&&r(o.id,(i.set(o.at.x,.72+(o.up??0)+o.air,o.at.z),.56));return this.eyes.forEach((o,l)=>o.part.mesh.visible&&r(`eye${l}`,(i.copy(o.part.mesh.position),.46))),e}poke(t){let e=this.bots.find(i=>i.id===t);if(e){if(e.air>0)return;e.vy=4.3,e.air=.001,e.spin=1,e.pleased=1,this.throwAt(1,e.at.x,1.2+(e.up??0),e.at.z,0,3.2,0)}else t.startsWith("eye")&&(this.eyes[+t[3]].shut=1.3)}top(t,e){let i=this.bots.find(a=>a.id===t);return i?e.set(i.at.x,1.62+(i.up??0)+i.air,i.at.z):t.startsWith("eye")?e.copy(this.eyes[+t[3]].part.mesh.position).add(new A(0,.55,0)):null}},Ai={chunks:[{v:1729,i:4971,lo:[-9,0,-11],hi:[86,.004,9],at:0,len:51222,map:"floor"},{v:16950,i:35292,lo:[-8.5,0,-10.8],hi:[85.1,8.6,8.602],at:51222,len:461826,map:"near"},{v:23274,i:50343,lo:[-8.5,0,-10.8],hi:[85.1,8.6,8.602],at:513048,len:639783,map:"near"},{v:28791,i:62520,lo:[-8.5,0,-10.8],hi:[85.1,8.6,8.602],at:1152831,len:792171,map:"near"},{v:28693,i:61263,lo:[-8.5,0,-10.8],hi:[85.1,8.6,8.602],at:1945002,len:786342,map:"near"},{v:26165,i:54084,lo:[-8.5,0,-10.8],hi:[85.1,8.6,8.602],at:2731344,len:711717,map:"near"},{v:13047,i:28815,lo:[-8.5,0,-10.8],hi:[85.1,8.6,8.602],at:3443061,len:360432,map:"near"},{v:31449,i:59427,lo:[-9.3,-.6,-11.3395],hi:[87.04,10.96686,9.34671],at:3803493,len:838710,map:"shell"},{v:28026,i:55143,lo:[-9.3,-.6,-11.3395],hi:[87.04,10.96686,9.34671],at:4642203,len:753975,map:"shell"},{v:33342,i:65208,lo:[-9.3,-.6,-11.3395],hi:[87.04,10.96686,9.34671],at:5396178,len:895806,map:"shell"},{v:34711,i:66618,lo:[-9.3,-.6,-11.3395],hi:[87.04,10.96686,9.34671],at:6291984,len:928785,map:"shell"},{v:33525,i:64098,lo:[-9.3,-.6,-11.3395],hi:[87.04,10.96686,9.34671],at:7220769,len:896319,map:"shell"},{v:16413,i:30984,lo:[-9.3,-.6,-11.3395],hi:[87.04,10.96686,9.34671],at:8117088,len:437625,map:"shell"},{v:492,i:630,lo:[-9.3,-.6,-11.3395],hi:[87.04,10.96686,9.34671],at:8554713,len:12222,map:"shell"}],movers:{decals:{v:788,i:1182,lo:[-3.7606,.006,-10.284],hi:[76.49279,4.335,8.33865],at:8566935,len:20094},slab:{v:226,i:672,lo:[-.5,-.89,-.035],hi:[.5,.89,.035],at:8587029,len:6762},foot:{v:242,i:708,lo:[-.31,0,-.17],hi:[.31,.1,.178],at:8593791,len:7206},lamp:{v:805,i:3660,lo:[-.45,0,-.45],hi:[.45,1,.45],at:8600997,len:27885},speaker:{v:2079,i:5784,lo:[-.43,0,-.21],hi:[.43,.84,.25],at:8628882,len:61011},sauce:{v:992,i:3888,lo:[-.24,0,-.24],hi:[.24,1,.2455],at:8689893,len:32496},serum:{v:2456,i:5502,lo:[-.25,0,-.18],hi:[.25,1,.184],at:8722389,len:68082},r_base:{v:1048,i:3108,lo:[-.51,0,-.37],hi:[.36,.96,.37],at:8790471,len:31332},r_upper:{v:806,i:2340,lo:[-.2,-.2,-.19],hi:[1.35,.2,.19],at:8821803,len:23946},r_fore:{v:786,i:2700,lo:[-.21,-.19,-.21798],hi:[1.05,.30929,.21],at:8845749,len:24606},r_hand:{v:452,i:1332,lo:[-.31,-.27,-.12],hi:[.31,.09927,.12],at:8870355,len:13488},r_finger:{v:96,i:264,lo:[-.045,-.5,-.06],hi:[.025,-.24,.06],at:8883843,len:2808},ram:{v:462,i:1308,lo:[-1.45,.05,-1],hi:[1.45,1.9,.93],at:8886651,len:13626},pusher:{v:260,i:744,lo:[-.475,-.375,-1.75],hi:[.475,.375,.07],at:8900277,len:7692},sign_a:{v:868,i:1800,lo:[-.122,-.40749,-2.35],hi:[.08,.40749,2.35],at:8907969,len:23628},sign_b:{v:1122,i:2388,lo:[-.122,-.4037,-2.35],hi:[.08,.4037,2.35],at:8931597,len:30726},dial:{v:1206,i:3912,lo:[-.30758,0,-.308],hi:[.308,.159,.308],at:8962323,len:37062},bot:{v:2225,i:7224,lo:[-.4,.2,-.27],hi:[.4,1.09,.27],at:8999385,len:68397},bot_arm:{v:206,i:900,lo:[-.064,-.325,-.06335],hi:[.064,.00961,.06335],at:9067782,len:7026},bot_wheel:{v:820,i:3456,lo:[-.17,-.17,-.17],hi:[.17,.17,.17],at:9074808,len:27588},hat_hard:{v:570,i:2184,lo:[-.345,0,-.345],hi:[.345,.255,.345],at:9102396,len:18522},hat_phones:{v:1444,i:7128,lo:[-.475,-.36426,-.135],hi:[.475,.11892,.135],at:9120918,len:51708},hat_beanie:{v:588,i:2964,lo:[-.33,-.03,-.33],hi:[.33,.405,.33],at:9172626,len:21240},hat_party:{v:300,i:810,lo:[-.2,0,-.1989],hi:[.2,.43,.1989],at:9193866,len:8730},hat_crown:{v:854,i:2436,lo:[-.26427,0,-.24891],hi:[.26427,.23,.27],at:9202596,len:25242},mop:{v:946,i:4848,lo:[-.18265,.00668,-.18261],hi:[.18154,1.25,.18224],at:9227838,len:34410},carton:{v:72,i:168,lo:[-.22,-.15,-.171],hi:[.22,.152,.171],at:9262248,len:2016},ball:{v:2140,i:5268,lo:[-.61757,-.62,-.61658],hi:[.61757,9,.61658],at:9264264,len:60744},neon_in:{v:4728,i:9708,lo:[-1.83,-.31379,-.075],hi:[1.83,4.5,.052],at:9325008,len:128412},neon_no:{v:1874,i:4008,lo:[-1.055,-.3781,-.075],hi:[1.055,4.5,.052],at:9453420,len:51378},neon_yes:{v:2660,i:5556,lo:[-1.18,-.34355,-.075],hi:[1.18,4.5,.052],at:9504798,len:72528},phone:{v:2650,i:7272,lo:[-1.10516,-1.38,-.62],hi:[1.10516,12,.05],at:9577326,len:77466},phone_bell:{v:510,i:2388,lo:[-.24,-.17,-.24],hi:[.24,.1,.24],at:9654792,len:17874},phone_set:{v:5358,i:29388,lo:[-1.50154,-2.15306,-.44993],hi:[1.29707,.26323,.285],at:9672666,len:200682},key_1:{v:261,i:729,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9873348,len:7668},key_2:{v:476,i:1116,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9881016,len:13344},key_3:{v:551,i:1251,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9894360,len:15324},key_4:{v:296,i:798,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9909684,len:8610},key_5:{v:431,i:1035,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9918294,len:12156},key_6:{v:466,i:1104,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9930450,len:13098},key_7:{v:301,i:801,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9943548,len:8724},key_8:{v:566,i:1290,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9952272,len:15756},key_9:{v:506,i:1176,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9968028,len:14154},key_0:{v:456,i:1092,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9982182,len:12852},key_plus:{v:286,i:774,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:9995034,len:8328},key_back:{v:270,i:756,lo:[-.235,-.125,-.02],hi:[.235,.125,.115],at:10003362,len:7938}},light:{"decals-day":.7239,"decals-night":3.5259,"floor-day":.7259,"floor-night":2.0213,"near-day":.8571,"near-night":2.5287,"shell-day":3.2054,"shell-night":1.4941},probes:[[3,1.9,3.2],[12,1.9,3.4],[22,2.1,4.2],[34,1.9,3.2],[46.5,2,3.4],[56.5,2,4],[68,1.9,3.4],[76,2,3.2]],env:{day:4.485,night:14.359}},Q=Ai,ve="world";function ce(t,e){let{v:i,i:a}=e,r=e.at,o=(v,p,f)=>{let w=0;for(let S=0;S<i;S++)w=w+(t[r+S]<<8)+t[r+i+S]&65535,p[S*v+f]=w;r+=2*i},l=new Uint16Array(i*4);for(let v=0;v<3;v++)o(4,l,v);let h=new Int8Array(i*4);for(let v=0;v<3;v++){let p=0;for(let f=0;f<i;f++)h[f*4+v]=p=p+t[r+f]<<24>>24;r+=i}let n=new Uint8Array(i*4),m=new Uint8Array(i*4);for(let v of[n,m])for(let p=0;p<4;p++,r+=i)for(let f=0;f<i;f++)v[f*4+p]=t[r+f];let u=new Uint16Array(i*2);for(let v=0;v<2;v++)o(2,u,v);let x=i>65535?new Uint32Array(a):new Uint16Array(a),s=0;for(let v=0;v<a;v++){let p=t[r+v]|t[r+a+v]<<8|t[r+2*a+v]<<16;s+=p>>>1^-(p&1),x[v]=s}let d=new Float32Array(i*3);for(let v=0;v<3;v++){let p=e.lo[v],f=Math.max(e.hi[v]-p,1e-6)/65535;for(let w=0;w<i;w++)d[w*3+v]=p+l[w*4+v]*f}let g=new pt;return g.setAttribute("position",new W(d,3)),g.setAttribute("aN",new W(h,4,!0)),g.setAttribute("aC",new W(n,4,!0)),g.setAttribute("aM",new W(m,4,!0)),g.setAttribute("aL",new W(u,2,!0)),g.setIndex(new W(x,1)),g.boundingBox=new Ce(new A(...e.lo),new A(...e.hi)),g.boundingSphere=g.boundingBox.getBoundingSphere(new Ye),g}var Ti=()=>new Promise(t=>setTimeout(t,0));async function Fi(t){let e=await fetch(`${ve}/hall.bin`,{signal:t});if(!e.ok||!e.body)throw new Error("hall.bin");let i=await new Response(e.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),a=new Uint8Array(i),r=[];for(let l of Q.chunks)r.push({map:l.map,geo:ce(a,l)}),await Ti();let o=Object.fromEntries(Object.entries(Q.movers).map(([l,h])=>[l,ce(a,h)]));return{chunks:r,movers:o}}async function ot(t,e,{flip:i=!1,repeat:a=!1,mips:r=!0,half:o=!1,srgb:l=!0,alpha:h=!1}={}){let n=await fetch(t.includes("/")?t:`${ve}/${t}`,{signal:e});if(!n.ok)throw new Error(t);let m=await n.blob(),u={imageOrientation:i?"flipY":"none",premultiplyAlpha:h?"premultiply":"none",colorSpaceConversion:"none"},x=await createImageBitmap(m,u);if(o){let d=await createImageBitmap(x,{resizeWidth:x.width>>1,resizeHeight:x.height>>1,resizeQuality:"high"});x.close(),x=d}let s=new Xe(x);return s.flipY=!1,s.colorSpace=l?$e:ae,s.generateMipmaps=r,s.minFilter=r?Et:it,s.magFilter=it,s.wrapS=s.wrapT=a?se:Ue,a&&(s.anisotropy=8),s.needsUpdate=!0,s.onUpdate=()=>x.close(),s}var fe={stills:{"hushel-cat":{r:"9:16",uv:[.00195,.70942,.19385,.28896]},"hushel-post":{r:"1:1",uv:[.25195,.20942,.24609,.20454]},"hushel-ad":{r:"4:5",uv:[.59521,.44967,.24609,.25649]},"hushel-ugc":{r:"9:16",uv:[.19971,.70942,.19385,.28896]},"blipo-story":{r:"9:16",uv:[.39746,.70942,.19385,.28896]},"blipo-loud":{r:"16:9",uv:[.00195,.00162,.32812,.1526]},"blipo-ugc":{r:"9:16",uv:[.59521,.70942,.19385,.28896]},"blipo-powder":{r:"16:9",uv:[.33398,.00162,.32812,.1526]},"zubbo-pour":{r:"9:16",uv:[.79297,.70942,.19385,.28896]},"zubbo-carousel":{r:"1:1",uv:[.50195,.20942,.24609,.20454]},"zubbo-fries":{r:"9:16",uv:[.00195,.41721,.19385,.28896]},"zubbo-thumb":{r:"16:9",uv:[.66602,.00162,.32812,.1526]},"ovvie-drop":{r:"9:16",uv:[.19971,.41721,.19385,.28896]},"ovvie-carousel":{r:"1:1",uv:[.75195,.20942,.24609,.20454]},"ovvie-ugc":{r:"9:16",uv:[.39746,.41721,.19385,.28896]},"ovvie-ad":{r:"4:5",uv:[.00195,.15747,.24609,.25649]}},films:{"hushel-cat":[.00139,.36706,.24722,.63095],"zubbo-pour":[.25139,.36706,.24722,.63095],"ovvie-drop":[.50139,.36706,.24722,.63095],"ovvie-ugc":[.75139,.36706,.24722,.63095],"blipo-powder":[.00139,.00198,.45278,.36111]}},rt=31.5/13,q=22,lt=44,zt=53.5,At=62.5,Tt=76.6,Z=.965,Li=["hushel","blipo","zubbo","ovvie"],Di={hushel:"Hushel",blipo:"Blipo",zubbo:"Zubbo",ovvie:"Ovvie"},Wt={hushel:"lamp",blipo:"speaker",zubbo:"sauce",ovvie:"serum"},Ci=fe.stills,Ri=fe.films,Ui={hushel:[["hushel-cat","Reel"],["hushel-post","Post"],["hushel-ad","Ad"],["hushel-ugc","UGC"]],blipo:[["blipo-story","Ad"],["blipo-loud","Thumbnail"],["blipo-ugc","UGC"],["blipo-powder","Product film"]],zubbo:[["zubbo-pour","Reel"],["zubbo-carousel","Carousel"],["zubbo-fries","Post"],["zubbo-thumb","Thumbnail"]],ovvie:[["ovvie-drop","Reel"],["ovvie-carousel","Carousel"],["ovvie-ugc","UGC"],["ovvie-ad","Ad"]]},me={"9:16":[1,1.78],"4:5":[1.22,1.525],"1:1":[1.3,1.3],"16:9":[1.56,.8775]},Gt=(t,e)=>(t%e+e)%e,pe=t=>Gt(Math.sin(t*127.1+11.7)*43758.5453,1),Ft=t=>Li[Gt(Math.floor(t/4),4)],de=new Map;function xt(t){let e=Gt(t,16),i=de.get(e);if(i)return i;let a=Ft(e),[r,o]=Ui[a][e%4],{r:l,uv:h}=Ci[r],n=e%2===0,m=Array.from({length:6},(x,s)=>n?.56+.4*pe(e*7+s):.1+.42*pe(e*5+s));m[0]=n?.9:.22;let u={id:r,brand:a,format:o,w:me[l][0],h:me[l][1],still:h,film:Ri[r]??null,good:n,bars:m};return de.set(e,u),u}function xe(t){let e=Math.floor(t),i=t-e,a=Math.min(1,i/.6);return e+a*a*a*(a*(a*6-15)+10)}var Ei=t=>{let e=t-Math.floor(t);return e<.6?-1:(e-.6)/.4},jt=(t,e)=>q+(e-t)*rt,Lt=[.98,1,1.04],gt=[1.08,.95,.83],tt=[.98,.7,.62],Ni=[{at:0,pos:[-7.4,-1.7,1.75],look:[4,-.35,3.5],fov:50,tall:{pos:[-7.7,-.6,1.8],look:[4,-.1,3.5],fov:74},day:1,tint:gt,sun:1.05,exposure:.62,aperture:.096,focus:12},{at:.7,pos:[.4,-4,1.75],look:[11,-.2,1.75],fov:46,tall:{fov:66},day:1,tint:gt,sun:1.05,exposure:.62,aperture:.09,focus:10},{at:1.05,pos:[6,-4.7,1.9],look:[11.3,.7,1.55],fov:42,tall:{pos:[6.2,-5.4,2],look:[10.6,.6,2.1],fov:62},day:1,tint:gt,sun:1.05,exposure:.62,aperture:.18,focus:6.5,shift:.24},{at:1.75,pos:[9.2,-4.4,1.8],look:[12.2,.6,1.65],fov:42,tall:{pos:[9,-5.6,2],look:[11.2,.6,2.2],fov:60},day:1,tint:Lt,sun:1,exposure:.62,aperture:.18,focus:5.4,shift:.24},{at:2.05,pos:[19.2,-5.9,2.05],look:[22.9,0,2.3],fov:44,tall:{pos:[20.6,-7.2,2.1],look:[22.2,0,2.9],fov:62},day:.95,tint:Lt,sun:1,exposure:.64,aperture:.126,focus:6,shift:.2},{at:2.45,pos:[21.2,-4.6,2.1],look:[22,0,2.05],fov:42,tall:{pos:[22,-6.2,2.1],look:[21.8,0,2.7],fov:60},day:.9,tint:Lt,sun:.95,exposure:.66,aperture:.144,focus:4.6,shift:.26},{at:2.85,pos:[33.4,-4.9,1.7],look:[28.6,.2,1.95],fov:44,tall:{pos:[32,-6,1.9],look:[28.8,0,2.5],fov:62},day:.85,tint:Lt,sun:.95,exposure:.66,aperture:.18,focus:6.2,shift:.26},{at:3.08,pos:[40.6,-6.6,2],look:[45,.6,2.2],fov:44,tall:{pos:[40.4,-5.8,1.8],look:[45.4,.9,3.1],fov:66},day:.7,tint:gt,sun:.9,exposure:.7,aperture:.135,focus:6.6,shift:.2},{at:3.4,pos:[46.6,-6.3,2.5],look:[46.9,1.6,2.75],fov:46,tall:{pos:[47.7,-6.2,2],look:[47.4,1,3],fov:66},day:.6,tint:gt,sun:.85,exposure:.74,aperture:.064,focus:5.6,shift:.2},{at:4.05,pos:[50,-6.1,2.6],look:[54.4,-.4,1.5],fov:44,tall:{pos:[51.2,-6.4,2.9],look:[54.2,-.6,1.9],fov:64},day:.4,tint:tt,sun:.7,exposure:.82,aperture:.126,focus:6.6,shift:.22},{at:4.5,pos:[58.4,-5.9,2],look:[61.6,0,2],fov:46,tall:{pos:[61.5,-6.3,2.1],look:[61.9,0,2.6],fov:70},day:.25,tint:tt,sun:.5,exposure:.88,aperture:.108,focus:6.4,shift:.22},{at:4.85,pos:[70.6,-4.6,1.75],look:[66,.1,1.9],fov:44,tall:{pos:[70,-6,1.9],look:[66.4,0,2.5],fov:62},day:.12,tint:tt,sun:.3,exposure:.92,aperture:.18,focus:6,shift:.2},{at:5.15,pos:[66.6,-3.9,2],look:[84,.7,3.9],fov:46,tall:{pos:[68,-2.6,2],look:[84,.6,4.4],fov:70},day:0,tint:tt,sun:0,exposure:.95,aperture:.063,focus:16,shift:.16},{at:5.8,pos:[71.8,-2.6,2.3],look:[84,.9,4.2],fov:50,tall:{pos:[72.6,-1,2.2],look:[84,.6,4.6],fov:72},day:0,tint:tt,sun:0,exposure:.95,aperture:.063,focus:12,shift:.16},{at:6.1,pos:[73.45,-4,2.02],look:[77,-2.75,1.1],fov:54,tall:{pos:[71.6,-4.5,1.8],look:[76.4,-3.15,0],fov:62},day:0,tint:tt,sun:0,exposure:.95,aperture:.072,focus:2.1,shift:.3},{at:6.7,pos:[73.45,-4,2.02],look:[77,-2.75,1.1],fov:54,tall:{pos:[71.6,-4.5,1.8],look:[76.4,-3.15,0],fov:62},day:0,tint:tt,sun:0,exposure:.95,aperture:.072,focus:2.1,shift:.3},{at:7.02,pos:[71.5,-2.5,2.35],look:[77,-1.35,2.75],fov:46,tall:{pos:[70.6,-1.2,2.3],look:[77.4,-.5,3.4],fov:60},day:0,tint:tt,sun:0,exposure:.95,aperture:.07,focus:5.6,shift:.36},{at:8,pos:[71.8,-2.3,2.45],look:[77,-1.3,2.8],fov:46,tall:{pos:[70.9,-1.1,2.4],look:[77.4,-.5,3.4],fov:60},day:0,tint:tt,sun:0,exposure:.95,aperture:.07,focus:5.3,shift:.36}],ge=(t,e,i,a,r,o,l,h)=>{let n=(p,f,w,S)=>p*f<=0?0:3*(w+S)/((2*S+w)/p+(S+2*w)/f),m=r>0?(e-t)/r:0,u=(i-e)/o,x=l>0?(a-i)/l:0,s=n(m,u,r,o),d=n(u,x,o,l),g=h*h,v=g*h;return(2*v-3*g+1)*e+(v-2*g+h)*o*s+(-2*v+3*g)*i+(v-g)*o*d},ct=Ni.map(t=>{let e=(i,a,r)=>[...i,...a,r,t.day,...t.tint,t.sun,t.exposure,t.aperture,t.focus,t.shift??0];return{at:t.at,wide:e(t.pos,t.look,t.fov),tall:e(t.tall?.pos??t.pos,t.tall?.look??t.look,t.tall?.fov??t.fov)}});function _i(t,e,i){let a=0;for(;a<ct.length-2&&ct[a+1].at<=t;)a++;let r=ct[a],o=ct[a+1],l=ct[a-1]??r,h=ct[a+2]??o,n=o.at-r.at,m=Math.min(1,Math.max(0,(t-r.at)/n));for(let u=0;u<r.wide.length;u++){let x=ge(l.wide[u],r.wide[u],o.wide[u],h.wide[u],r.at-l.at,n,h.at-o.at,m),s=e?ge(l.tall[u],r.tall[u],o.tall[u],h.tall[u],r.at-l.at,n,h.at-o.at,m):x;i[u]=x+(s-x)*e}return i}var Ht="123456789+0<",Oi="22233344455566677778889999",wt=128,$t=24,we=(t,e=0,i=1)=>Math.min(i,Math.max(e,t)),Yt=(t,e,i)=>{let a=we((i-t)/(e-t));return a*a*(3-2*a)},Ii=class{constructor(t,e){this.kit=t,this.tell=e,this.g=new X,this.all=[],this.bells=[],this.keys=[],this.shown="",this.value="",this.call="idle",this.since=0,this.t=0,this.height=1,this.vel=0,this.swing=0,this.swingV=0,this.lift=0,this.hot=-1,this.rung=-1,this.glow=0,this.here=!1;let{geo:i}=t,a=this.g;a.rotation.order="YXZ",t.scene.add(a);let r=(l,h=0,n=0,m=0)=>{let u=t.part(i[l],a);return u.mesh.position.set(h,n,m),this.all.push(u),u};r("phone"),this.set=r("phone_set",0,1.33,-.3);for(let l of[-1,1])this.bells.push(r("phone_bell",l*.26,1.24,-.32));Ht.split("").forEach((l,h)=>{let n=0-Math.floor(h/3)*.32,m=r(`key_${l==="+"?"plus":l==="<"?"back":l}`,(h%3-1)*.54,n,.02),u=new Ut(l==="<"?"#ffb21a":"#f6efdf");m.u("uPaint").value.set(u.r,u.g,u.b),this.keys.push({part:m,ch:l,y:n,down:0,hover:0})});let o=document.createElement("canvas");o.width=wt,o.height=$t,this.ctx=o.getContext("2d",{willReadFrequently:!0}),this.text=new Jt(o),this.text.minFilter=this.text.magFilter=Pt,this.text.generateMipmaps=!1,this.face=t.screen({PHONE:1},{uSize:{value:new I(1.52,.37)},uCorner:{value:.05},uPower:{value:1.7},tText:{value:this.text},uInk:{value:new A(.8,1,.03)}},a),this.face.mesh.position.set(0,.46,.058),this.all.push(this.face),this.write("CALL ME");for(let l of this.all)l.show(!1)}write(t){if(t===this.shown)return;this.shown=t;let e=this.ctx;e.fillStyle="#000",e.fillRect(0,0,wt,$t),e.fillStyle="#fff",e.textBaseline="middle",e.textAlign="center";let i=21;for(;i>13&&(e.font=`800 ${i}px ${this.kit.font}`,!(e.measureText(t).width<wt-8));i--);let a=e.measureText(t).width-(wt-8);e.fillText(t,wt/2-Math.max(0,a/2),$t/2+1),this.text.needsUpdate=!0,this.face.u("uLit").value=1}type(t){if(t===this.value)return;let e=t.length>this.value.length,i=e?t[t.length-1].toLowerCase():"<",a=/[a-z]/.test(i)?Oi[i.charCodeAt(0)-97]:i;this.press(a),this.value=t}press(t){let e=Ht.indexOf(t);e<0||(this.keys[e].down=1,this.tell("key",e))}state(t){t!==this.call&&(this.call=t,this.since=this.t,this.rung=-1,t==="up"&&this.tell("pickup",1))}pick(t){if(!this.here||this.height>.2)return null;let e=new V().copy(this.g.matrixWorld).invert(),i=t.clone().applyMatrix4(e),a=.12,r=(a-i.origin.z)/i.direction.z;if(r<=0)return null;let o=i.origin.x+i.direction.x*r,l=i.origin.y+i.direction.y*r;return this.keys.find(h=>Math.abs(o-h.part.mesh.position.x)<.26&&Math.abs(l-h.y)<.155)?.ch??null}hover(t){this.hot=t?Ht.indexOf(t):-1}step(t){let{t:e,dt:i,s:a,still:r}=t,o=1-Yt(6.86,7.02,a),l=e-this.since;if(this.t=e,r)this.height=o,this.vel=0;else{let f=Math.min(i,.033);this.vel+=((o-this.height)*34-this.vel*8.2)*f,this.height+=this.vel*f,this.swingV+=(-this.swing*5.5-this.swingV*.9+this.vel*.35)*f,this.swing+=this.swingV*f}let h=this.height<.985;if(h!==this.here){this.here=h;for(let f of this.all)f.show(h)}if(!h)return void(this.glow=0);let n=this.call==="ring",m=this.call==="up",u=l%1.5,x=n&&!r&&u<1&&!(u>.42&&u<.56)?1:0,s=Math.floor(l/1.5)*2+(u>.5?1:0);x&&s!==this.rung&&(this.rung=s,this.tell("ring",1));let d=x*Math.sin(e*95);this.g.position.set(77+t.tall*.4,2.72+t.tall*1.55+this.height*8,1.15-t.tall*.75),this.g.rotation.set(-.06+this.swing*.5+d*.012,-1.36+t.ptr.x*.07+t.tall*.02,Math.sin(e*.8)*.012+this.swing+d*.02),this.g.scale.setScalar(.98),this.lift+=((m?1:0)-this.lift)*(r?1:1-Math.exp(-6*i));let g=x*Math.abs(Math.sin(e*47))*.1,v=this.lift*(.5+Math.sin(e*2.2)*.04);this.set.mesh.position.set(this.lift*.05,1.33+g+v,-.3+this.lift*.3),this.set.mesh.rotation.set(0,0,d*.05-this.lift*(.32+Math.sin(e*5.5)*.05*Math.exp(-Math.max(0,l-2)*.4))),this.bells.forEach((f,w)=>f.mesh.rotation.z=x*Math.sin(e*80+w*2)*.16),this.keys.forEach((f,w)=>{f.down=Math.max(0,f.down-i*4.2),f.hover+=((this.hot===w?1:0)-f.hover)*Math.min(1,i*14);let S=Yt(0,.6,f.down),F=n?Yt(.75,1,Math.cos(w%3*1.1+Math.floor(w/3)*1.4-e*9)):m?.5+.5*Math.sin(e*6+w*1.7):0;f.part.mesh.position.z=.02-S*.075+f.hover*.02,f.part.u("uGlow").value=-.1+f.down*3.2+f.hover*.7+F*1.5}),this.face.u("uLit").value=0;let p=Math.floor(e*2)%2?"_":" ";n?this.write(["RINGING","RINGING.","RINGING..","RINGING..."][Math.floor(l*4)%4]):m?this.write(l%4<2?"GOT YOU!":"TALK SOON"):this.call==="tap"?this.write("ONE TAP LEFT"):this.value?this.write(this.value.toUpperCase()+(r?"":p)):this.write(r||e%5<2.5?"HELLO!":"YOUR NUMBER?"),this.glow=(1-we(this.height))*(1+x*.9+this.lift*.4)}get at(){return this.g.position}dispose(){this.text.dispose()}},Kt=[{name:"low",maxOut:1e6,scale:.67,sun:1024,shadowTaps:3,mirror:0,air:6,ao:1,ssr:0,gi:0,dof:!1,blur:!1,dust:0},{name:"medium",maxOut:16e5,scale:.7,sun:1536,shadowTaps:4,mirror:.33,air:9,ao:2,ssr:9,gi:6,dof:!0,blur:!1,dust:300},{name:"high",maxOut:26e5,scale:.75,sun:2048,shadowTaps:6,mirror:.5,air:14,ao:2,ssr:12,gi:8,dof:!0,blur:!0,dust:700},{name:"ultra",maxOut:42e5,scale:.9,sun:3072,shadowTaps:9,mirror:.6,air:22,ao:3,ssr:16,gi:12,dof:!0,blur:!0,dust:1100}],Vi={softSun:!0,reflections:!0,bounce:!0,contact:!0,shade:!0,air:!0,lens:!0,motionBlur:!0,bloom:!0,streaks:!0,aberration:!0,sharpen:!0,eye:!0,vignette:!0,grain:!0,shake:!0},qi=Ne;function $(t,e,i={}){return new le(Math.max(1,t|0),Math.max(1,e|0),{type:qi,depthBuffer:!1,magFilter:it,minFilter:it,generateMipmaps:!1,...i})}function ye(t,e){let i=new le(t,e,{depthBuffer:!0,format:He}),a=new te(t,e,re);return a.compareFunction=_e,a.minFilter=a.magFilter=it,i.depthTexture=a,i}var Bi=Array.from({length:16},(t,e)=>{let i=a=>{let r=1,o=0;for(let l=e+1;l>0;l=Math.floor(l/a))o+=(r/=a)*(l%a);return o-.5};return[i(2),i(3)]}),Wi=class{constructor(t,e){this.gl=t,this.tier=2,this.scaleMul=1,this.frame=0,this.outW=1,this.outH=1,this.inW=1,this.inH=1,this.cur=0,this.reset=1,this.mirror=null,this.dof=null,this.lens=null,this.bloom=[],this.streaks=[],this.flat=new kt,this.dummy=new Re,this.fx={...Vi},this.view=0,this.meter=[0,1].map(()=>$(1,1,{minFilter:Pt,magFilter:Pt})),this.m4=new V,this.flip=new V().makeScale(1,-1,1),this.prevVP=new V,this.jit=new I,this.mats=null,this.cost=new Map,this.timing=!1,this.query=null,this.asked=[],this.shared=e;let i=new pt;i.setAttribute("position",new W(new Float32Array(9),3)),this.tri=new at(i,new st),this.tri.frustumCulled=!1,this.flat.add(this.tri),this.flat.matrixWorldAutoUpdate=!1}get q(){return Kt[this.tier]}pass(t,e,i={},a={}){return new st({glslVersion:ut,vertexShader:ei,fragmentShader:t,uniforms:e,defines:i,depthTest:!1,depthWrite:!1,toneMapped:!1,...a})}materialArray(t,e){let i=t[0].image.height,a=this.gl,r=this.mats=new Je(i,i,t.length,{depthBuffer:!1,minFilter:it,magFilter:it});r.texture.wrapS=r.texture.wrapT=se,r.texture.anisotropy=this.tier>1?8:4,r.texture.generateMipmaps=!0,r.texture.minFilter=Et;let o=this.pass(ri,{tMap:{value:null},uDeep:{value:1},uPx:{value:new I(1/i,1/i)}});return t.forEach((l,h)=>{o.uniforms.tMap.value=l,o.uniforms.uDeep.value=e[h]*6,this.tri.material=o,a.setRenderTarget(r,h),a.render(this.flat,this.dummy),l.dispose()}),a.setRenderTarget(null),o.dispose(),r.texture}resize(t,e,i){let a=this.q,r=t*e*i*i,o=Math.min(1,Math.sqrt(a.maxOut/r))*i,l=Math.max(2,Math.round(t*o)),h=Math.max(2,Math.round(e*o)),n=a.scale*this.scaleMul,m=Math.round(l*n),u=Math.round(h*n);if(l===this.outW&&h===this.outH&&m===this.inW&&u===this.inH&&this.scene)return;this.dispose(!1),this.outW=l,this.outH=h,this.inW=m,this.inH=u,this.gl.setPixelRatio(1),this.gl.setSize(l,h,!1);let x=new te(m,u,re);this.scene=$(m,u,{count:2,depthBuffer:!0,depthTexture:x}),this.scene.textures[1].minFilter=this.scene.textures[1].magFilter=Pt,a.mirror&&(this.mirror=$(m*a.mirror,u*a.mirror,{depthBuffer:!0,generateMipmaps:!0,minFilter:Et}));let s=m>>1,d=u>>1;[this.air,this.air2,this.air3]=[0,1,2].map(()=>$(s,d,{count:2})),this.comb=$(m,u),this.hist=[$(l,h),$(l,h)],a.dof&&(this.dof=$(l>>1,h>>1)),(a.dof||a.blur)&&(this.lens=$(l,h));for(let w=0,S=l>>1,F=h>>1;w<6&&F>6;w++,S>>=1,F>>=1)this.bloom.push($(S,F));(!this.sun||this.sun.width!==a.sun)&&(this.sun?.dispose(),this.sun=ye(a.sun,a.sun));let g=this.shared;g.tSun.value=this.sun.depthTexture,g.tMirror.value=this.mirror?.texture??null,g.uRes.value.set(m,u),g.uPrevRes.value.set(m,u),g.tPrev.value=this.comb.texture,g.tBounce.value=this.air.textures[1];let v=this.bloom[Math.min(1,this.bloom.length-1)];this.streaks=[0,1].map(()=>$(v.width,v.height));let p=(w=0,S=0)=>({value:new I(w,S)}),f={value:x};this.passes={air:this.pass(fi,{...g,tDepth:f,uInvVP:{value:new V},uProj:{value:1},uSteam:{value:1},uAmb:{value:new A},uRes:p(s,d),tCol:{value:this.scene.textures[0]},tVel:{value:this.scene.textures[1]},tWas:{value:this.air.textures[1]},uGi:{value:1},uBegin:{value:1}},{AO_DIRS:a.ao,AIR_STEPS:a.air,GI_TAPS:a.gi}),airBlur:this.pass(mi,{tMap:{value:null},tGi:{value:null},tDepth:f,uDir:p(),uNF:g.uNF}),combine:this.pass(pi,{tCol:{value:this.scene.textures[0]},tAir:{value:this.air.textures[0]},uOn:p(1,1),tDepth:f,uNF:g.uNF,uHaze:{value:new A}}),taa:this.pass(di,{tNow:{value:this.comb.texture},tWas:{value:null},tVel:{value:this.scene.textures[1]},tDepth:f,uIn:p(m,u),uOut:p(l,h),uJit:{value:this.jit},uReset:{value:1}}),dof:this.pass(xi,{tMap:{value:null},tZ:{value:this.comb.texture},uFocus:{value:8},uAperture:{value:.5},uFrame:g.uFrame,uRes:p(l>>1,h>>1)}),lens:this.pass(gi,{tMap:{value:null},tDof:{value:this.dof?.texture??null},tVel:{value:this.scene.textures[1]},uBlur:{value:0},uDofOn:{value:0},uFrame:g.uFrame,uRes:p(l,h)}),down:this.pass(wi,{tMap:{value:null},uPx:p(),uFirst:{value:0}}),up:this.pass(yi,{tMap:{value:null},uPx:p(),uGain:{value:.62}},{},{transparent:!0,blending:qe}),streak:this.pass(bi,{tMap:{value:null},uPx:p(),uStep:{value:1},uFirst:{value:0}}),meter:this.pass(Mi,{tMap:{value:null},tWas:{value:null},uK:{value:1}}),view:this.pass(Si,{tMap:{value:null},uMode:{value:0}}),film:this.pass(Pi,{tMeter:{value:null},uFxB:{value:new B},uFxC:{value:new B},tStreak:{value:this.streaks[0].texture},tGrunge:g.tGrunge,uGlowUp:{value:.12},tMap:{value:null},tBloom:{value:this.bloom[0].texture},uExposure:{value:1},uTime:g.uTime,uSharp:{value:n<.95?.9:.5},uFadeIn:{value:1},uDim:{value:1},uRes:p(l,h),uWarm:{value:new A(1,1,1)}})},this.reset=1}materials(){return Object.values(this.passes)}blit(t,e){this.tri.material=t,this.gl.setRenderTarget(e),this.gl.render(this.flat,this.dummy)}depthOnly(t,e,i){let a=this.shared.uSunMat.value;this.shared.uSunMat.value=i,this.gl.setRenderTarget(e),this.gl.clear(!0,!0,!1),this.gl.render(t,this.dummy),this.shared.uSunMat.value=a}render(t,e,i,a,r,o=1/60){let{gl:l,shared:h,passes:n,q:m}=this,u=(k,T)=>k.uniforms[T];this.frame++,h.uFrame.value=this.frame%64;let x=this.m4.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),s=this.reset,d=this.fx,g=k=>k?1:0;s&&this.prevVP.copy(x),h.uFxA.value.set(g(d.softSun),g(d.reflections&&!!m.ssr),g(d.bounce&&!!m.gi),g(d.contact&&!!m.ssr));let v=h.uEye.value;h.uNF.value.set(e.near,e.far);let p=h.uVP.value,f=h.uJitterVP.value;if(h.uPrevVP.value.copy(this.prevVP),this.time("floor mirror"),this.mirror){p.copy(x).multiply(this.flip),h.uFlat.value=1,f.copy(p),v.setFromMatrixPosition(e.matrixWorld),v.y*=-1;for(let k of a)k.visible=!1;l.setRenderTarget(this.mirror),l.clear(!0,!0,!1),l.render(t,e);for(let k of a)k.visible=!0}let w=Bi[this.frame%16];this.jit.set(w[0],w[1]),p.copy(x),f.makeTranslation(2*w[0]/this.inW,2*w[1]/this.inH,0).multiply(x),v.setFromMatrixPosition(e.matrixWorld),h.uFlat.value=s,this.time("scene"),l.setRenderTarget(this.scene),l.clear(!0,!0,!1),l.render(t,e),this.time("air and shade"),u(n.air,"uInvVP").value.copy(f).invert(),u(n.air,"uProj").value=e.projectionMatrix.elements[5]*.5,u(n.air,"uSteam").value=i.steam,u(n.air,"uAmb").value.copy(i.amb),u(n.air,"uGi").value=g(d.bounce),u(n.air,"uBegin").value=s,this.blit(n.air,this.air2);for(let k=0;k<2;k++){let T=k?this.air3:this.air2,z=k?this.air:this.air3,_=1-k,D=k;u(n.airBlur,"tMap").value=T.textures[0],u(n.airBlur,"tGi").value=T.textures[1],u(n.airBlur,"uDir").value.set(_/this.air.width,D/this.air.height),this.blit(n.airBlur,z)}u(n.combine,"uHaze").value.copy(i.haze),u(n.combine,"uOn").value.set(g(d.shade),g(d.air)),this.blit(n.combine,this.comb),this.time("anti-aliasing");let S=this.hist[this.cur],F=this.hist[this.cur^=1];u(n.taa,"tWas").value=S.texture,u(n.taa,"uReset").value=this.reset,this.blit(n.taa,F),this.reset=0;let E=F.texture;this.time("lens");let U=this.dof&&d.lens&&i.aperture>.02,y=m.blur&&d.motionBlur?i.blur:0;this.lens&&(U||y>.02)&&(U&&(u(n.dof,"tMap").value=E,u(n.dof,"uFocus").value=i.focus,u(n.dof,"uAperture").value=i.aperture,this.blit(n.dof,this.dof)),u(n.lens,"tMap").value=E,u(n.lens,"uDofOn").value=U?1:0,u(n.lens,"uBlur").value=y,this.blit(n.lens,this.lens),E=this.lens.texture),this.time("bloom");let c=E,M=this.outW,P=this.outH;this.bloom.forEach((k,T)=>{u(n.down,"tMap").value=c,u(n.down,"uPx").value.set(1/M,1/P),u(n.down,"uFirst").value=T?0:1,this.blit(n.down,k),c=k.texture,M=k.width,P=k.height});let[b,R]=this.frame%2?this.meter:[this.meter[1],this.meter[0]];u(n.meter,"tMap").value=c,u(n.meter,"tWas").value=b.texture,u(n.meter,"uK").value=s?1:1-Math.exp(-o*1.6),this.blit(n.meter,R),[2,7,24].forEach((k,T)=>{let z=T?this.streaks[(T+1)%2]:this.bloom[Math.min(1,this.bloom.length-1)],_=this.streaks[T%2];u(n.streak,"tMap").value=z.texture,u(n.streak,"uStep").value=k/4,u(n.streak,"uFirst").value=T?0:1,u(n.streak,"uPx").value.set(1/_.width,1/_.height),this.blit(n.streak,_)});let L=l.autoClear;l.autoClear=!1;for(let k=this.bloom.length-1;k>0;k--){let T=this.bloom[k];u(n.up,"tMap").value=T.texture,u(n.up,"uPx").value.set(1/T.width,1/T.height),this.blit(n.up,this.bloom[k-1])}if(l.autoClear=L,this.time("film"),this.view){u(n.view,"tMap").value=[null,this.scene.textures[0],this.air.textures[0],this.comb.texture,this.scene.textures[1],this.air.textures[0],this.air.textures[1],this.bloom[0].texture][this.view],u(n.view,"uMode").value=[0,1,2,3,4,1,1,1][this.view],this.blit(n.view,null),this.time(null),this.prevVP.copy(x);return}u(n.film,"tMeter").value=R.texture,u(n.film,"uFxB").value.set(g(d.aberration),g(d.sharpen),g(d.bloom),g(d.streaks)),u(n.film,"uFxC").value.set(g(d.eye),g(d.vignette),g(d.grain),0),u(n.film,"tMap").value=E,u(n.film,"uExposure").value=i.exposure,u(n.film,"uGlowUp").value=i.glow,u(n.film,"uFadeIn").value=r,u(n.film,"uDim").value=i.dim,u(n.film,"uWarm").value.copy(i.warm),this.blit(n.film,null),this.time(null),this.prevVP.copy(x)}time(t){let e=this.gl.getContext(),i=this.timing||this.query?e.getExtension("EXT_disjoint_timer_query_webgl2"):null;if(i)for(this.query&&e.endQuery(i.TIME_ELAPSED_EXT),this.query=null,t&&this.timing&&this.asked.length<40&&(this.query=e.createQuery(),e.beginQuery(i.TIME_ELAPSED_EXT,this.query),this.asked.push({name:t,q:this.query}));this.asked.length&&this.asked[0].q!==this.query&&e.getQueryParameter(this.asked[0].q,e.QUERY_RESULT_AVAILABLE);){let{name:a,q:r}=this.asked.shift(),o=e.getQueryParameter(r,e.QUERY_RESULT)/1e6;e.getParameter(i.GPU_DISJOINT_EXT)||this.cost.set(a,(this.cost.get(a)??o)*.9+o*.1),e.deleteQuery(r)}}finish(){this.gl.readRenderTargetPixels(this.meter[0],0,0,1,1,new Uint16Array(4))}cut(){this.reset=1}dispose(t=!0){if(this.passes)for(let e of Object.values(this.passes))e.dispose();this.scene?.depthTexture?.dispose();for(let e of[this.scene,this.mirror,this.air,this.air2,this.air3,this.comb,...this.hist??[],this.dof,this.lens,...this.bloom,...this.streaks])e?.dispose();if(this.mirror=this.dof=this.lens=null,this.bloom=[],this.streaks=[],t){this.sun?.dispose();for(let e of this.meter)e.dispose()}}},Y=(t,e,i)=>new A(t,i,-e),et=(t,e=0,i=1)=>Math.min(i,Math.max(e,t)),C=(t,e,i)=>{let a=et((i-t)/(e-t));return a*a*(3-2*a)},N=(t,e,i)=>t+(e-t)*i,Gi=new V().makeScale(1,-1,1),be=new A(-.38,-.8,.46).normalize(),yt=1.3,nt=1.15*yt,ft=1.05*yt,Dt=15,Me=4,Se=.98,Xt=1.7,K=Dt*Me,Pe=.1,ke={lamp:[1,.36],speaker:[.84,.22],sauce:[1,.12],serum:[1,.085]},ze=[["concrete",.5],["lacquer",.3],["brushed",.34],["galvanised",.5],["rubber",.55],["card",.6],["wood",.62],["bare",.6]],mt=t=>(Math.sin(t*127.1)*43758.5453%1+1)%1,ji=(t,e,i)=>{if(e<0)return 0;if(e<.7)return mt(t+Math.floor(e*24)*3.7)>.72-e*.6?1.15:.03;let a=t===4||t===9,r=a?2.6:9,o=Math.floor(i/r+mt(t)),l=(i/r+mt(t)-o)*r;return mt(o*5.3+t)<(a?.8:.45)&&l<(a?.9:.45)?mt(t+Math.floor(i*22)*1.9)>.45?1.1:.05:1+.05*Math.sin(i*47+t*2)},Ae=class{constructor(t,e,i=new B){this.mesh=t,this.stretch=i,this.prev=new V,this.key=-1e9,this.fresh=!0,t.frustumCulled=!1,this.twin=e?new at(t.geometry,e):null,this.twin&&(this.twin.frustumCulled=!1,this.twin.matrixAutoUpdate=this.twin.matrixWorldAutoUpdate=!1,this.twin.matrixWorld=t.matrixWorld)}u(t){return this.mesh.material.uniforms[t]}show(t){t&&!this.mesh.visible&&(this.fresh=!0),this.mesh.visible=t}become(t){return t===this.key?!1:(this.key=t,this.fresh=!0)}before(){this.fresh&&this.prev.copy(this.mesh.matrixWorld),this.fresh=!1}after(){this.prev.copy(this.mesh.matrixWorld)}},Hi=class{constructor(t,e){if(this.canvas=t,this.opt=e,this.scene=new kt,this.sunScene=new kt,this.cam=new Ge(45,1,.12,130),this.movers=[],this.statics=[],this.floor=[],this.slabs=[],this.products=[],this.signs=[],this.wallOn=new Uint8Array(K),this.wallRank=[],this.dust=null,this.sunCam={right:new A,up:new A,dir:be.clone()},this.farDone=!1,this.sunDone=!1,this.textures=[],this.videos=[],this.shot=[],this.party=0,this.beat=0,this.bars=new Float32Array(6),this.boardKey=0,this.flash=0,this.last=0,this.beats=3.2,this.beatSeen=0,this.readTold=-1e9,this.time=0,this.dt=1/60,this.trauma=0,this.born=0,this.s=0,this.sv=0,this.want=0,this.ptr=new I,this.ptrS=new I,this.css={w:1,h:1,dpr:1},this.raf=0,this.slow={n:0,t:0,calm:0},this.dialValue=.34,this.dialS=.34,this.lampRow=-2,this.hoverKey=-1e9,this.ready=!1,this.manual=!1,this.early=!1,this.look={focus:8,aperture:.3,exposure:.7,warm:new A(1,1,1),haze:new A,blur:.5,dim:1,steam:1,glow:.13,amb:new A},this.lost=l=>{l.preventDefault(),this.stop(),this.opt.onLost?.()},this.filmOn=!1,this.wallFilms=0,this.postFilm=!1,this.taken=new Set,this.kept=new Set,this.tmpV=new A,this.tmpG=new Be,this.tmpM=new V,this.landed=new Map,this.frame=l=>{this.raf=requestAnimationFrame(this.frame);let h=Math.min(.05,(l-this.last)/1e3||.016);this.pace(l-this.last),this.last=l,this.step(h)},this.fps=0,this.calm=0,this.tried=!1,this.counted={calls:0,triangles:0},this.nearSun=new V,this.tmpVP=new V,this.fr=new ee,this.fr2=new ee,this.events=e.onEvent,this.gl=new Ze({canvas:t,antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),this.gl.autoClear=!1,this.gl.outputColorSpace=Oe,this.gl.toneMapping=Ve,this.gl.info.autoReset=!1,!this.gl.extensions.has("EXT_color_buffer_float")&&!this.gl.extensions.has("EXT_color_buffer_half_float"))throw new Error("no float targets");this.gl.extensions.has("OES_texture_float_linear"),t.addEventListener("webglcontextlost",this.lost);let i=(l=0,h=0,n=0)=>({value:new A(l,h,n)});this.shared={uTime:{value:0},uDay:{value:1},uLamp:{value:1},uLampFront:{value:-20},uBelt:{value:0},uFlash:{value:0},uBall:{value:new B(80.6,6,-.9,0)},uFrame:{value:0},uSun:{value:1},uSunDir:{value:be.clone().negate()},uSunCol:i(16,13.8,10.6),uSkyTint:i(1,1,1),uEye:i(),uFwd:i(),uSunMat:{value:new V},uSunFar:{value:new V},uRange:{value:new I(Q.env.day,Q.env.night)},uProbeAt:{value:Q.probes.map(l=>new A(...l))},uPointPos:{value:Array.from({length:7},()=>new B(0,-50,0,1))},uPointCol:{value:Array.from({length:7},()=>new A)},tSun:{value:null},tSunFar:{value:null},tEnvDay:{value:null},tEnvNight:{value:null},tMat:{value:null},tDecal:{value:null},tGrunge:{value:null},tMirror:{value:null},tPrev:{value:null},tBounce:{value:null},uPrevRes:{value:new I(1,1)},uFlat:{value:1},uFxA:{value:new B(1,0,0,0)},uSunStep:{value:.03},uRes:{value:new I},uNF:{value:new I},uVP:{value:new V},uPrevVP:{value:new V},uJitterVP:{value:new V},tFilm:{value:null},tPic:{value:null}},this.pipe=new Wi(this.gl,this.shared),this.pipe.tier=e.tier,this.scene.matrixWorldAutoUpdate=!1,this.sunScene.matrixWorldAutoUpdate=!1;let{right:a,up:r,dir:o}=this.sunCam;a.set(1,0,0).addScaledVector(o,-o.x).normalize(),r.crossVectors(a,o).negate().normalize()}lit(t,e={},i=!1){return new st({glslVersion:ut,vertexShader:ii,fragmentShader:si,side:bt,toneMapped:!1,defines:{DECAL:0,STATIC:t?1:0,MIRROR:i&&this.pipe.q.mirror?1:0,SHADOW_TAPS:this.pipe.q.shadowTaps,SSR_STEPS:this.pipe.q.ssr,SSR_GROW:this.pipe.q.ssr?`${this.pipe.q.ssr>12?1.3:this.pipe.q.ssr>9?1.42:1.62}`:"1.0"},uniforms:{...this.shared,tDay:{value:null},tNight:{value:null},uLightRange:{value:new I(1,1)},uPrevModel:{value:new V},uStretch:{value:new B},uGlow:{value:1},uTurn:{value:new Ie},uPaint:{value:new A(1,1,1)},...e}})}depthMat(t){return new st({glslVersion:ut,vertexShader:ai,fragmentShader:oi,side:bt,uniforms:{uSunMat:this.shared.uSunMat,uStretch:{value:t}},colorWrite:!1})}mover(t,e=this.scene,i=!0){let a=this.lit(!1),r=new B,o=new Ae(new at(t,a),i?this.depthMat(r):null,r);return a.uniforms.uStretch.value=r,a.uniforms.uPrevModel.value=o.prev,e.add(o.mesh),o.twin&&this.sunScene.add(o.twin),this.movers.push(o),o}screen(t,e,i,a=this.scene){let r=new st({glslVersion:ut,vertexShader:li,fragmentShader:ni,side:bt,toneMapped:!1,defines:{SHADOW_TAPS:1,...e},uniforms:{...this.shared,uPrevModel:{value:new V},uSize:{value:new I(1,1)},uPic:{value:new B(0,0,1,1)},uFilm:{value:new B(0,0,1,1)},uUseFilm:{value:0},uPower:{value:1},uCorner:{value:.05},uLit:{value:0},uScan:{value:0},uFade:{value:0},uHover:{value:0},uBars:{value:this.bars},uVerdict:{value:new I},tText:{value:null},uGaze:{value:new B},uInk:{value:new A(1,1,1)},...i}}),o=new Ae(new at(t,r),null);return r.uniforms.uPrevModel.value=o.prev,a.add(o.mesh),this.movers.push(o),o}async load(t){let{signal:e,small:i}=this.opt,a=0,r=14,o=y=>y.then(c=>(t(++a/r),c)),l=y=>o(ot(`${y}.webp`,e,{half:i})),[h,n,m,u,x,s,d,g,v,p,f,w,S]=await Promise.all([o(Fi(e)),l("floor-day"),l("floor-night"),l("near-day"),l("near-night"),l("shell-day"),l("shell-night"),o(ot("probe-day.webp",e,{mips:!1})),o(ot("probe-night.webp",e,{mips:!1})),o(ot("decals.webp",e,{flip:!0,half:i,alpha:!0})),o(ot("grunge.webp",e,{repeat:!0,srgb:!1,half:i})),o(ot("posts.webp",e,{flip:!0,srgb:!1})),o(Promise.all(ze.map(([y])=>ot(`mat-${y}${i?"-s":""}.webp`,e,{srgb:!1,mips:!1}))))]);if(e.aborted)return;w.anisotropy=4,this.textures.push(n,m,u,x,s,d,g,v,p,f,w),p.anisotropy=4,this.shared.tEnvDay.value=g,this.shared.tEnvNight.value=v,this.shared.tDecal.value=p,this.shared.tMat.value=this.pipe.materialArray(S,ze.map(y=>y[1])),this.shared.tGrunge.value=f,this.shared.tPic.value=w,this.shared.tFilm.value=w;let F=Object.fromEntries(Object.entries({floor:[n,m],near:[u,x],shell:[s,d]}).map(([y,[c,M]])=>{let P=this.lit(!0,{tDay:{value:c},tNight:{value:M},uLightRange:{value:new I(Q.light[`${y}-day`],Q.light[`${y}-night`])}},y==="floor");return[y,P]})),E=this.depthMat(new B);for(let y of h.chunks){let c=new at(y.geo,F[y.map]);c.frustumCulled=!1,c.matrixAutoUpdate=!1,c.renderOrder={near:1,shell:2,floor:3}[y.map];let M=new at(y.geo,E);M.frustumCulled=!1,M.matrixAutoUpdate=!1,this.scene.add(c),this.sunScene.add(M),y.map==="floor"&&this.floor.push(c),this.statics.push({mesh:c,twin:M,box:y.geo.boundingBox,map:y.map})}let U=getComputedStyle(this.canvas).getPropertyValue("--board-font").trim();U&&await Promise.all([600,800].map(y=>document.fonts.load(`${y} 40px ${U}`))).catch(()=>{}),!e.aborted&&(this.build(h.movers),this.resize(this.css.w,this.css.h,this.css.dpr),this.far=ye(i?2048:4096,i?1024:2048),this.shared.tSunFar.value=this.far.depthTexture,this.shared.uSunFar.value=this.sunBox(Q.probes[0][0]-14,88,this.far.width,this.far.height),this.scene.updateMatrixWorld(!0),await Promise.all([this.gl.compileAsync(this.scene,this.cam),this.gl.compileAsync(this.sunScene,this.cam),this.compilePasses()]),t(1),this.ready=!0)}async compilePasses(){let t=new kt,e=new pt;e.setAttribute("position",new W(new Float32Array(9),3));for(let i of this.pipe.materials())t.add(new at(e,i));await this.gl.compileAsync(t,this.cam)}build(t){let e=new pt;e.setAttribute("position",new W(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),e.setAttribute("aUv",new W(new Float32Array([0,0,1,0,1,1,0,1]),2)),e.setIndex([0,1,2,0,2,3]);for(let v=0;v<34;v++)this.slabs.push({body:this.mover(t.slab),face:this.screen(e,{},{}),foot:this.mover(t.foot,this.scene,!1),post:null,key:-1e9,hover:0,x:0});for(let v of["lamp","speaker","sauce","serum"])for(let p=0;p<2;p++){let f=this.mover(t[v]);f.mesh.visible=!1,this.products.push({m:f,kind:v,inHand:!1})}let i=new X,a=new X,r=new X,o=new X;i.position.copy(Y(10.6,2.35,.3)),i.scale.setScalar(yt),a.position.y=.72,r.position.x=1.15,o.position.x=1.05,this.scene.add(i),i.add(a),a.add(r),r.add(o),this.mover(t.r_base,i),this.mover(t.r_upper,a),this.mover(t.r_fore,r),this.mover(t.r_hand,o);let l=this.mover(t.r_finger,o).mesh,h=this.mover(t.r_finger,o).mesh;if(h.rotation.y=Math.PI,this.robot={base:i,upper:a,fore:r,hand:o,f1:l,f2:h},t.decals){let v=this.mover(t.decals,this.scene,!1),p=v.mesh.material;p.defines.DECAL=1,p.uniforms.uLightRange.value=new I(Q.light["decals-day"],Q.light["decals-night"]),Object.assign(p,{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2,blending:Zt,blendSrc:Ke,blendDst:We,blendSrcAlpha:ti,blendDstAlpha:Nt}),v.mesh.renderOrder=5}this.ram=this.mover(t.ram),this.pusher=this.mover(t.pusher);let n=new X,m=new X;n.position.copy(Y(75.2,-3.55,0)),n.rotation.y=St.degToRad(14),m.position.y=.98,m.rotation.z=St.degToRad(24),n.add(m),this.scene.add(n),this.dial=this.mover(t.dial,m),this.dial.mesh.position.y=.09;for(let[v,p]of[["sign_a",6.42],["sign_b",5.34]]){if(!t[v])continue;let f=this.mover(t[v]),w=f.mesh.material;w.defines.SIGN=1,w.uniforms.uTube={value:new Float32Array(7)},w.uniforms.uGap={value:v==="sign_a"?[-1.679,-.983,-.298,.373,1.008,1.689]:[-1.748,-1.075,-.4,.26,.938,1.591]},f.mesh.position.copy(Y(1.2,0,p)),this.signs.push(f)}this.board=this.screen(e,{BOARD:1},{uSize:{value:new I(4.62,2.5)},uCorner:{value:.03},uPower:{value:1.5},tText:{value:this.boardText()}}),this.board.mesh.rotation.y=St.degToRad(-14),this.board.mesh.position.copy(Y(47.6,3.3,3.55)).add(new A(0,0,.014).applyEuler(this.board.mesh.rotation));let u=new Float32Array(K*4),x=new Float32Array(K*4);for(let v=0;v<K;v++){let p=v%Dt,f=v/Dt|0;u.set([(p-(Dt-1)/2)*(Se+.085),(f-(Me-1)/2)*(Xt+.085),0,1e9],v*4);let w=(v*23+f*5)%36,S=w%7,F=w/7|0;x.set([(S*180+2)/1260,1-((F+1)*320-2)/1920,176/1260,316/1920],v*4),this.wallRank[v]=(Math.sin(v*78.233)*43758.5453%1+1)%1*.55+Math.hypot(p-7,(f-1.5)*2)/8*.45}let s=new ie;s.setAttribute("position",e.getAttribute("position")),s.setAttribute("aUv",e.getAttribute("aUv")),s.setIndex(e.getIndex()),this.wallAt=new Mt(u,4),s.setAttribute("iAt",this.wallAt),s.setAttribute("iCell",new Mt(x,4)),s.instanceCount=K;let d=new Ee(new Uint8Array([6,6,7,255]),1,1);d.needsUpdate=!0,this.textures.push(d),this.wall=this.screen(s,{WALL:1},{uSize:{value:new I(Se,Xt)},uCorner:{value:.045},uPower:{value:2.1},tPic:{value:d},tFilm:{value:d}}),this.wall.mesh.position.set(84.27,4.65,-1),this.wall.mesh.rotation.y=-Math.PI/2,this.crew=new zi({scene:this.scene,shared:this.shared,geo:t,part:(v,p,f=!0)=>this.mover(v,p,f),screen:(v,p,f)=>this.screen(e,v,p,f)}),this.phone=new Ii({scene:this.scene,geo:t,font:getComputedStyle(this.canvas).getPropertyValue("--board-font").trim()||"sans-serif",part:(v,p,f=!0)=>this.mover(v,p,f),screen:(v,p,f)=>this.screen(e,v,p,f)},(v,p)=>{if(this.events?.(v,p),v!=="pickup")return;let f=this.phone.at;for(let w of[-1,1])this.crew.throwAt(1,f.x-.4,f.y+1.2,f.z+w*.9,-1.2,4.6,w*1.4);for(let w of["ziggy","boss"])this.crew.poke(w)});let g=new at(this.crew.bits,new st({glslVersion:ut,vertexShader:vi,fragmentShader:ci,side:bt,defines:{SHADOW_TAPS:1},uniforms:{...this.shared,...this.crew.burstUniforms()}}));if(g.frustumCulled=!1,g.renderOrder=4,this.scene.add(g),this.pipe.q.dust){let v=this.pipe.q.dust,p=new Float32Array(v*3).map(()=>Math.random()),f=new pt;f.setAttribute("position",new W(p,3)),this.dust=new je(f,new st({glslVersion:ut,vertexShader:ui,fragmentShader:hi,transparent:!0,depthWrite:!1,blending:Zt,blendSrc:Nt,blendDst:Nt,uniforms:{...this.shared,uPix:{value:1e3}}})),this.dust.frustumCulled=!1,this.dust.renderOrder=9,this.scene.add(this.dust)}}boardText(){let t=document.createElement("canvas");t.width=1024,t.height=554;let e=t.getContext("2d"),i=getComputedStyle(this.canvas).getPropertyValue("--board-font").trim()||"sans-serif";e.fillStyle="#000",e.fillRect(0,0,1024,554),e.globalCompositeOperation="lighter",e.textBaseline="middle",e.fillStyle="#f00",e.font=`800 58px ${i}`,e.fillText("Will it stop a thumb?",48,88),e.font=`700 38px ${i}`,["Hook","Format","Length","Sound","Posting time","Trend"].forEach((r,o)=>e.fillText(r,50,554*(.335+o*.098)+2)),e.fillRect(48,142,928,3),e.textAlign="right",e.font=`800 58px ${i}`,e.fillStyle="#0f0",e.fillText("Yes",976,88),e.fillStyle="#00f",e.fillText("No",976,88);let a=new Jt(t);return a.anisotropy=8,this.textures.push(a),a}film(t,e){let i=document.createElement("video");Object.assign(i,{muted:!0,loop:!0,playsInline:!0,preload:"auto",crossOrigin:"anonymous",src:t});let a=new Qe(i);a.colorSpace=ae,a.generateMipmaps=!1,a.minFilter=it,this.videos.push({el:i,tex:a}),i.addEventListener("playing",()=>e(a),{once:!0}),i.play().catch(()=>{})}startFilms(){this.filmOn||(this.filmOn=!0,this.film("world/posts.mp4",t=>{this.shared.tFilm.value=t;for(let e of this.slabs)e.face.u("tFilm").value=t;this.postFilm=!0}))}async wallMedia(){if(!this.wallFilms){this.wallFilms=1;try{let t=await ot("globe/films.webp",this.opt.signal,{flip:!0,srgb:!1});this.textures.push(t),this.wall.u("tPic").value=t,this.wall.u("tFilm").value=t,this.film("globe/films.mp4",e=>{this.wall.u("tFilm").value=e,this.wall.u("uUseFilm").value=1})}catch{this.wallFilms=0}}}resize(t,e,i){this.css={w:t,h:e,dpr:i},this.cam.aspect=t/e,this.pipe.resize(t,e,i)}setScroll(t){Number.isFinite(t)&&(this.want=t)}setPointer(t,e){this.ptr.set(t,e)}sunBox(t,e,i,a,r=new V){let{right:o,up:l,dir:h}=this.sunCam,n=1e9,m=-1e9,u=1e9,x=-1e9,s=1e9,d=-1e9,g=this.tmpV;for(let E of[t,e])for(let U of[-.2,10.5])for(let y of[-11.5,9.5]){g.set(E,U,y);let c=g.dot(o),M=g.dot(l),P=g.dot(h);n=Math.min(n,c),m=Math.max(m,c),u=Math.min(u,M),x=Math.max(x,M),s=Math.min(s,P),d=Math.max(d,P)}let v=(m-n)/i,p=(x-u)/a,f=Math.round((n+m)/2/v)*v,w=Math.round((u+x)/2/p)*p,S=(m-n)/2,F=(x-u)/2;return r.set(o.x/S,o.y/S,o.z/S,-f/S,l.x/F,l.y/F,l.z/F,-w/F,2*h.x/(d-s),2*h.y/(d-s),2*h.z/(d-s),-(d+s)/(d-s),0,0,0,1),r}point(t,e,i,a,r,o,l,h){this.shared.uPointPos.value[t].set(e,i,a,r),this.shared.uPointCol.value[t].set(o,l,h)}tell(t,e){let i=Math.abs(e-this.cam.position.x);this.events&&i<14&&this.events(t,et(1.15-i/14))}crossing(t){let e=Math.floor(t),i=0,a=.6;for(let r=0;r<12;r++){let o=(i+a)/2;xe(e+o)<t?i=o:a=o}return e+(i+a)/2}placeProduct(t,e){return this.products.find(i=>i.kind===t&&i.m.key===e)??this.products.find(i=>i.kind===t&&!i.m.mesh.visible)??this.products.find(i=>i.kind===t)}runLine(t){let e=this.beats,i=xe(e),a=Math.floor(e),r=Ei(e),o=this.cam.position.x;this.shared.uBelt.value=q+i*rt;let l=3.02,h=Z+.06,n=l,m=1;if(r>=0){let c=C(0,.26,r),M=C(.34,.95,r);n=N(l,h,c*c)+(l-h)*M,r<.3&&(m=0)}if(this.ram.mesh.position.copy(Y(q,0,n-.05)),this.flash=Math.max(this.flash*Math.exp(-t*5.5),r>=.24&&r<.42?1:0),this.shared.uFlash.value=this.flash,this.point(0,q,2.4,.7,6,9*(.5+this.flash*5),9.5*(.5+this.flash*5),5*(.35+this.flash*5)),r>=.24&&this.beatSeen!==a){if(this.beatSeen=a,this.tell("stamp",q),this.trauma=Math.max(this.trauma,.75*et(1.25-Math.abs(q-o)/9)),this.near(q))for(let c of[-1,1])this.crew.throwAt(0,q+c*1.3,1.12,.95,c*1.6,1.5,2.2);xt(a+1-13).good?this.tell("copy",At):this.tell("push",zt)}for(let c of this.products)c.inHand=!1;let u=new Set,x=(c,M,P,b=1,R=1)=>{let{m:L}=this.placeProduct(Wt[Ft(c)],c);L.become(c),L.mesh.position.copy(M),L.mesh.rotation.y=P,L.mesh.scale.set(1+(1-b)*.25,b,1+(1-b)*.25),L.u("uGlow").value=R,L.show(!0),u.add(L)};for(let c=Math.ceil(i);c<=i+5.001;c++){if((c%4+4)%4!==0||c-i>4.999&&r>=0&&e%1<.97)continue;let M=jt(c,i),P=1;if(Math.abs(M-q)<.05&&r>=0){if(r>.27)continue;P=et((n-Z)/1,.05,1)}x(c,Y(M,0,Z),0,P)}this.arm(e,x);for(let c of this.products)u.has(c.m)||c.m.show(!1);let s=0,d=c=>Math.abs(c-o)<26,g=(c,M,P)=>{let b=this.slabs.find(D=>D.key===c&&!this.taken.has(D));if(!b){for(;s<this.slabs.length&&(this.taken.has(this.slabs[s])||this.kept.has(this.slabs[s].key));)s++;if(b=this.slabs[s],!b)return}this.taken.add(b);let R=xt(M);if(b.key!==c){b.key=c,b.post=R,b.hover=0;for(let D of[b.body,b.face,b.foot])D.become(c);b.body.stretch.set((R.w-1)/2,(R.h-1.78)/2,0,0),b.face.u("uSize").value.set(R.w-.045,R.h-.045),b.face.u("uPic").value.fromArray(R.still),R.film&&b.face.u("uFilm").value.fromArray(R.film)}b.x=P.x;let L=P.sy??1,k=P.scale??1,T=this.tmpG;T.position.set(P.x,P.z,-P.y),T.rotation.set(P.lean??0,P.yaw??0,0,"YXZ"),T.scale.set(k,k*L,k),T.updateMatrix();let z=(D,O,j,J=1)=>{D.matrixAutoUpdate=!1,D.matrix.copy(T.matrix).multiply(this.tmpM.makeTranslation(0,O,j)),J!==1&&D.matrix.multiply(this.tmpM.makeScale(J,1,1)),D.matrixWorldNeedsUpdate=!0},_=P.foot??!0;z(b.body.mesh,.09+R.h/2,0),z(b.face.mesh,.09+R.h/2,.0365),z(b.foot.mesh,0,0),b.body.show(!0),b.face.show(!0),b.foot.show(_),b.hover+=((c===this.hoverKey?1:0)-b.hover)*Math.min(1,t*10),b.face.u("uPower").value=(P.power??1)*1.55*(1+b.hover*.25),b.face.u("uUseFilm").value=R.film&&this.postFilm?1:0,b.face.u("uLit").value=P.lit??0,b.face.u("uScan").value=P.scan??0,b.face.u("uHover").value=b.hover};this.kept.clear(),this.taken.clear();let v=[],p=Math.floor(i+1e-6),f=Math.floor(i-(Tt-q)/rt)-4,w=0;for(let c=f;c<=p;c++){let M=jt(c,i),P=xt(c),b=c*3+1;if(M<q-.01||Math.abs(M-q)<.05&&r>=0&&!m)continue;if(!P.good&&M>zt-.02){let L=e-this.arrive(c,13),k=L;if(L>5.98)continue;let T=C(.06,.26,k),z=et((k-.2)/.34),_=-.56*T,D=Z,O=0,j=Math.min(2,Math.floor(Math.max(0,L-.02)/2)),J=C(.24,.5,L%2),Ct=j?j-1+J:0;z>0&&(_=N(-.56,-2.95,z*(2-z)),D=Z+1.2*z-1.97*z*z,O=-.16*z-.18*Math.sin(z*Math.PI),_+=Ct*.34);let Rt=C(4.2,5.9,L);v.push([b,c,{x:zt+.35*z+(c*37%7/7-.5)*.7*z,y:_,z:D-Rt*1.6,lean:O,yaw:(c*53%9/9-.5)*.24*z,power:N(1,.1,C(.15,.8,k))}]);continue}M>lt-1.2&&M<lt+.6&&(w=Math.max(w,1)),M>lt&&c>this.readTold&&(this.readTold=c,this.boardKey=c,this.tell(P.good?"good":"read",lt),this.crew.react(P.good),P.good&&this.near(lt)&&this.crew.throwAt(1,lt+.5,2.7,.4,.5,1.6,1.6));let R=P.good&&M>At;for(let L=R?-1:0;L<=(R?1:0);L++){let k=M+L*2*rt/3;if(!(R&&L&&k<At-1.2))if(k<Tt){if(!d(k))continue;let T=Math.abs(M-q)<rt?Math.exp(-Math.max(0,M-q)*1.6)*(M-q<.05?this.flash*1.2+.12:.35):0,z=R?Math.exp(-Math.max(0,k-64.8)*1.5)*.45*(k>64?1:0):0,_=Math.abs(M-q)<.05&&r>=0?et((n-Z-.02)/(P.h+.12),.02,1):1;v.push([b+L,c,{x:k,y:0,z:Z,sy:_,lit:T+z,scan:1}])}else{let T=this.crossing(c+(Tt-q)/rt-L*2/3),z=(e-T)/1.25,_=this.tileOf(c*3+L);if(z>=1){z<1.5&&this.land(_,c*3+L);continue}if(o<56)continue;let D=z*z*(3-2*z),O=1-D,j=this.wallAt.array,J=84.1,Ct=4.65+j[_*4+1],Rt=-(-1+j[_*4]),Te=2+3.4,Qt=N(1,Xt/(P.h+.1),D),Fe=O*O*Tt+2*O*D*78.4+D*D*J,Le=2*O*D*-.5+D*D*Rt,De=O*O*(Z+.09+P.h/2)+2*O*D*Te+D*D*Ct;v.push([b+L,c,{x:Fe,y:Le,z:De-(.09+P.h/2)*Qt,yaw:-(Math.PI/2)*C(.05,.85,z),lean:Math.sin(z*Math.PI)*-.25,scale:Qt,foot:!1,lit:.12*Math.sin(z*Math.PI)}])}}}for(let[c]of v)this.kept.add(c);for(let[c,M,P]of v)g(c,M,P);for(let c of this.slabs)this.taken.has(c)||(c.body.show(!1),c.face.show(!1),c.foot.show(!1),c.key=-1e9);let S=!xt(Math.round(i)-13).good,F=r>=0&&S?C(.1,.5,r)*(1-C(.62,1,r)):0;this.pusher.mesh.position.copy(Y(zt,1.12-F*1.62,1.55));let E=xt(this.boardKey);for(let c=0;c<6;c++)this.bars[c]+=(E.bars[c]-this.bars[c])*Math.min(1,t*(5+c*.8));let U=this.board.u("uVerdict").value;U.x+=((E.good?1:0)-U.x)*Math.min(1,t*14),U.y+=((E.good?0:1)-U.y)*Math.min(1,t*14),this.point(1,lt,2.2,.55,4.2,5.5*(.4+w),7*(.4+w),.3);let y=Math.exp(-Math.abs((i-(At-q)/rt)%2-1)*2);this.point(2,65.5,2.3,.4,4.5,3+7*y,4+8*y,.4)}near(t){return Math.abs(t-this.cam.position.x)<13}arrive(t,e){return t+e-.4}tileOf(t){return(t*17%K+K)%K}land(t,e){this.landed.get(t)!==e&&(this.landed.set(t,e),this.wallOn[t]=1,this.wallAt.array[t*4+3]=this.time,this.wallAt.needsUpdate=!0,this.tell("land",80))}arm(t,e){let i=Math.ceil((t+.02-3)/4)*4+3,a=t+.02-i,r=i+5,o=Wt[Ft(r)],[l,h]=ke[o],n=Wt[Ft(r-4)],m=ke[n][0],u=Y(12.4,2.75,.76),x=Y(jt(r,i),0,Z),s=Math.atan2(-(u.z+2.35),u.x-10.6),d=Math.atan2(-(x.z+2.35),x.x-10.6),g=Math.hypot(u.x-10.6,u.z+2.35),v=Math.hypot(x.x-10.6,x.z+2.35),p=.4,f=C(-3.7,-2.75,a),w=C(-1.85,-.75,a),S=a<-2.3?N(d,s,f):N(s,d,w),F=a<-2.3?N(v,g,f):N(g,v,w),E=(a<-3.2?m:l)-.15+.546,U=x.y+E,y=u.y+E,c;a<-2.3?c=N(N(U,U+p,C(-3.98,-3.6,a)),y,f)+.55*Math.sin(Math.PI*C(-3.8,-2.45,a))+(1-C(-2.8,-2.42,a))*.25*f:c=N(y,U,C(-1.5,-.9,a))+.62*C(-2.2,-1.7,a)*(1-C(-.55,-.1,a));let{base:M,upper:P,fore:b,hand:R,f1:L,f2:k}=this.robot;M.rotation.y=S;let T=c-(.3+.72*yt),z=Math.min(Math.hypot(F,T),nt+ft-.01),_=Math.atan2(T,F),D=Math.acos(et((nt*nt+z*z-ft*ft)/(2*nt*z),-1,1)),O=Math.acos(et((nt*nt+ft*ft-z*z)/(2*nt*ft),-1,1));P.rotation.z=_+D,b.rotation.z=O-Math.PI,R.rotation.z=-(P.rotation.z+b.rotation.z);let j=C(-2.42,-2.3,a)*(1-C(-.1,-.02,a)),J=(h+.045+(1-j)*.09)/yt;L.position.x=J,k.position.x=-J,a>-2.32?e(r,this.tmpV.set(10.6+Math.cos(S)*F,c-E,-2.35-Math.sin(S)*F),S-d):e(r,this.tmpV.set(u.x,u.y-(1-C(-3.9,-3.1,a))*.75,u.z),s-d)}pace(t){if(t>250||this.time-this.born<2.5)return;let e=this.slow;if(e.n++,e.t+=t,e.n<50)return;let i=e.t/e.n;if(e.n=e.t=0,this.fps=Math.round(1e3/i),!!this.opt.auto){if(this.calm=i<17.4?this.calm+1:0,this.calm>6&&this.pipe.scaleMul<1&&!this.tried)this.tried=!0,this.pipe.scaleMul=Math.min(1,this.pipe.scaleMul/.84),this.pipe.resize(this.css.w,this.css.h,this.css.dpr);else if(i>23){if(this.pipe.scaleMul>.72)this.pipe.scaleMul*=.84;else if(this.pipe.tier>0)this.setTier(this.pipe.tier-1,.9);else return;this.pipe.resize(this.css.w,this.css.h,this.css.dpr)}}}setFx(t,e){this.pipe.fx[t]=e}setTiming(t){this.pipe.timing=t}setView(t){this.pipe.view=t}stats(){let t=this.counted,e=this.pipe;return{fps:this.fps,tier:e.tier,view:e.view,fx:{...e.fx},inside:`${e.inW}x${e.inH}`,outside:`${e.outW}x${e.outH}`,calls:t.calls,triangles:t.triangles,textures:this.gl.info.memory.textures,cost:[...e.cost]}}setTier(t,e){this.pipe.tier=t,this.pipe.scaleMul=e;for(let i of this.floor)!Kt[t].mirror&&i.material.defines.MIRROR&&(i.material.defines.MIRROR=0,i.material.needsUpdate=!0);this.dust&&this.dust.geometry.setDrawRange(0,Kt[t].dust)}step(t){if(!this.ready)return;let e=this.shared,i=this.look;this.time+=t,this.dt=t;let a=this.time-this.born;if(e.uTime.value=this.time,this.manual)this.s=this.want;else{let y=this.s-this.want,c=Math.exp(-7.5*t),M=this.sv+7.5*y;this.s=this.want+(y+M*t)*c,this.sv=(this.sv-7.5*M*t)*c,this.ptrS.lerp(this.ptr,1-Math.exp(-3.5*t))}let r=et(this.s,0,8),o=_i(r,C(1.15,.72,this.cam.aspect),this.shot);this.dialS+=(this.dialValue-this.dialS)*(1-Math.exp(-8*t));let l=this.cam,h=C(1.15,.72,l.aspect);l.position.copy(Y(o[0],o[1],o[2]));let n=Y(o[3],o[4],o[5]+.4*this.party);l.up.set(0,1,0),l.lookAt(n),l.updateMatrixWorld();let m=l.position.distanceTo(n),u=this.time;if(l.translateX(this.ptrS.x*.035*m+Math.sin(u*.43)*.012+Math.sin(u*.91+1)*.006),l.translateY(-this.ptrS.y*.018*m+Math.sin(u*.57+2)*.008),l.position.y=Math.max(.5,l.position.y),l.position.z=Math.min(8.6,l.position.z),l.lookAt(n),this.trauma=Math.max(0,this.trauma-t*1.9),this.trauma>0&&this.pipe.fx.shake&&!this.manual){let y=this.trauma*this.trauma,c=M=>Math.sin(u*71+M)*.6+Math.sin(u*113+M*2.7)*.4;l.translateY(c(1)*y*.022),l.rotateX(c(3)*y*.0042),l.rotateZ(c(5)*y*.0052)}l.fov=o[6]+(this.manual||!this.pipe.fx.shake?0:2.6*C(.15,1.8,Math.abs(this.sv))),l.updateProjectionMatrix(),l.projectionMatrix.elements[8]-=(o[15]??0)*(1-h),l.projectionMatrix.elements[9]-=.17*h*C(.4,1,r),l.projectionMatrixInverse.copy(l.projectionMatrix).invert(),l.updateMatrixWorld(),l.matrixWorldInverse.copy(l.matrixWorld).invert();let x=C(5.85,6.1,r),s=this.manual?this.early?Pe:1:N(Pe,1,C(1.1,3.6,a)),d=o[7]*s;e.uDay.value=d,e.uSkyTint.value.set(o[8],o[9],o[10]),e.uSunCol.value.set(16*o[8],13.8*o[9],10.6*o[10]*1).multiplyScalar(C(0,.5,o[7])),e.uSun.value=o[11]*s;let g=this.manual?this.early?-30:200:-9+Math.pow(Math.max(0,a-.25),1.5)*26;e.uLampFront.value=g;let v=C(.77,.92,this.dialS)*x;v>.5&&this.party<=.5&&this.events?.("party",1),this.party=v,e.uLamp.value=N(1,.62,d)*(1-.66*v);let p=Math.min(13,Math.floor(g/6));p>this.lampRow&&!this.manual&&(this.lampRow=p,this.events?.("lamp",.8/(1+Math.max(0,p)*.35)));let f=0;for(let[y,c]of this.signs.entries()){let M=c.u("uTube").value,P=0;for(let b=0;b<7;b++)P+=M[b]=this.manual?this.early?0:1:ji(y*7+b,a-1.05-y*.3-mt(y*7+b)*.5,u);f+=P/14}let w=N(1,N(.45,3.1,this.dialS*this.dialS*.6+this.dialS*.4),x)*(this.manual?0:1);this.beats+=t/1.9*w,this.crew.step({t:u,dt:t,cam:l,ptr:this.ptrS,party:v,night:1-d,still:this.manual}),v>.3&&Math.floor(u*Bt)!==this.beat&&(this.beat=Math.floor(u*Bt),this.events?.("beat",v),this.beat%4===0&&this.crew.throwAt(1,78+Math.random()*4,1.2,-2+Math.random()*5,0,5.5,0)),this.phone.step({t:u,dt:t,s:r,tall:h,ptr:this.ptrS,still:this.manual}),this.crew.lights((...y)=>this.point(...y),l.position.x),this.runLine(t),this.dial.mesh.rotation.y=St.degToRad(135-270*this.dialS);let S=N(C(4.85,5.55,r)*1.05,.1+this.dialS*.95,x),F=!1,E=0;for(let y=0;y<K;y++){let c=this.wallRank[y]<S?1:0;E+=c,c!==this.wallOn[y]&&!(this.wallOn[y]&&this.landed.has(y)&&!x)&&(this.wallOn[y]=c,this.wallAt.array[y*4+3]=c?this.manual?-5:this.time+Math.random()*.2:1e9,c||this.landed.delete(y),F=!0)}F&&(this.wallAt.needsUpdate=!0),this.wall.u("uFade").value=this.time;let U=E/K;if(this.point(3,80.5,4.2,-.5,11,26*U,23*U,24*U),r<2)this.point(4,-.4,5.7,0,9,15*f,12*f,8.4*f);else if(this.phone.glow>0){let y=this.phone.glow,c=this.phone.at;this.point(4,c.x-2.3,c.y+1.5,c.z+1.1,6,24*y,20*y,16*y)}else this.point(4,76.4,2.9,3.4,3,2.2*x,2.4*x,1.1*x);r>2.6&&this.wallMedia(),i.exposure=o[12],i.aperture=o[13]*(h?.7:1),i.focus=o[14],i.haze.set(N(.035,.4*o[8],d),N(.032,.42*o[9],d),N(.036,.45*o[10],d)),i.amb.set(N(.1,.34*o[8],d),N(.085,.34*o[9],d),N(.075,.37*o[10],d)).multiplyScalar(1-.5*v),i.glow=N(.15,.09,d)+.05*v,this.draw(this.manual?1:C(0,.9,a))}draw(t){let e=this.shared,i=this.cam;this.scene.updateMatrixWorld();for(let r of this.movers)r.before(),r.u("uTurn")?.value?.setFromMatrix4(r.mesh.matrixWorld);let a=this.tmpVP.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse);this.fr.setFromProjectionMatrix(a),this.fr2.setFromProjectionMatrix(a.multiply(Gi));for(let r of this.statics)r.mesh.visible=this.fr.intersectsBox(r.box)||r.map!=="floor"&&this.fr2.intersectsBox(r.box);if(this.dust&&(this.dust.material.uniforms.uPix.value=this.pipe.inH),!this.farDone){let r=this.movers.map(o=>o.twin?.visible);for(let o of this.movers)o.twin&&(o.twin.visible=!1);this.pipe.depthOnly(this.sunScene,this.far,e.uSunFar.value),this.movers.forEach((o,l)=>o.twin&&(o.twin.visible=r[l])),this.farDone=!0}if(e.uDay.value>.01||!this.sunDone){this.sunDone=!0;let r=this.tmpV;i.getWorldDirection(r);let o=i.position.x+r.x*7,l=o-11,h=o+11,n=this.sunBox(l,h,this.pipe.sun.width,this.pipe.sun.height,this.nearSun);for(let m of this.statics)m.twin.visible=m.map!=="floor"&&m.box.max.x>l-2&&m.box.min.x<h+8;for(let m of this.movers)m.twin&&(m.twin.visible=m.mesh.visible);this.pipe.depthOnly(this.sunScene,this.pipe.sun,n),e.uSunMat.value=n,e.uSunStep.value=.5*Math.hypot(n.elements[2],n.elements[6],n.elements[10]);for(let m of this.statics)m.twin.visible=!0}this.gl.info.reset(),this.pipe.render(this.scene,i,this.look,this.floor,t,this.dt),this.counted.calls=this.gl.info.render.calls,this.counted.triangles=this.gl.info.render.triangles;for(let r of this.movers)r.after()}async warm(){this.manual=!0;for(let t of[7.6,6.4,5.5,4.5,3.4,2.4,1.3,0])if(this.want=t,this.step(1/60),await new Promise(e=>setTimeout(e)),this.opt.signal.aborted)return;if(this.opt.auto)for(let[t,e]of[3.4,5.5].entries()){this.want=e,this.step(1/60),this.pipe.finish();let i=performance.now();for(let r=0;r<3;r++)this.step(1/60);this.pipe.finish();let a=(performance.now()-i)/3;if(a>17&&this.pipe.tier>0&&(this.setTier(this.pipe.tier-(a>34&&this.pipe.tier>1?2:1),1),this.pipe.resize(this.css.w,this.css.h,this.css.dpr),t||this.step(1/60)),await new Promise(r=>setTimeout(r)),this.opt.signal.aborted)return}this.manual=!1,this.sv=0,this.pipe.cut()}start(){if(!(this.raf||!this.ready)){this.born||(this.born=this.time||1e-6,this.s=this.want,this.pipe.cut()),this.last=performance.now();for(let t of this.videos)t.el.play().catch(()=>{});this.raf=requestAnimationFrame(this.frame)}}stop(){cancelAnimationFrame(this.raf),this.raf=0;for(let t of this.videos)t.el.pause()}who(t,e){let i=this.cam.position.clone(),a=new A(t,e,.5).unproject(this.cam).sub(i).normalize();return this.crew.pick(new oe(i,a))?.who??null}poke(t){this.crew.poke(t),this.events?.(t.startsWith("eye")?"ow":"poke",1)}key(t,e){let i=this.cam.position.clone(),a=this.phone.pick(new oe(i,new A(t,e,.5).unproject(this.cam).sub(i).normalize()));return this.phone.hover(a),a}typed(t){this.phone?.type(t)}call(t){this.phone?.state(t)}bubble(t){let e=this.crew.top(t,new A);return e?(e.project(this.cam),{x:(e.x+1)/2,y:(1-e.y)/2,on:e.z<1&&Math.abs(e.x)<1.05&&Math.abs(e.y)<1.1}):null}pick(t,e){let i=new V,a=new A(t,e,-1).unproject(this.cam),r=new A(t,e,.99).unproject(this.cam),o=null,l=1e9;for(let h of this.slabs){if(!h.body.mesh.visible||!h.post)continue;i.copy(h.body.mesh.matrixWorld).invert();let n=a.clone().applyMatrix4(i),m=r.clone().applyMatrix4(i).sub(n),u=-n.z/m.z;if(u<=0)continue;let x=n.x+m.x*u,s=n.y+m.y*u;Math.abs(x)<h.post.w/2&&Math.abs(s)<h.post.h/2&&u<l&&(l=u,o=h)}return o&&(o.x>60&&o.x<65||o.x>18&&o.x<26&&Math.abs(o.x-q)>2)&&(o=null),o?{post:o.post,brand:Di[o.post.brand],key:o.key}:null}hover(t){this.hoverKey=t??-1e9}dialSpot(){let t=new A().setFromMatrixPosition(this.dial.mesh.matrixWorld),e=t.clone().add(new A(0,.3,0));return t.project(this.cam),e.project(this.cam),{x:t.x,y:t.y,r:Math.abs(e.y-t.y)*.5,on:this.s>5.85}}dispose(){this.stop(),this.canvas.removeEventListener("webglcontextlost",this.lost);for(let i of this.videos)i.el.removeAttribute("src"),i.el.load(),i.tex.dispose();for(let i of this.textures)i.dispose();let t=new Set,e=new Set;for(let i of[this.scene,this.sunScene])i.traverse(a=>{let r=a;r.geometry&&(e.add(r.geometry),t.add(r.material))});for(let i of e)i.dispose();for(let i of t)i.dispose();this.far?.dispose(),this.phone?.dispose(),this.pipe.dispose(),this.gl.dispose()}};export{K as TILES,Hi as World};
