// The site is one long scroll: opening, companies, lab, work, contact. Scrolling is the browser's own, so it runs both ways,
// by wheel, finger or keyboard. This file adds the depth: every move below is tied to the scroll position, so it plays backwards on the way up.
import { win, reduced, updaters } from './stage.js';
const gsap = window.gsap, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (p) => 1 - (1 - p) ** 3;
const root = document.querySelector('#story'), first = root.querySelector('.load-in');
const sections = [...root.querySelectorAll('[data-section]')], targets = [...root.querySelectorAll('[data-rise],[data-depth]')];
export const story = { root, y: 0, on: true, gliding: false, onSection: null, onScroll: null };
let items = [], tops = [], current = null, tween = null;

export function measure() {
  if (!story.on) return; const at = root.scrollTop, max = root.scrollHeight - win.h, box = (e) => { const r = e.getBoundingClientRect(); return { top: r.top + at, h: r.height }; };
  items.forEach((i) => { i.el.style.transform = ''; }); tops = sections.map((el) => { const top = box(el).top; return { name: el.dataset.section, top, land: 'end' in el.dataset ? max : top }; }); // land: where a link to it arrives
  items = reduced ? [] : targets.filter((el) => el.offsetParent).map((el) => { const { top, h } = box(el), from = top - win.h; return { el, h, mid: top + h / 2, from, to: Math.max(from + 1, Math.min(top - win.h * .4, max)), rise: +el.dataset.rise || 0, depth: +el.dataset.depth || 0 }; });
  findStops(); paint();
}
function paint() {
  const { y } = story; first.style.opacity = clamp(1 - y / (win.h * .6)); if (reduced) return;
  first.style.transform = `translateY(${y * .3}px) scale(${1 - .12 * clamp(y / win.h)})`; // the opening sinks back while the companies rise over it
  for (const i of items) {
    if (y < i.from - win.h * .3 || y > i.mid + i.h / 2 + win.h * .3) continue;
    const p = ease(clamp((y - i.from) / (i.to - i.from))), off = i.mid - y - win.h / 2;
    i.el.style.transform = `translateY(${(1 - p) * i.rise + off * i.depth * (win.w < 768 ? .4 : 1)}px) scale(${.93 + .07 * p})`;
  }
}
export const walk = () => { const a = tops[1]?.top || 1, b = (tops[2]?.top || 2) - win.h * .45, y = story.y; return y < a ? y / a : 1 + clamp((y - a) / (b - a)); }; // 0 opening, 1 companies, 2 the lab
export const sectionAt = (y = root.scrollTop) => tops.reduce((a, s) => (s.top <= y + win.h * .45 ? s.name : a), tops[0]?.name);
updaters.add((dt) => {
  if (!story.on) return; const y = root.scrollTop, d = y - story.y;
  if (Math.abs(d) > .1) { story.y = reduced ? y : story.y + d * (1 - Math.exp(-dt * 10)); paint(); }
  const s = sectionAt(y); if (!story.gliding && s !== current) { current = s; story.onSection?.(s); }
});
root.addEventListener('scroll', () => story.onScroll?.(), { passive: true });
const stop = () => { if (!tween) return; tween.kill(); tween = null; story.gliding = false; gsap.to(root, { opacity: 1, duration: .2 }); };
['wheel', 'touchstart'].forEach((e) => root.addEventListener(e, stop, { passive: true })); addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) stop(); });

