import * as THREE from 'three';
import { Quad, mouse, updaters } from './stage.js';
// Small stable-fluids solver: advect + pointer force -> divergence -> pressure -> subtract gradient.
const target = (n) => new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false });
export class Fluid {
  constructor({ size = 128, force = 20, radius = .2, iterations = 1, keep = .999, pointer = null, gl } = {}) {
    Object.assign(this, { force, iterations, pointer, gl }); // gl: draw with another renderer than the page's
    this.v = [target(size), target(size)]; this.d = target(size); this.p = [target(size), target(size)];
    this.prev = new THREE.Vector2(-1, -1); this.on = false; this.texture = { value: this.v[0].texture };
    const px = { value: 1 / size };
    this.advect = new Quad(`varying vec2 vUv; uniform sampler2D tV; uniform float px,uR,uK; uniform vec2 uA,uB,uF;
      float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-8),0.,1.))/.5; }
      void main(){ vec2 v=texture2D(tV,vUv).xy; v=texture2D(tV,vUv-v*px).xy; float s=smoothstep(1.-uR,1.,1.-min(seg(vUv,uA,uB),1.));
      gl_FragColor=vec4(clamp((v+uF*s)*uK,-1.,1.),0.,1.); }`,
      { tV: { value: null }, px, uR: { value: radius }, uK: { value: keep }, uA: { value: new THREE.Vector2(-1, -1) }, uB: { value: new THREE.Vector2(-1, -1) }, uF: { value: new THREE.Vector2() } });
    this.div = new Quad(`varying vec2 vUv; uniform sampler2D tV; uniform float px; void main(){ vec2 x=vec2(px,0.),y=x.yx;
      gl_FragColor=vec4(texture2D(tV,vUv+x).x-texture2D(tV,vUv-x).x+texture2D(tV,vUv+y).y-texture2D(tV,vUv-y).y); }`, { tV: { value: null }, px });
    this.pre = new Quad(`varying vec2 vUv; uniform sampler2D tP,tD; uniform float px; void main(){ vec2 x=vec2(px,0.),y=x.yx;
      gl_FragColor=vec4((texture2D(tP,vUv+x).r+texture2D(tP,vUv-x).r+texture2D(tP,vUv+y).r+texture2D(tP,vUv-y).r-texture2D(tD,vUv).r)*.25); }`, { tP: { value: null }, tD: { value: this.d.texture }, px });
    this.sub = new Quad(`varying vec2 vUv; uniform sampler2D tP,tV; uniform float px; void main(){ vec2 x=vec2(px,0.),y=x.yx;
      vec2 g=vec2(texture2D(tP,vUv+x).r-texture2D(tP,vUv-x).r, texture2D(tP,vUv+y).r-texture2D(tP,vUv-y).r);
      gl_FragColor=vec4(texture2D(tV,vUv).xy-g*.5,0.,1.); }`, { tP: { value: null }, tV: { value: null }, px });
  }
  step() {
    const p = this.pointer ? this.pointer() : (mouse.moved ? mouse.uv : null), U = this.advect.uniforms;
    if (p) { if (this.prev.x < 0) this.prev.copy(p); U.uA.value.copy(this.prev); U.uB.value.copy(p); U.uF.value.subVectors(p, this.prev).multiplyScalar(this.force); this.prev.copy(p); }
    else { U.uF.value.set(0, 0); U.uA.value.set(-1, -1); U.uB.value.set(-1, -1); this.prev.set(-1, -1); }
    U.tV.value = this.v[0].texture; this.advect.render(this.v[1], this.gl);
    this.div.uniforms.tV.value = this.v[1].texture; this.div.render(this.d, this.gl);
    for (let i = 0; i < this.iterations; i++) { this.pre.uniforms.tP.value = this.p[0].texture; this.pre.render(this.p[1], this.gl); this.p.reverse(); }
    this.sub.uniforms.tP.value = this.p[0].texture; this.sub.uniforms.tV.value = this.v[1].texture; this.sub.render(this.v[0], this.gl);
  }
}
export const screenFluid = new Fluid();
