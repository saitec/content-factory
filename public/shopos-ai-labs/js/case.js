import * as THREE from 'three';
import { renderer, u, win, mq, mouse, reduced, Drift, MouseLook, films } from './stage.js';
import { screenFluid } from './fluid.js';
import { projects } from './content.js';
const gsap = window.gsap, esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const split = (t) => esc(t).split(' ').map((w) => `<span class="w">${[...w.matchAll(/&\w+;|./gu)].map((m) => `<i>${m[0]}</i>`).join('')}</span>`).join(' ');
export class CaseView {
  constructor() {
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#ede8e1'); this.camera = new THREE.PerspectiveCamera(30, 1, 1, 3000); this.t = { x: 0, y: 0, o: 1 }; this.scroll = 0; this.smooth = 0; this.max = 0; this.control = false; this.look = new MouseLook(.06, .04, 1500); this.drift = new Drift(.026, .0132, .21, .59, 200);
    // translucent pearl object, one of four shapes per project
    this.mat = new THREE.ShaderMaterial({ transparent: true, uniforms: { bg: { value: this.scene.background }, o: { value: 1 }, uTime: u.time }, vertexShader: 'varying vec3 vN,vV; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-m.xyz; gl_Position=projectionMatrix*m; }',
      fragmentShader: `varying vec3 vN,vV; uniform vec3 bg; uniform float o; void main(){ vec3 n=normalize(vN),v=normalize(vV),r=reflect(-v,n); float f=pow(1.-max(dot(n,v),0.),1.7); float s=smoothstep(.1,.9,sin(r.x*4.+r.y*6.)*.5+.5); vec3 iri=.5+.5*cos(6.283*(f+r.y*.4+vec3(0.,.12,.24))); vec3 c=mix(bg*1.03,vec3(1.),s*.7); c=mix(c,bg*.72,f*.75); c+=(iri-.5)*.14*(.3+f); c+=pow(max(dot(r,normalize(vec3(-.4,.8,.5))),0.),30.)*.4; gl_FragColor=vec4(c,o*.96); }` });
    this.shapes = [() => new THREE.TorusKnotGeometry(120, 44, 260, 40, 2, 3), () => new THREE.TorusGeometry(140, 60, 48, 120), () => { const g = new THREE.CapsuleGeometry(64, 170, 24, 48); g.rotateZ(.7); return g; }, () => { const g = new THREE.IcosahedronGeometry(170, 32), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .22 * Math.sin(v.x * .026) * Math.sin(v.y * .024 + 1) + .1 * Math.sin(v.z * .04); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return g; }];
    this.obj = new THREE.Mesh(this.shapes[0](), this.mat); this.scene.add(this.obj); this.el = document.getElementById('case');
    addEventListener('wheel', (e) => { if (this.control) this.to(this.scroll + e.deltaY * (e.deltaMode ? 30 : 1)); }, { passive: true });
    addEventListener('keydown', (e) => { const k = { ArrowDown: 140, ArrowUp: -140, PageDown: win.h * .85, PageUp: -win.h * .85, Home: -1e6, End: 1e6, ' ': win.h * .85 }[e.key]; if (k && this.control && !e.target.closest('button,a')) this.to(this.scroll + k); });
    this.el.addEventListener('focusin', (e) => { if (!this.control || !e.target.matches(':focus-visible')) return; this.el.parentElement.scrollTop = 0; const r = e.target.getBoundingClientRect(); if (r.top < 80 || r.bottom > win.h - 40) this.to(this.smooth + r.top - win.h / 2); });
    let ty = null, sx = null; this.sx = 0; this.sxs = 0; this.cur = 1;
    addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true }); addEventListener('touchmove', (e) => { if (!this.control || ty === null) return; const y = e.touches[0].clientY; this.to(this.scroll + (ty - y) * 1.6); ty = y; }, { passive: true });
    this.el.addEventListener('pointerdown', (e) => { if (e.target.closest('.slider')) { sx = e.clientX; e.preventDefault(); } }); addEventListener('pointermove', (e) => { if (sx === null) return; this.sx = Math.min(0, Math.max(-this.smax, this.sx + (e.clientX - sx) * 1.6)); sx = e.clientX; }); addEventListener('pointerup', () => { sx = null; });
  }
  to(v) { this.scroll = Math.min(this.max, Math.max(0, v)); }
  open(p) {
    const i = projects.indexOf(p), next = projects[(i + 1) % projects.length]; this.scene.background.set(p.bg); this.obj.geometry.dispose(); this.obj.geometry = this.shapes[i % 4](); this.scroll = this.smooth = this.sx = this.sxs = 0;
    this.el.innerHTML = `<p class="case-top">${esc(p.title)} &amp; ShopOS</p>
      <header class="wrap case-head"><div><h2 class="serif">${p.categories.includes('experiments') ? 'Experiments' : 'Companies'}/</h2><h1>${esc(p.title)}</h1></div><div class="case-type"><span>${esc(p.tags[0])}</span>${p.tags[1] ? `<span class="serif">${esc(p.tags[1])}</span>` : ''}</div></header>
      <section class="wrap case-info"><div class="lead"><h3>What it does</h3><p class="reveal">${split(p.does)}</p></div><div class="meta fade"><div>${p.tags[1] ? `<h3>Known for</h3>${p.tags.map((s) => `<p>${esc(s)}</p>`).join('')}` : ''}${p.url ? `<a class="btn light" href="${esc(p.url)}" target="_blank" rel="noopener" style="margin-top:2rem"><span>Visit ${esc(p.title)}</span><svg><use href="#arrow"/></svg></a>` : ''}</div></div></section>
      <figure class="full clip film"><video src="${p.moving}" poster="${p.visual}" muted loop playsinline ${films ? 'autoplay' : ''} aria-hidden="true"></video></figure>
      <figure class="full clip"><video src="${p.video}" poster="${p.image}" muted loop playsinline ${films ? 'autoplay' : ''}></video></figure>
      <a class="wrap next" href="#agencies-${next.slug}"><span class="serif">Next/</span><strong>${esc(next.title)}</strong></a>`;
    this.reveals = [...this.el.querySelectorAll('.reveal')].map((el) => ({ el, done: false })); this.fades = [...this.el.querySelectorAll('.fade')].map((el) => ({ el, done: false })); this.paras = [...this.el.querySelectorAll('.para')]; this.track = this.el.querySelector('.track'); this.shots = [...this.el.querySelectorAll('.slider img')]; gsap.set(this.el.querySelectorAll('.reveal i'), { opacity: 0 }); gsap.set(this.el.querySelectorAll('.fade'), { opacity: 0 }); this.el.style.transform = ''; this.resize();
  }
  resize() { const c = this.camera; c.fov = 2 * Math.atan(win.h / 3000) * 180 / Math.PI; c.aspect = win.w / win.h; c.updateProjectionMatrix(); this.max = Math.max(0, this.el.offsetHeight - win.h); this.smax = this.track ? Math.max(0, this.track.scrollWidth - win.w) : 0; }
  update(dt, time) {
    screenFluid.step(); const e = Math.min(dt * 60, 3); this.smooth += (this.scroll - this.smooth) * .085 * e; this.sxs += (this.sx - this.sxs) * .085 * e; this.el.style.transform = `translate3d(0,${-this.smooth}px,0)`; if (this.track) this.track.style.transform = `translate3d(${this.sxs}px,0,0)`;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), k = mq.md ? 1 : .62, c = this.camera; c.position.set(0, 0, 1500); c.quaternion.identity(); this.drift.apply(c, dt); this.look.apply(c); c.position.x += this.t.x; c.position.y += this.t.y; c.updateMatrixWorld();
    this.obj.position.set(0, win.h / 2 - rem * 26 + this.smooth, -150); this.obj.scale.setScalar(k * win.w / 1440 * (mq.md ? 1 : 2)); this.obj.rotation.set(.35 + mouse.gl.y * .25, time * .15 + mouse.gl.x * .5, .2); this.mat.uniforms.o.value = this.t.o; this.obj.visible = this.smooth < win.h * 1.2;
    if (!this.control) return; const see = (el) => { const r = el.getBoundingClientRect(); return r.top < win.h * .88 && r.bottom > 0; };
    this.reveals.forEach((r) => { if (!r.done && see(r.el)) { r.done = true; const n = r.el.querySelectorAll('i'); gsap.to(n, { opacity: 1, duration: .8, ease: 'power1.out', stagger: { amount: Math.min(1.4, n.length * .016) } }); } }); this.fades.forEach((r) => { if (!r.done && see(r.el)) { r.done = true; gsap.to(r.el, { opacity: 1, duration: 1, delay: .6, ease: 'sine.out' }); } });
    this.paras.forEach((el) => { const r = el.parentElement.getBoundingClientRect(); if (r.top < win.h && r.bottom > 0) el.style.transform = `translateY(${((r.top + r.height / 2) / win.h - .5) * -9}%) scale(1.14)`; }); this.shots.forEach((el) => { el.style.transform = `translateX(${this.sxs * el.dataset.z * .0004}px) scale(${1 + el.dataset.z * .0004})`; });
  }
  render(target) { renderer.setRenderTarget(target); renderer.render(this.scene, this.camera); }
}
