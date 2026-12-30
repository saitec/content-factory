// The pictures on the page as pieces of cloth: company cards, Work and the Memory chip. The page keeps the real links, words and layout; this draws each picture where its frame sits.
// A card with a `moving` film plays it on the cloth while it is on screen, silently; its picture shows until the film is ready.
// Three movements, written for this site: a slow ripple that grows with scroll speed, a roll over the top edge of the screen, and a push from the pointer.
import * as THREE from 'three';
import { renderer, win, reduced, isTouch } from './stage.js';
import { screenFluid } from './fluid.js';
import { projects, work, tries, who } from './content.js';
import { story } from './story.js';
const gsap = window.gsap, FAR = 1600;
export const CLOTH = { still: 7, moving: 34, rollAt: .24, rollSize: .17 }; // ripple in px at rest and at speed | where the roll starts and how round it is, in screen heights
const vert = /* glsl */`varying vec2 vUv; varying float vLit,vRoll; uniform float uTime,uAmp,uH,uW,uSide,uCalm,uWave; uniform vec2 uRoll; uniform sampler2D tFluid;
  void main(){ vUv=uv; vec3 w=(modelMatrix*vec4(position,1.)).xyz;
    float a=w.x*.0062+w.y*.0085-uTime*1.25, b=w.x*.012-w.y*.0045+uTime*.85;
    float m=uAmp*uCalm*uWave, z=sin(a)*m+sin(b)*m*.45; vLit=(cos(a)+cos(b)*.7)*m*.0045;   // the slope that faces the light is brighter
    vec4 e=projectionMatrix*viewMatrix*vec4(w,1.); vec2 f=texture2D(tFluid,e.xy/e.w*.5+.5).xy*uCalm; w.xy+=f*26.; z+=length(f)*30.; vLit+=(f.y-f.x)*.12;
    float top=uH*(.5-uRoll.x), r=uH*uRoll.y, s=max(0.,w.y-top), t=min(s/r,2.2); vRoll=t; // wrap whatever passes the line round a cylinder
    if(s>0.){ w.y=top+(r+z)*sin(t); z=z*cos(t)-r*(1.-cos(t)); }
    float edge=uW*uSide, q=uW*.12, far=uSide>0.?max(0.,abs(w.x)-edge):0., k=min(far/q,2.2); vRoll=max(vRoll,k); // the companies also roll away at the sides of the screen
    if(far>0.){ w.x=sign(w.x)*(edge+(q+z)*sin(k)); z=z*cos(k)-q*(1.-cos(k)); }
    float low=max(0.,-uH*.36-w.y); z-=low*low/uH*1.1;                           // rises from slightly behind at the bottom
    gl_Position=projectionMatrix*viewMatrix*vec4(w.xy,z,1.); }`;
const frag = /* glsl */`varying vec2 vUv; varying float vLit,vRoll; uniform sampler2D tMap; uniform vec2 uPic,uSize,uAt; uniform float uGlow,uO,uRound,uClear;
  void main(){ float a=uSize.x/uSize.y, b=uPic.x/uPic.y; vec2 s=a<b?vec2(a/b,1.):vec2(1.,b/a); // like object-fit: cover
    vec4 c=texture2D(tMap,(vUv-.5)*s+.5+(uAt-.5)*(1.-s)); vec3 k=c.rgb; float lit=uGlow*(1.+vLit*1.6)*mix(1.,.3,smoothstep(0.,1.45,vRoll)); if(uClear>.5){ k+=1.-c.a; lit=mix(1.,lit,smoothstep(.0,.12,1.-min(k.r,min(k.g,k.b)))); } c.a=1.; k*=lit; gl_FragColor=vec4(k,smoothstep(1.5,1.,vRoll)*uO*c.a);
    if(uRound>0.){ vec2 q=max(abs(vUv-.5)*uSize-uSize*.5+uRound,0.); gl_FragColor.a*=1.-smoothstep(-.7,.7,length(q)-uRound); }
    if(uClear>.5) gl_FragColor=vec4(mix(vec3(1.),min(gl_FragColor.rgb,1.),gl_FragColor.a),1.); }`; // the chip is multiplied into the page: white stays page

