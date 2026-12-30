// The background behind the opening while the site loads: the same drawing as the rest of the site (satin.js), so the handover is not seen.
// It has its own small renderer, because the main one is busy loading the pages behind it.
import * as THREE from 'three';
import { Quad, mouse, reduced, makeGL } from './stage.js';
import { Fluid } from './fluid.js';
import { satinGlsl, satinUniforms, LOOK } from './satin.js';
const gsap = window.gsap;

export function createHall(canvas) {
  const gl = makeGL({ canvas, antialias: false }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const fluid = reduced ? null : new Fluid({ gl, force: 14, radius: .16, keep: .975, pointer: () => mouse.moved ? mouse.uv : null });
  const U = { tFluid: fluid ? fluid.texture : { value: null }, ...satinUniforms(LOOK.opening), uO: { value: 0 } };
  const quad = new Quad(`varying vec2 vUv; uniform float uO; ${satinGlsl}
    float grain(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ float s=satin(vUv); gl_FragColor=vec4(gLight*uO+vec3(s*uO+(grain(gl_FragCoord.xy*.013+fract(uTime))-.5)*.007),1.); }`, U); // fine grain, stops dark steps showing
  let alive = true, w = 0, h = 0;
  const draw = (time) => {
    if (!alive) return;
    if (innerWidth !== w || innerHeight !== h) { w = innerWidth; h = innerHeight; gl.setSize(w, h, false); U.uAspect.value = w / h; }
    if (!reduced) { U.uTime.value = time; fluid.step(); }
    quad.render(null, gl);
  };
  gsap.ticker.add(draw); gsap.to(U.uO, { value: 1, duration: reduced ? 0 : 1.6, ease: 'sine.inOut' });
  return { U, dispose() { alive = false; gsap.ticker.remove(draw); gl.dispose(); gl.forceContextLoss(); } };
}