// Stops: the scroll goes from one thing to the next and clicks in there: opening, heading, each company, each step of Memory, each row of work, the logos, the end.
// They are the section tops, every [data-stop] (centred, one stop per row) and whatever `catches` adds. A small push only leans; a real one moves exactly one stop.
export const catches = []; const GIVE = 40, box = document.createElement('div'); box.className = 'stops'; box.setAttribute('aria-hidden', 'true'); root.append(box); // GIVE: wheel travel needed to let go, in px
let stops = [], snap = null, goal = 0, push = 0, felt = 0, size = 0, ready = 0, calm = true, here = 0;
function findStops() {
  const at = root.scrollTop, max = root.scrollHeight - win.h, all = tops.map((s) => s.land);
  root.querySelectorAll('[data-stop]').forEach((el) => { const r = el.getBoundingClientRect(); if (r.height) all.push(r.height > win.h * .9 ? r.top + at - win.h * .06 : r.top + at + r.height / 2 - win.h / 2); }); catches.forEach((f) => all.push(...f()));
  stops = all.map((y) => Math.round(Math.min(max, Math.max(0, y)))).sort((a, b) => a - b).filter((y, i, l) => !i || y - l[i - 1] > 0).reduce((l, y) => (l.length && y - l.at(-1) < win.h * .22 ? l : [...l, y]), []);
  if (stops.length && max - stops.at(-1) < win.h * .22) stops[stops.length - 1] = max; box.innerHTML = stops.map((y) => `<i style="top:${y}px"></i>`).join('');
}
const closest = (y) => stops.reduce((a, s, k) => (Math.abs(s - y) < Math.abs(stops[a] - y) ? k : a), 0), tick = () => navigator.vibrate?.(8); // a small tap, on phones that allow it
function snapTo(y) {
  snap?.kill(); push = 0; goal = y; calm = false; ready = performance.now(); const v = { y: root.scrollTop }, far = Math.abs(y - v.y) / win.h;
  snap = gsap.to(v, { y, duration: Math.min(1.5, .62 + far * .34), ease: far > 1.3 ? 'power2.inOut' : 'power3.out', onUpdate: () => { root.scrollTop = v.y; }, onComplete: () => { snap = null; tick(); } });
}
function nudge(dir) { const y = snap ? goal : root.scrollTop, to = dir > 0 ? stops.find((s) => s > y + 4) : stops.findLast((s) => s < y - 4); if (to === undefined) return false; snapTo(to); return true; }
function held(d) { // every bit of wheel ends here: it adds up until it is enough for one stop
  const t = performance.now(), gap = t - felt, grew = Math.abs(d) > size * 1.6 + 8; felt = t; size = Math.abs(d); if (snap && snap.progress() < .45) return;
  if (!calm) { if (gap > 140 || (grew && t > ready + 350)) calm = true; else return; } // what is left of the last flick
  push += d; if (Math.abs(push) < GIVE) return; const dir = Math.sign(push); push = 0; nudge(dir);
}
addEventListener('keydown', (e) => {
  const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!dir || reduced || !story.on || story.root.inert || e.metaKey || e.altKey || e.ctrlKey || (e.key === ' ' && e.target.closest?.('a,button'))) return;
  e.preventDefault(); if (!e.repeat || !snap) nudge(dir);
});
// A finger scrolls natively; there the browser's own snap points do the catching (.stops in the CSS). `here` gives the small tap as each stop is reached.
root.addEventListener('touchstart', () => { snap?.kill(); snap = null; root.classList.add('touch'); }, { passive: true });
// Left between two stops by anything else (the scrollbar, a new window size), the page settles into the nearer one.
let down = false, rest = 0, rested = 0; addEventListener('pointerdown', () => { down = true; }, true); ['pointerup', 'pointercancel', 'blur'].forEach((e) => addEventListener(e, () => { down = false; }, true));
updaters.add((dt) => {
  if (!story.on || reduced || !stops.length) return; const y = root.scrollTop;
  if (root.classList.contains('touch')) { const k = closest(y); if (k !== here && Math.abs(stops[k] - y) < 6) { here = k; tick(); } return; }
  if (push && performance.now() - felt > 160) push = 0; const k = closest(y); if (!snap) here = k;
  if (snap || tween || down || Math.abs(stops[k] - y) < 3 || Math.abs(y - rested) > 1) { rest = 0; rested = y; return; } if ((rest += dt) > .22) { rest = 0; snapTo(stops[k]); }
});

// The wheel is applied here, not by the browser, so the pictures (canvas) and the words (page) move in the same frame.
root.addEventListener('wheel', (e) => { if (e.ctrlKey || reduced || !story.on) return; e.preventDefault(); root.classList.remove('touch'); const d = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? win.h : 1); if (d) held(d); }, { passive: false });

export const jump = (name) => { root.scrollTop = story.y = tops.find((s) => s.name === name).land; current = name; paint(); };
export const goTo = (y) => glide(null, y);
// Neighbours are reached by travelling; anything further away dips through black, so nobody sits through a long ride.
export function glide(name, y = tops.find((s) => s.name === name).land) {
  stop(); push = 0; snap?.kill(); snap = null; root.classList.remove('touch'); root.focus({ preventScroll: true }); if (name) current = name; const d = Math.abs(y - root.scrollTop); if (d < 2) return; if (reduced) { root.scrollTop = y; return; }
  story.gliding = true; const end = () => { tween = null; story.gliding = false; }, v = { y: root.scrollTop };
  if (d < win.h * 2.5) tween = gsap.to(v, { y, duration: name ? 1.5 : .8, ease: 'power3.inOut', onUpdate: () => { root.scrollTop = v.y; }, onComplete: end });
  else tween = gsap.timeline({ onComplete: end }).to(root, { opacity: 0, duration: .3, ease: 'power2.in' }).call(() => { root.scrollTop = story.y = Math.max(0, y - (y > v.y ? 140 : -140)); v.y = root.scrollTop; paint(); }).to(root, { opacity: 1, duration: .6, ease: 'power2.out' }).to(v, { y, duration: .9, ease: 'expo.out', onUpdate: () => { root.scrollTop = v.y; } }, '<');
}
// Keep the reader's place when the layout changes under them: a new window width, a turned phone, or fonts and pictures arriving after the page opened somewhere.
let place = null, width = 0, landed = null;
const spot = () => { const y = root.scrollTop, i = tops.reduce((a, s, k) => (s.top <= y + 1 ? k : a), 0), next = tops[i + 1]?.top ?? root.scrollHeight; return { i, f: (y - tops[i].top) / Math.max(1, next - tops[i].top) }; };
updaters.add(() => { if (story.on && tops.length && width === root.clientWidth) place = spot(); });
export const land = (name) => { landed = name; }; // the section the page was opened at: it is held there until the first touch, wheel, key or link
['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange'].forEach((e) => addEventListener(e, () => { landed = null; }, { passive: true, capture: true }));
function reflow() {
  if (!story.on) return; const turned = width && width !== root.clientWidth, keep = place; measure(); width = root.clientWidth;
  if (landed) jump(landed); else if (turned && keep) { const t = tops[keep.i].top, next = tops[keep.i + 1]?.top ?? root.scrollHeight; root.scrollTop = story.y = t + keep.f * (next - t); paint(); }
}
addEventListener('resize', () => requestAnimationFrame(reflow)); const seen = new ResizeObserver(() => requestAnimationFrame(reflow)); sections.forEach((s) => seen.observe(s));