const plain = (i) => { // soft graphite, lit from a different corner on each card
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 160 }), x = c.getContext('2d'), g = x.createRadialGradient([40, 220, 120][i % 3], [10, 30, 150][i % 3], 0, 128, 80, 230);
  g.addColorStop(0, '#3a3a3f'); g.addColorStop(.55, '#242427'); g.addColorStop(1, '#19191b'); x.fillStyle = g; x.fillRect(0, 0, 256, 160); return new THREE.CanvasTexture(c);
};
const sliver = (o, r) => { if (o.flat) return 1; const t = Math.min(1, Math.max(0, ((CLOTH.rollAt * win.h - r.bottom) / (CLOTH.rollSize * win.h) - .45) / .4)); return 1 - t * t * (3 - 2 * t); }; // once a card has nearly rolled away, its last sliver fades before the words under it reach it
export class Cloth {
  constructor(scene) {
    this.items = []; this.speed = 0; this.last = 0; this.shared = { uTime: { value: 0 }, uAmp: { value: CLOTH.still }, uH: { value: 1 }, uW: { value: 1 }, uRoll: { value: new THREE.Vector2(CLOTH.rollAt, CLOTH.rollSize) }, tFluid: screenFluid.texture };
    ['pointerdown', 'touchend', 'keydown'].forEach((e) => addEventListener(e, () => this.retry(), { passive: true })); if (reduced) return; this.grid = document.querySelector('.cards'); // reduced motion keeps the ordinary flat pictures
    const geo = new THREE.PlaneGeometry(1, 1, 36, 36);
    const load = new THREE.TextureLoader(); let n = 0; const next = () => n++;
    [...this.grid.children].forEach((card, i) => { const o = { i: next(), card, fig: card.querySelector('figure'), moving: projects[i].moving, grid: this.grid, glow: 1.1 }; projects[i].visual ? load.load(projects[i].visual, (map) => this.add(scene, geo, map, o)) : this.add(scene, geo, plain(i), o); });
    document.querySelectorAll('[data-cloth]').forEach((fig) => { const [set, k] = fig.dataset.cloth.split('-'), it = { work, try: tries, who: who.pics }[set][k], at = (it.position || '50% 50%').split(' ').map((v) => parseFloat(v) / 100), o = { i: next(), card: fig.closest('[data-card]'), fig, moving: it.moving, takes: it.takes, at: [at[0], 1 - at[1]], glow: 1.08 }; load.load(it.image, (map) => this.add(scene, geo, map, o)); });
    const frame = document.querySelector('#dial-frame'), live = frame.querySelector('canvas'); this.add(scene, geo, Object.assign(new THREE.CanvasTexture(live), { generateMipmaps: false, premultiplyAlpha: true, minFilter: THREE.LinearFilter }), { i: next(), card: frame, fig: frame, live, calm: .45, wave: 0, glow: 1.04, flat: true }); // the chip, drawn afresh by recall.js with a clear background. It is a solid thing: it neither rolls nor ripples, it only gives under the pointer
  }
  add(scene, geo, map, { i, card, fig, moving, takes, grid, at = [.5, .5], live, calm = 1, glow = 1.35, flat, wave = 1 }) {
    if (!live) map.anisotropy = 8; const U = { ...this.shared, uCalm: { value: calm }, uWave: { value: wave }, uSide: { value: grid ? .415 : 0 }, uClear: { value: live ? 1 : 0 }, uRound: { value: 0 }, uAt: { value: new THREE.Vector2(...at) }, tMap: { value: map }, uPic: { value: new THREE.Vector2(map.image.width, map.image.height) }, uSize: { value: new THREE.Vector2(1, 1) }, uGlow: { value: 1 }, uO: { value: 1 } }; if (flat) U.uRoll = { value: new THREE.Vector2(-9, CLOTH.rollSize) };
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: U, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); if (live) Object.assign(mesh.material, { blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); mesh.frustumCulled = false; mesh.renderOrder = i + 1; mesh.visible = false; scene.add(mesh); if (!live) renderer.initTexture(map);
    const film = moving && Object.assign(document.createElement('video'), { muted: true, defaultMuted: true, loop: true, playsInline: true, preload: 'none', src: moving });
    // the film stays out of the page: with it in, Chrome slows everything to the speed of the film
    const first = (go) => (film.requestVideoFrameCallback ? film.requestVideoFrameCallback(go) : film.addEventListener('timeupdate', go, { once: true })); // the picture stays until a frame is really there
    if (film) first(() => { const t = new THREE.VideoTexture(film); U.tMap.value = t; U.uPic.value.set(film.videoWidth, film.videoHeight); });
    if (takes) { const all = []; takes.forEach((src, k) => new THREE.TextureLoader().load(src, (t) => { all[k] = t; renderer.initTexture(t); })); let k = 0; setInterval(() => { if (!mesh.visible || document.hidden) return; const t = all[k++ % takes.length]; if (t) { U.tMap.value = t; U.uPic.value.set(t.image.width, t.image.height); } }, 1300); } // one photo, then the pictures made from it, in turn
    this.items.push({ fig, mesh, U, film, live, map, grid, flat }); card.classList.add('cloth');
    if (!isTouch) [['pointerenter', glow], ['pointerleave', 1]].forEach(([e, value]) => card.addEventListener(e, () => gsap.to(U.uGlow, { value, duration: .4, ease: 'power2.out' })));
  }
  retry() { this.items.forEach(({ film }) => { if (film?.held && film.on) { film.play().then(() => { film.held = 0; }).catch(() => {}); } }); } // a phone saving power refuses films until the first touch
  resize(camera) { camera.fov = 2 * Math.atan(win.h / 2 / FAR) * 180 / Math.PI; camera.aspect = win.w / win.h; camera.near = 100; camera.far = 4000; camera.position.set(0, 0, FAR); camera.updateProjectionMatrix(); this.shared.uH.value = win.h; this.shared.uW.value = win.w; } // one unit = one pixel
  update(dt, time) {
    if (!this.items.length) return; const y = story.root.scrollTop, v = Math.min(1, Math.abs(y - this.last) / Math.max(dt, .008) / 2600); this.last = y; this.speed += (v - this.speed) * (1 - Math.exp(-dt * (v > this.speed ? 9 : 2.2))); // quick to stir, slow to settle
    this.shared.uTime.value = time; this.shared.uAmp.value = (CLOTH.still + (CLOTH.moving - CLOTH.still) * this.speed) * Math.min(1, win.w / 1100 + .25);
    const page = +gsap.getProperty(story.root, 'opacity'), cards = +gsap.getProperty(this.grid, 'opacity'), menu = story.root.getBoundingClientRect().left - gsap.getProperty(story.root, 'x'); // the menu slides page and canvas together
    for (const o of this.items) { const { fig, mesh, U, film, live, map } = o, shown = page * (o.grid ? cards : 1), r = fig.getBoundingClientRect(); mesh.visible = r.width > 0 && r.bottom > -200 && r.top < win.h + 200 && r.right > -60 && r.left < win.w + 60;
      if (film && !film.asked && r.width > 0 && r.top < win.h * 2.5 && r.bottom > -win.h && r.left < win.w * 2 && r.right > -win.w) { film.asked = true; film.preload = 'auto'; if (film.paused) film.load(); } // fetched a screen or two before it is needed
      if (film?.on && film.held && time - film.held > 1) { film.held = time; film.play().then(() => { film.held = 0; }).catch(() => {}); }
      if (film) { const on = mesh.visible && shown > .05; if (on !== film.on) { film.on = on; on ? film.play().then(() => { film.held = 0; }).catch(() => { film.held = time; }) : film.pause(); } }
      if (!mesh.visible) continue;
      if (live) { if (live.fresh) { live.fresh = false; if (o.w !== live.width || o.h !== live.height) { map.dispose(); o.w = live.width; o.h = live.height; U.uPic.value.set(o.w, o.h); U.uRound.value = parseFloat(getComputedStyle(fig).borderTopLeftRadius) || 0; } map.needsUpdate = true; } }
      mesh.position.set(r.left - menu + r.width / 2 - win.w / 2, win.h / 2 - r.top - r.height / 2, 0); mesh.scale.set(r.width, r.height, 1); U.uSize.value.set(r.width, r.height); const gone = sliver(o, r); U.uO.value = shown * gone; }
  }
}
