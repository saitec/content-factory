// Air over the closing photo. The picture's own pixels are bent a little every frame: grass sways most at its tips, in gusts that cross from left to right,
// and the escalator, hills and sky never move. No video. Heights are shares of the photo, from the top.
import * as THREE from 'three';
import { win } from './stage.js';
const AIR = { sway: .0085, blade: .0032, speed: 1 }; // how far things move, as a share of the photo's width
const FROM = [.5, .45]; // which part of the photo stays in view when it is cropped, across and down: same as object-position in the CSS
const frag = /* glsl */`precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uFit; uniform float uTime,uSway,uBlade;
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
  void main(){
    vec2 from=vec2(${FROM.map((n) => n.toFixed(3))}), p=from+(vec2(vUv.x,1.-vUv.y)-from)*uFit; // place in the photo, y down
    float still=smoothstep(.135,.105,abs(p.x-.5))*smoothstep(.815,.786,p.y); // the escalator and the slab it stands on
    float t=uTime, tall=smoothstep(.60,.80,p.y), near=smoothstep(.80,1.,p.y), grass=tall*mix(1.,.6,near)*(1.-still);
    float gust=smoothstep(.22,.85,no(vec2(p.x*2.3-t*.42,t*.13))*.7+no(vec2(p.x*5.-t*.8,7.+t*.2))*.3);
    float lag=(1.-p.y)*2.4, sway=gust*.75+(.3+.7*gust)*.42*sin(t*1.55+p.x*11.+lag+no(vec2(p.x*9.,3.))*5.);
    float blade=(no(vec2(p.x*46.+t*.25,p.y*5.-t*1.1))-.5)*(.45+gust)+(no(vec2(p.x*17.,p.y*3.+t*.9))-.5)*.9;
    float bend=grass*(uSway*(sway-.3)+uBlade*blade);
    vec2 q=p-vec2(bend,-abs(bend)*.18); vec3 c=texture2D(uMap,vec2(q.x,1.-q.y)).rgb;
    c*=1.+(gust-.45)*.09*smoothstep(.66,.8,p.y)*(1.-still); // light runs over the grass with the gust
    gl_FragColor=vec4(c,1.); }`;
export function breeze(canvas) {
  let gl; try { gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch { return null; }
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; const scene = new THREE.Scene(), cam = new THREE.Camera(), loader = new THREE.TextureLoader(); let shape = 0, box = '', asked = '';
  const U = { uMap: { value: null }, uFit: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uSway: { value: AIR.sway }, uBlade: { value: AIR.blade } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: frag, depthTest: false })); m.frustumCulled = false; scene.add(m);
  return {
    show(src) { if (src === asked) return; asked = src; loader.load(src, (t) => { if (src !== asked) return; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; U.uMap.value?.dispose(); U.uMap.value = t; shape = t.image.width / t.image.height; canvas.style.opacity = 1; }); },
    draw(time) {
      if (!shape) return; const key = `${win.w} ${win.h}`; if (box !== key) { box = key; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(win.w, win.h, false); }
      const a = win.w / win.h; U.uFit.value.set(Math.min(1, a / shape), Math.min(1, shape / a)); U.uTime.value = time * AIR.speed; gl.render(scene, cam);
    },
  };
}
