import { stage, updaters, start, resize, compose, lens, win, reduced } from './stage.js';
import './companies.js'; import './lab.js'; import './work.js'; import './close.js'; // write their markup first; story.js reads it
import { showEnd, outside } from './close.js';
import { story, measure, glide, jump, goTo, sectionAt, land } from './story.js'; import { PagesView } from './pages.js'; import { turn, span } from './dial.js'; import { CaseView } from './case.js';
import { steps } from './scroll.js'; import { projects, brand } from './content.js';
import { loader, setActive, menuState, toggleMenu } from './ui.js';
const gsap = window.gsap, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], body = document.body;

const fonts = Promise.allSettled(['400 20px Sans', '600 20px Sans', 'italic 400 20px Display', '400 20px Display', '400 20px "EB Garamond"'].map((f) => document.fonts.load(f)));
await Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]); // a slow or missing font must not keep the page shut: the words change over when it arrives

// ---- views
const R = new PagesView(), K = new CaseView(); stage.views = [R, K]; resize(); measure();
window.__app = { stage, R, K, compose, lens, story }; // debug handle

// ---- addresses (hash based, so any static server works). The scroll keeps the address up to date; a link glides to its section.
const HASH = { home: '#home', projects: '#agencies', lab: '#lab', work: '#work', contact: '#contact' }; // plain #names, so they also work where the site is embedded; the older #/names still open
const parse = () => { const h = location.hash.replace(/^#\/?/, '').replace(/\/$/, ''); if (h === 'agencies') return { name: 'projects' }; if (/^(agencies|projects)[-/]/.test(h)) { const p = projects.find((x) => x.slug === h.replace(/^\w+[-/]/, '')); return p ? { name: 'case', p } : { name: 'projects' }; } return { name: h in HASH ? h : h === 'world' ? 'work' : 'home' }; };
let now = null, moving = false;
const chrome = (r) => { body.dataset.route = r; const l = lens.uniforms; gsap.to(l.uFx, { value: r === 'case' || light ? 0 : 1, duration: .8, overwrite: true }); gsap.to(l.uGrain, { value: r === 'case' ? .07 : .022, duration: .8 }); // less grain keeps the black satin clean
  setActive({ projects: 'agencies', case: 'agencies' }[r] ?? r); document.title = ({ projects: 'Companies – ', contact: 'Contact – ', work: 'Work – ', lab: 'The lab – ', case: now?.p?.title + ' – ' }[r] || '') + brand.title; };
// From the lab on, the page is white. It turns as the lab comes into view, and back to black on the way up.
let onCase = false, light = null; const WHITE = ['lab', 'work', 'contact'], header = () => body.classList.toggle('dark', !onCase && (!light || outside.on)), dark = (r) => { onCase = r === 'case'; header(); };
const tone = () => { if (!story.on) return; const v = WHITE.includes(sectionAt()); if (v === light) return; const d = light === null || reduced ? 0 : .6; light = v; header(); story.root.classList.toggle('light', v); gsap.to(R.satin.U.uWhite, { value: +v, duration: d, ease: 'sine.inOut', overwrite: true }); if (!onCase) gsap.to(lens.uniforms.uFx, { value: +!v, duration: d, overwrite: true }); };
const settle = () => { const c = now.name === 'case'; K.control = c; story.on = !c; story.root.inert = c; $('#case-wrap').inert = !c; gsap.set(story.root, { autoAlpha: c ? 0 : 1, x: 0 }); if (!c) { gsap.set('#case-wrap', { autoAlpha: 0 }); $('#case video')?.pause(); } };
story.onSection = (name) => { if (moving || now?.name === 'case' || name === now?.name) return; now = { name }; history.replaceState(null, '', HASH[name]); chrome(name); };

const mode = (m, p) => { compose.uniforms.uMode.value = m; compose.uniforms.uP.value = p; };
function run(to) { // the scroll <-> one company, or one company to the next
  const go = to.name === 'case', both = go && now.name === 'case', from = now.name; K.control = false;
  return new Promise((done) => {
    if (both) { gsap.timeline({ onComplete: done }).to('#case-wrap', { autoAlpha: 0, duration: .5 }).to(K.t, { o: 0, duration: .5 }, 0).call(() => K.open(to.p)).to('#case-wrap', { autoAlpha: 1, duration: .8 }).to(K.t, { o: 1, duration: .8 }, '<'); return; }
    gsap.delayedCall(reduced ? 0 : .7, dark, [to.name]); stage.a = R; stage.b = K; if (go) K.open(to.p); mode(3, go ? 0 : 1); const k = win.w, D = reduced ? .01 : 1.7;
    if (!go && from === 'case') { story.on = true; gsap.set(story.root, { autoAlpha: 1 }); if (!story.seen || sectionAt() !== to.name) { measure(); jump(to.name); } } // back to the very spot you left
    gsap.timeline({ defaults: { duration: D, ease: 'power4.inOut' }, onComplete: () => { K.t.x = 0; stage.a = go ? K : R; stage.b = null; mode(0, 0); done(); } }).fromTo(compose.uniforms.uP, { value: go ? 0 : 1 }, { value: go ? 1 : 0 }, 0)
      .fromTo(story.root, { x: go ? 0 : -k }, { x: go ? -k : 0 }, 0).fromTo(K.t, { x: go ? -.25 * k : 0 }, { x: go ? 0 : -.25 * k }, 0).fromTo('#case-wrap', { x: go ? .25 * k : 0, y: 0, autoAlpha: go ? 0 : 1 }, { x: go ? 0 : .25 * k, autoAlpha: go ? 1 : 0 }, go && !reduced ? .3 : 0);
  });
}
async function navigate() {
  if (moving || !now) return; const to = parse(); if (menuState.open) toggleMenu(false);
  if (to.name !== 'case' && now.name !== 'case') { if (to.name !== now.name || story.asked) { if (loader.waiting) loader.enter(); now = to; chrome(to.name); glide(to.name); } story.asked = false; return; }
  if (to.name === now.name && to.p === now.p) return; moving = true; story.root.inert = true; if (loader.waiting) loader.enter();
  await run(to); if (now.name !== 'case') story.seen = true; now = to; chrome(to.name); settle(); if (to.name !== 'case') measure(); if (menuState.open) K.control = false; moving = false; navigate();
}
addEventListener('hashchange', navigate);
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; if (a.getAttribute('href') === (location.hash || '#home')) { e.preventDefault(); story.asked = true; navigate(); } // same address: go back to the top of that section
  else if (!e.defaultPrevented) { e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); navigate(); } }); // by hand: the browser's own jump to #contact lands short of the end, before the glide can start
