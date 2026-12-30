import * as THREE from 'three';
import { quadVert } from './glsl.js';

// The site this was studied from runs three r143, i.e. no colour management. Match that.
THREE.ColorManagement.enabled = false;
const gsap = window.gsap;
// A browser without graphics support gets the plain version: flat pictures, still background, every word and link.
export const plain = (() => { try { const x = document.createElement('canvas').getContext('webgl2'); x?.getExtension('WEBGL_lose_context')?.loseContext(); return !x; } catch { return true; } })(); document.documentElement.classList.toggle('plain', plain);
const none = () => new Proxy({ shadowMap: {}, capabilities: {} }, { get: (o, k) => (k in o ? o[k] : () => null), set: (o, k, v) => { o[k] = v; return true; } });
export const makeGL = (o) => (plain ? none() : new THREE.WebGLRenderer(o));
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; export const reduced = plain || calm, films = !calm; // films: may the films play? They do in the plain version too. calm: the visitor asked for less motion; things that need no graphics chip (scroll stops, the dial, the chip, the arch) only listen to this
export const isTouch = matchMedia('(hover: none)').matches;
export const win = { w: innerWidth, h: innerHeight };
export const mq = { get sm() { return win.w >= 768; }, get md() { return win.w >= 1024; }, get lg() { return win.w >= 1366; }, get xlg() { return win.w >= 1921; } };
export const mouse = { x: win.w / 2, y: win.h / 2, gl: new THREE.Vector2(), uv: new THREE.Vector2(.5, .5), moved: false };

