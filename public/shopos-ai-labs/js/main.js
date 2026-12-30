import { stage, updaters, start, resize, compose, lens, win, reduced } from './stage.js';
import './who.js'; import './companies.js'; import './lab.js'; import './says.js'; import './work.js'; import './close.js'; // write their markup first; story.js reads it
import { showEnd, outside } from './close.js'; import { watch } from './paper.js';
import { story, measure, glide, jump, goTo, sectionAt, land } from './story.js'; import './sideways.js'; import { PagesView } from './pages.js'; import { turn, span } from './dial.js'; import { CaseView } from './case.js';
import { steps } from './scroll.js'; import { projects, brand } from './content.js'; import { texts } from './texts.js';
import { loader, setActive, menuState, toggleMenu } from './ui.js';
const gsap = window.gsap, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], body = document.body;

const fonts = Promise.allSettled(['400 20px Sans', '600 20px Sans', 'italic 400 20px Display', '400 20px Display', '400 20px "EB Garamond"'].map((f) => document.fonts.load(f)));
await Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]); // a slow or missing font must not keep the page shut: the words change over when it arrives

// ---- views
const R = new PagesView(), K = new CaseView(); stage.views = [R, K]; resize(); measure();
window.__app = { stage, R, K, compose, lens, story }; // debug handle

// ---- addresses (hash based, so any static server works). The scroll keeps the address up to date; a link glides to its section.
const HASH = { home: '#home', who: '#who-we-are', projects: '#companies', lab: '#memory', work: '#work', experiments: '#experiments', contact: '#contact' }, NAME = { agencies: 'projects', world: 'work', lab: 'lab', ...Object.fromEntries(Object.entries(HASH).map(([k, v]) => [v.slice(1), k])) }; // plain #names, so they also work where the site is embedded; the older #/names still open
const parse = () => { const h = location.hash.replace(/^#\/?/, '').replace(/\/$/, '').replace(/^agencies-and-us$/, 'for-agencies'); /* a section that is gone: its address opens the page for agencies */ if (h in NAME) return { name: NAME[h] }; const m = /^(?:agencies|projects|companies)[-/](.+)/.exec(h), p = texts.find((x) => x.slug === (m ? m[1] : h)) || (m && projects.find((x) => x.slug === m[1])); return p ? { name: 'case', p } : { name: m ? 'projects' : 'home' }; }; // a page of words opens like a company does
let now = null, moving = false, left = 'home'; // left: the section a page was opened from
const chrome = (r) => { body.dataset.route = r; const l = lens.uniforms; gsap.to(l.uFx, { value: r === 'case' || light ? 0 : 1, duration: .8, overwrite: true }); gsap.to(l.uGrain, { value: r === 'case' && !now?.p?.parts ? .07 : .022, duration: .8 }); // less grain keeps the black satin clean
  setActive(r === 'case' ? (now?.p?.parts ? now.p.at : '#our-companies') : HASH[r]); if (r !== 'case') left = r; document.title = ({ projects: 'Companies – ', contact: 'Contact – ', work: 'Work – ', lab: 'Brand Memory – ', experiments: 'Experiments – ', case: now?.p?.title + ' – ' }[r] || '') + brand.title; };
// From the lab on, the page is white. It turns as the lab comes into view, and back to black on the way up.
let onCase = false, light = null; const BLACK = ['home', 'who', 'projects'], header = () => body.classList.toggle('dark', !onCase && (!light || outside.on)), dark = (r) => { onCase = r === 'case'; header(); };
const tone = () => { if (!story.on) return; const v = !BLACK.includes(sectionAt()); if (v === light) return; const d = light === null || reduced ? 0 : .6; light = v; header(); story.root.classList.toggle('light', v); gsap.to(R.satin.U.uWhite, { value: +v, duration: d, ease: 'sine.inOut', overwrite: true }); if (!onCase) gsap.to(lens.uniforms.uFx, { value: +!v, duration: d, overwrite: true }); };
const settle = () => { const c = now.name === 'case'; K.control = c; story.on = !c; story.root.inert = c; $('#case-wrap').inert = !c; gsap.set(story.root, { autoAlpha: c ? 0 : 1, x: 0 }); if (!c) { gsap.set('#case-wrap', { autoAlpha: 0 }); $('#case video')?.pause(); } };
story.onSection = (name) => { if (moving || now?.name === 'case' || name === now?.name) return; now = { name }; history.replaceState(null, '', HASH[name]); chrome(name); };

const mode = (m, p) => { compose.uniforms.uMode.value = m; compose.uniforms.uP.value = p; };
function run(to) { // the scroll <-> one company, or one company to the next
  const go = to.name === 'case', both = go && now.name === 'case', from = now.name; K.control = false;
  return new Promise((done) => {
    if (both) { gsap.timeline({ onComplete: done }).to('#case-wrap', { autoAlpha: 0, duration: .5 }).to(K.t, { o: 0, duration: .5 }, 0).call(() => K.open(to.p)).to('#case-wrap', { autoAlpha: 1, duration: .8 }).to(K.t, { o: 1, duration: .8 }, '<'); return; }
    gsap.delayedCall(reduced ? 0 : .7, dark, [to.name]); stage.a = R; stage.b = K; if (go) { story.spot = story.root.scrollTop; K.open(to.p); } mode(3, go ? 0 : 1); const k = win.w, D = reduced ? .01 : 1.7;
    if (!go && from === 'case') { story.on = true; gsap.set(story.root, { autoAlpha: 1 }); const same = story.seen && sectionAt(story.spot) === to.name; if (!same || sectionAt() !== to.name) { measure(); jump(to.name); } if (same) story.root.scrollTop = story.y = story.spot; } // back to the very spot you left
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
steps(() => (now?.name === 'case' && K.control && K.smooth < 2 ? 'case' : null), (dir) => { if (dir < 0) location.hash = HASH[now.p.parts ? left : 'projects']; }); // up from the top of a company page returns to the list

updaters.add(tone); updaters.add((dt, time) => { if (!story.on) return; const was = outside.on; showEnd(time); if (outside.on !== was) header(); });
// ---- Memory stays on screen while the scroll turns its dial, forwards and back
story.onScroll = () => { if (loader.waiting && story.root.scrollTop > 4) loader.enter(); const { top, room } = span(); turn(Math.min(1, Math.max(0, (story.root.scrollTop - top) / room))); };

// ---- first paint
now = parse(); if (location.hash) history.replaceState(null, '', now.name === 'case' ? now.p.at : HASH[now.name]); const r = now.name; if (r === 'case') K.open(now.p); else { jump(r); if (r !== 'home') land(r); } stage.a = r === 'case' ? K : R; chrome(r); dark(r); settle(); story.root.inert = true; K.control = false;
R.update(0, 0); R.render(null); start(); // warm the scene once so nothing hitches later
await loader.ready(r === 'home'); watch(story.root); settle(); if (r !== 'case') story.root.focus({ preventScroll: true }); else gsap.fromTo('#case-wrap', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }); navigate();