menuState.onToggle = (v) => { if (!moving) K.control = !v && now.name === 'case'; };
steps(() => (now?.name === 'case' && K.control && K.smooth < 2 ? 'case' : null), (dir) => { if (dir < 0) location.hash = HASH.projects; }); // up from the top of a company page returns to the list

updaters.add(tone); updaters.add((dt, time) => { if (!story.on) return; const was = outside.on; showEnd(time); if (outside.on !== was) header(); });
// ---- Memory stays on screen while the scroll turns its dial, forwards and back
story.onScroll = () => { if (loader.waiting && story.root.scrollTop > 4) loader.enter(); const { top, room } = span(); turn(Math.min(1, Math.max(0, (story.root.scrollTop - top) / room))); };

// ---- first paint
now = parse(); if (location.hash) history.replaceState(null, '', now.name === 'case' ? '#agencies-' + now.p.slug : HASH[now.name]); const r = now.name; if (r === 'case') K.open(now.p); else { jump(r); if (r !== 'home') land(r); } stage.a = r === 'case' ? K : R; chrome(r); dark(r); settle(); story.root.inert = true; K.control = false;
R.update(0, 0); R.render(null); start(); // warm the scene once so nothing hitches later
loader.onEnter = () => { if (now.name === 'home') location.hash = HASH.projects; };
await loader.ready(r === 'home'); settle(); if (r !== 'case') story.root.focus({ preventScroll: true }); else gsap.fromTo('#case-wrap', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }); navigate();