export const canvas = document.getElementById('gl');
export const renderer = makeGL({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.autoClear = true;
// If the graphics crash while the page is open, the browser normally hands them back within moments. If it does not, open the page again at the same place: it comes back drawn, or as the plain version, never with empty pictures.
if (!plain) { let back = 0; canvas.addEventListener('webglcontextlost', () => { clearTimeout(back); back = setTimeout(() => { const k = 'shopos-reopened', last = +sessionStorage.getItem(k) || 0; if (Date.now() - last < 20000) { document.documentElement.classList.add('lost'); return; } sessionStorage.setItem(k, Date.now()); location.reload(); }, 2500); }); canvas.addEventListener('webglcontextrestored', () => clearTimeout(back)); }
let dpr = Math.min(devicePixelRatio, 1.5); // kept light: 2 nearly doubles the work and the memory for little to see
renderer.setPixelRatio(dpr);

export const u = { time: { value: 0 }, delta: { value: .016 }, res: { value: new THREE.Vector2() } };

export class Quad {
  constructor(fragmentShader, uniforms, opts = {}) {
    this.material = new THREE.ShaderMaterial({ vertexShader: quadVert, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...opts });
    this.scene = new THREE.Scene(); this.camera = new THREE.Camera();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material); m.frustumCulled = false; this.scene.add(m);
    this.uniforms = uniforms;
  }
  render(target = null, gl = renderer) { gl.setRenderTarget(target); gl.render(this.scene, this.camera); }
}
const rt = (samples = 0) => new THREE.WebGLRenderTarget(4, 4, { samples, type: THREE.HalfFloatType });
const A = rt(2), B = rt(2), C = rt(0); // B is only given its full size while one page changes to another

// Page-to-page compositor. Slot A / slot B are two whole scenes.
// mode 0 A only | 1 dissolve | 3 soft sideways wipe (agencies <-> one agency)
export const compose = new Quad(/* glsl */`
  varying vec2 vUv; uniform sampler2D tA, tB; uniform float uP, uTime; uniform int uMode;
  void main(){
    vec4 c;
    if(uMode==1){
      c=mix(texture2D(tA,vUv), texture2D(tB,vUv), uP);
    } else if(uMode==3){
      float s=.6, k=smoothstep(-s,0.,vUv.x-(1.-uP)*(1.+s)+s*.0);
      c=mix(texture2D(tA,vUv), texture2D(tB,vUv), clamp(k,0.,1.));
    } else c=texture2D(tA,vUv);
    gl_FragColor=c;
  }`, { tA: { value: A.texture }, tB: { value: B.texture }, uP: { value: 0 }, uMode: { value: 0 }, uTime: u.time });

// Always-on lens: 5-tap spectral barrel distortion (-0.15 * 0.4), vignette pow 0.05, 7% grain.
export const lens = new Quad(/* glsl */`
  varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uTime, uBend, uMax, uVig, uFx, uGrain;
  float sat(float x){ return clamp(x,0.,1.); }
  float grain(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  void main(){
    vec3 sum=vec3(0.), wsum=vec3(0.);
    for(int i=0;i<5;i++){
      float t=float(i)/5., lo=step(t,.5), w=sat(1.-abs(2.*sat((t-1./6.)/(4./6.))-1.));
      vec3 k=pow(vec3(lo*(1.-w), w, (1.-lo)*(1.-w)), vec3(1./2.2));
      vec2 c=vUv-.5; vec2 q=vUv+c*dot(c,c)*uBend*uMax*t;
      sum+=k*texture2D(tDiffuse,q).rgb; wsum+=k;
    }
    vec2 e=vUv*(1.-vUv.yx); float v=pow(max(e.x*e.y*20.,0.), uVig);
    vec3 fx=sum/wsum*min(v,1.12);
    vec3 col=mix(texture2D(tDiffuse,vUv).rgb, fx, uFx);
    gl_FragColor=vec4(col+(grain(gl_FragCoord.xy+fract(uTime)*91.)*uGrain), 1.);
  }`, { tDiffuse: { value: C.texture }, uTime: u.time, uBend: { value: -.15 }, uMax: { value: .03 }, uVig: { value: .05 }, uFx: { value: 1 }, uGrain: { value: .07 } });

export const stage = { a: null, b: null, views: [], running: false, covered: false };
export const updaters = new Set();

export function resize() {
  win.w = innerWidth; win.h = innerHeight;
  renderer.setPixelRatio(dpr); renderer.setSize(win.w, win.h, false);
  const w = Math.round(win.w * dpr), h = Math.round(win.h * dpr);
  u.res.value.set(w, h);
  [A, C].forEach((t) => t.setSize(w, h)); B.setSize(4, 4);
  stage.views.forEach((v) => v.resize?.(w, h));
}
addEventListener('resize', resize);
addEventListener('pointermove', (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true;
  mouse.uv.set(e.clientX / win.w, 1 - e.clientY / win.h); mouse.gl.set(mouse.uv.x * 2 - 1, mouse.uv.y * 2 - 1);
}, { passive: true });

let last = 0, slow = 0, frames = 0;
function frame(time) {
  const dt = Math.min(time - last, .1); last = time;
  u.time.value = time; u.delta.value = Math.min(dt, .016);
  updaters.forEach((f) => f(dt, time));
  if (!stage.a || stage.covered) return; // nothing to draw while the loading screen hides the page
  stage.a.update?.(dt, time); if (stage.b) stage.b.update?.(dt, time);
  stage.a.render(A); if (stage.b) { if (B.width !== A.width) B.setSize(A.width, A.height); stage.b.render(B); } else if (B.width > 4) B.setSize(4, 4);
  if (!stage.b) compose.uniforms.uMode.value = 0;
  compose.render(C); lens.render(null);
  mouse.moved = false;
  // Same idea as the original's FPS check: step the pixel ratio down if the machine struggles.
  if (!document.hidden && ++frames > 90) { slow = slow * .95 + dt * .05; if (slow > 1 / 28 && dpr > 1) { dpr = Math.max(1, dpr - .5); slow = 0; frames = 0; resize(); } }
}
export const start = () => gsap.ticker.add(frame);

// Slow hand-held camera drift: fractal value noise on position and rotation.
const table = Array.from({ length: 256 }, Math.random);
const val = (x) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return table[i & 255] * (1 - s) + table[(i + 1) & 255] * s; };
const frac = (x) => { let s = 0, a = .5; for (let i = 0; i < 3; i++) { s += a * val(x); x *= 2; a *= .5; } return s; };
export class Drift {
  constructor(posAmp = .026, rotAmp = .0132, posF = .21, rotF = .59, scale = .1) {
    Object.assign(this, { posAmp, rotAmp, posF, rotF, scale }); this.t = Array.from({ length: 6 }, () => Math.random() * 1000);
    this.p = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
  }
  apply(cam, dt) {
    if (reduced) return;
    for (let i = 0; i < 6; i++) this.t[i] += (i < 3 ? this.posF : this.rotF) * dt * .5;
    const n = (i) => frac(this.t[i]) / .75;
    this.p.set(n(0), n(1), n(2)).multiplyScalar(this.posAmp * this.scale).applyQuaternion(cam.quaternion);
    this.e.set(n(3) * this.rotAmp, n(4) * this.rotAmp, 0); cam.position.add(this.p); cam.quaternion.multiply(this.q.setFromEuler(this.e));
  }
}
const q = new THREE.Quaternion(), e = new THREE.Euler();
// Mouse look: orbit around a point `pivot` ahead of the camera, plus a small roll from fast-minus-slow mouse.
export class MouseLook {
  constructor(ax, ay, pivot) { Object.assign(this, { ax, ay, pivot, amount: 1 }); this.f = new THREE.Vector2(); this.s = new THREE.Vector2(); }
  apply(cam) {
    if (isTouch) return;
    this.f.lerp(mouse.gl, .075); this.s.lerp(mouse.gl, .02);
    const m = this.amount * (reduced ? .2 : 1);
    cam.translateZ(-this.pivot);
    cam.quaternion.multiply(q.setFromEuler(e.set(this.f.y * this.ay * m, -this.f.x * this.ax * m, 0)));
    cam.quaternion.multiply(q.setFromEuler(e.set(0, 0, -.05 * (this.f.x - this.s.x) * m)));
    cam.translateZ(this.pivot);
  }
}
