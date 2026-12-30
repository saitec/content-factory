// The site's one background: a dark surface lit from the top left. Original to ShopOS, drawn entirely in this shader (no image, no model).
// SURFACES are different shapes for that same surface. DEFAULT is the one in use; ?bg=<name> tries another; backgrounds.html shows them side by side.
import * as THREE from 'three';
import { win, reduced } from './stage.js';
import { screenFluid } from './fluid.js';
import { circuit, boardTexture } from './circuit.js';
import { rotunda } from './rotunda.js';
export const BLACK = '#070708', DEFAULT = 'circuit';
// sheen: brightest fold | body: soft light on the cloth | push: pull of the pointer | calm: light left in the middle, behind text or pictures (1 = all)
export const LOOK = {
  opening: { sheen: .2, body: .04, push: .05, calm: .4 },   // quieter than the pages, but the folds must read on a bright screen
  pages: { sheen: .3, body: .05, push: .05, calm: .3 },
};
// dim: how far it is turned down. Each gives a height for a point p on screen (y about -.6 to .6). go: distance scrolled, in screens. fold(p): the cloth itself.
export const SURFACES = {
  black: { name: 'Black', what: 'Clean black, nothing on it.', full: 'uniform float uWalk; float satin(vec2 uv){ return 0.; }' },
  circuit: { name: 'The circuit', what: 'On the site now. Black in the middle; at the edges the traces of a dark board, out of focus, with a little colour. Scrolling flies you along its traces, then out into white.', full: circuit },
  rotunda: { name: 'The dome', what: 'You start in the hall, look up into the dome, then rise out into white.', full: rotunda },
  satin: { name: 'Satin', what: 'The black cloth from before.', h: 'return fold(p+uAt);' },
  vault: { dim: .5, name: 'Vault', what: 'Looking straight up into a ribbed dome that turns as you scroll.', h: `vec2 q=p-vec2(0.,.12); float r=length(q)+1e-4, a=atan(q.y,q.x)+go*.35+uTime*.01; float rib=pow(abs(cos(a*8.)),10.); return r*.2*rib*smoothstep(.13,.3,r)-.42*r*r+.05*smoothstep(.02,.0,abs(r-.14)-.012)+.03*fold(p+uAt);` },
  coffers: { dim: .75, name: 'Coffers', what: 'Sunken panels ringing a dome, shrinking towards the top.', h: `vec2 q=p-vec2(0.,.12); float r=length(q)+1e-4, a=atan(q.y,q.x)+go*.2+uTime*.006; vec2 g=abs(vec2(fract(a*20./6.28318),fract(log(r)*3.2+go*.4))-.5); float in1=smoothstep(.4,.3,max(g.x,g.y)), in2=smoothstep(.27,.19,max(g.x,g.y)); return -r*.07*(in1+in2)*smoothstep(.1,.26,r)-.3*r*r;` },
  arches: { dim: .5, name: 'Arches', what: 'One arch inside another. Scrolling walks you through them.', h: `vec2 q=p-vec2(0.,-.02); float d=q.y>0.?length(q):abs(q.x); d+=1e-4; float s=fract(log(d)*1.7-go*.6-uTime*.01); return d*.34*smoothstep(0.,.3,s)*(1.-smoothstep(.62,1.,s))*smoothstep(.04,.2,d)+.03*fold(p+uAt);` },
};
const asked = new URLSearchParams(location.search).get('bg');
export const current = SURFACES[asked] ? asked : DEFAULT;
// at: where on the cloth we are looking | wave: 0 stops the pointer from moving it
export const satinUniforms = (look) => ({ uWalk: { value: 0 }, tBoard: { value: current === 'circuit' ? boardTexture() : null }, uTime: { value: 0 }, uAspect: { value: 1 }, uAt: { value: new THREE.Vector2(3.1, 0) }, uLook: { value: new THREE.Vector4(look.sheen, look.body, reduced ? 0 : look.push, look.calm) } });
const folds = (h, dim = 1) => /* glsl */`uniform sampler2D tFluid; uniform float uTime,uAspect; uniform vec2 uAt; uniform vec4 uLook;
  float fold(vec2 p){ float t=uTime;
    p+=.35*vec2(sin(p.y*1.7+t*.11),sin(p.x*1.3-t*.09));
    float f=sin(p.x*2.1+p.y*1.2+1.4*sin(p.y*1.1-p.x*.6+t*.07));
    f=.5*f+.24*sin(p.x*4.3-p.y*2.6+2.*f+t*.1); return f+.05*sin(p.x*9.+p.y*5.+3.*f-t*.12); }
  float height(vec2 p){ float go=uAt.y; ${h} }
  float satin(vec2 uv){
    vec2 p=(uv-.5)*vec2(uAspect,1.)*1.25; p-=texture2D(tFluid,uv).xy*uLook.z;
    const float e=.004; float h=height(p); vec3 n=normalize(vec3(h-height(p+vec2(e,0.)),h-height(p+vec2(0.,e)),e*1.35));
    float a=max(dot(n,normalize(vec3(-.55,.7,.75))),0.), b=max(dot(n,normalize(vec3(.8,.15,.6))),0.);
    float s=pow(a,9.)*uLook.x+pow(b,14.)*uLook.x*.35+a*a*uLook.y;                 // a wide, soft highlight is what reads as satin
    vec2 c=uv-.5; return s*${(+dim).toFixed(2)}*mix(uLook.w,1.,smoothstep(.1,.75,length(c*vec2(1.1,1.)))); }`;
const SOFT = 'vec2 q=(p+vec2(.2,go*.8))/1.15; float row=floor(q.y/.86); q.x+=mod(row,2.)*.5; vec2 c=vec2(fract(q.x)-.5,q.y-(row+.5)*.86); float d=smoothstep(.42,.0,length(c)); return .3*d+.05*fold(p+uAt);';
export const surfaceGlsl = (key) => 'vec3 gLight=vec3(0.);' + (SURFACES[key].full ? 'uniform sampler2D tFluid; uniform float uTime,uAspect; uniform vec2 uAt; uniform vec4 uLook;' + SURFACES[key].full : folds(SURFACES[key].h, SURFACES[key].dim)); // gLight: coloured light a surface may add
export const satinGlsl = surfaceGlsl(current);
// On white: the same surface as faint shadows. The circuit gives way to a few wide, soft shadows.
const pale = SURFACES[current].full ? folds(SOFT).replace(/^uniform.*$/m, '').replace('float satin(', 'float pale(') : 'float pale(vec2 uv){ return satin(uv); }';

export class Satin {
  constructor(scene, look = LOOK.pages) {
    this.U = { tFluid: screenFluid.texture, ...satinUniforms(look), uWhite: { value: 0 } }; // uWhite 1: the same folds as faint shadows on white
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.U,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uWhite; ${satinGlsl}\n${pale} void main(){ vec3 k=vec3(0.), w=vec3(1.); if(uWhite<1.) { k=vec3(.012,.012,.014)+satin(vUv)*vec3(1.,1.,1.03); k+=gLight; } if(uWhite>0.) w-=pale(vUv)*vec3(.3,.3,.29); gl_FragColor=vec4(mix(k,w,uWhite),1.); }` }));
    m.frustumCulled = false; m.renderOrder = -10; scene.add(m);
  }
  update(time, shift, pan = 0, walk = 0) { this.U.uWalk.value = walk; if (!reduced) this.U.uTime.value = time; this.U.uAspect.value = win.w / win.h; this.U.uAt.value.set(3.1 + pan, shift / win.h); }
}
