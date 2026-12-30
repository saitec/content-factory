// The site is one long scroll: opening, companies, lab, work, contact. It runs both ways,
// by wheel, finger or keyboard. This file adds the depth: every move below is tied to the scroll position, so it plays backwards on the way up.
import { win, calm as reduced, updaters } from './stage.js';
const gsap = window.gsap, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (p) => 1 - (1 - p) ** 3;
const root = document.querySelector('#story'), first = root.querySelector('.load-in');
const sections = [...root.querySelectorAll('[data-section]')], targets = [...root.querySelectorAll('[data-rise],[data-depth]')];
export const story = { root, y: 0, on: true, gliding: false, onSection: null, onScroll: null, sideways: null }; // sideways: set by sideways.js, for the stretch of the scroll that moves things sideways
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
addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) stop(); });

// Stops: the scroll goes from one thing to the next and clicks in there: opening, heading, each company, each step of Memory, each row of work, the end.
// They are the section tops, every [data-stop] (centred, one stop per row) and whatever `catches` adds.
// The rule: whatever the hand does, the page moves. A flick or a swipe goes one stop; scrolling on and on goes stop after stop. Only the glide a trackpad adds after the fingers have left is ignored.
export const catches = []; const GIVE = 30, BUSY = .45; // GIVE: wheel travel that lets go of a stop, in px (until then the page leans with the hand) | BUSY: how much of a move plays before the same push can start the next one
let stops = [], snap = null, goal = 0, way = 0;
function findStops() {
  const at = root.scrollTop, max = root.scrollHeight - win.h, all = tops.map((s) => s.land);
  root.querySelectorAll('[data-stop]').forEach((el) => { const r = el.getBoundingClientRect(); if (r.height) all.push(r.height > win.h * .9 ? r.top + at - win.h * .06 : r.top + at + r.height / 2 - win.h / 2); }); catches.forEach((f) => all.push(...f()));
  stops = all.map((y) => Math.round(Math.min(max, Math.max(0, y)))).sort((a, b) => a - b).reduce((l, y) => (l.length && y - l.at(-1) < win.h * .22 ? l : [...l, y]), []);
  if (stops.length && max - stops.at(-1) < win.h * .22) stops[stops.length - 1] = max; story.stops = stops;
}
const closest = (y) => stops.reduce((a, s) => (Math.abs(s - y) < Math.abs(a - y) ? s : a), stops[0]), tick = () => navigator.vibrate?.(8); // a small tap, on phones that allow it
function snapTo(y) {
  snap?.kill(); goal = y; const v = { y: root.scrollTop }, far = Math.abs(y - v.y) / win.h; way = Math.sign(y - v.y);
  snap = gsap.to(v, { y, duration: Math.min(1.5, .62 + far * .34), ease: far > 1.3 ? 'power2.inOut' : 'power3.out', onUpdate: () => { root.scrollTop = v.y; }, onComplete: () => { snap = null; tick(); } });
}
// The next stop in a direction, counted from `from`; a stop only just passed on the way still counts.
function nudge(dir, from = snap ? goal : root.scrollTop, only = null) { // only: a sideways push stays within the row
  const y = root.scrollTop, near = win.h * .15, to = dir > 0 ? stops.find((s) => s > from + 4 && s > y - near) : stops.findLast((s) => s < from - 4 && s < y + near);
  if (to !== undefined && (!only || (to > only.from - 4 && to < only.to + 4))) snapTo(to);
}
const mine = (e) => story.on && !root.inert && !e.target.closest?.('.menu,#shade,dialog'); // anywhere on the page counts, the header too
addEventListener('keydown', (e) => {
  const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!dir || reduced || !mine(e) || e.metaKey || e.altKey || e.ctrlKey || (e.key === ' ' && e.target.closest?.('a,button'))) return;
  e.preventDefault(); if (!e.repeat || !snap || snap.progress() > BUSY) nudge(dir);
});

// The wheel is applied here, not by the browser, so the pictures (canvas) and the words (page) move in the same frame.
let push = 0, felt = 0, last = 0, count = 0, fresh = true, flat = null, past = []; // push: travel not yet spent | fresh: this push began after a pause or a turn, so it is surely the hand | past: the last moments, [time, size]
// Hand or glide? A glide only gets weaker. A hand keeps its pace or speeds up. So: the travel of the last 150 ms against the 150 ms before it.
const HALF = 150, sum = (l) => l.reduce((a, p) => a + p[1], 0);
function hand(t) { if (fresh) return true; if (!past.length || t - past[0][0] < HALF * 1.8) return false; const now = past.filter((p) => t - p[0] < HALF); return sum(now) >= sum(past.slice(0, past.length - now.length)) * .86; }
addEventListener('wheel', (e) => {
  if (e.ctrlKey || !mine(e)) return; const side = Math.abs(e.deltaX) > Math.abs(e.deltaY) && story.sideways?.(); let d = (side ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? win.h : 1); if (!d) return; flat = side || null; // flat: a sideways push, where things go sideways
  if (reduced) { if (!root.contains(e.target)) root.scrollTop += d; return; } e.preventDefault();
  const t = e.timeStamp, dir = Math.sign(d), pause = t - felt > 120, turned = dir !== last; if (turned && !pause && Math.abs(d) < 2) return; // a tremble
  if (pause || turned) { fresh = true; push = 0; count = 0; past = []; } felt = t; last = dir; count++; past = past.filter((p) => t - p[0] < HALF * 2); past.push([t, Math.abs(d)]);
  const w = Math.abs((flat ? e.wheelDeltaX : e.wheelDeltaY) || 0), click = w >= 120 && w % 120 === 0 && Math.abs(w - 3 * Math.abs(d)) > 1; if (click) d = dir * GIVE; // one click of a mouse wheel (a trackpad reports exactly 3 to 1) is a whole push, however small the browser says it is
  if (!click && !hand(t)) { push = 0; return; } if (tween) stop(); if (snap && !fresh && dir === way && snap.progress() < BUSY) return;
  push += d; if (Math.abs(push) >= GIVE) { push = 0; fresh = false; nudge(dir, undefined, flat); } else if (!snap) root.scrollTop = flat ? Math.min(flat.to, Math.max(flat.from, root.scrollTop + d)) : root.scrollTop + d;
}, { passive: false });

// A finger: the page follows it, and goes on to the next stop when it lets go. Never back, unless it hardly moved.
let touch = null;
addEventListener('touchstart', (e) => { touch = null; if (reduced || !mine(e) || e.touches.length > 1) return; const p = e.touches[0]; touch = { x: p.clientX, y: p.clientY, top: 0, lead: 0, from: 0, d: 0, on: false, flat: null }; }, { passive: true });
addEventListener('touchmove', (e) => {
  if (!touch) return; if (e.touches.length > 1) { touch = null; return; } const p = e.touches[0]; let d = touch.flat ? (touch.x - p.clientX) * touch.flat.pace : touch.y - p.clientY;
  if (!touch.on) { if (Math.hypot(d, touch.x - p.clientX) < 6) return; if (Math.abs(d) < Math.abs(touch.x - p.clientX)) { touch.flat = story.sideways?.() || null; if (!touch.flat) { touch = null; return; } d = (touch.x - p.clientX) * touch.flat.pace; } touch.on = true; touch.from = snap ? goal : root.scrollTop; stop(); snap?.kill(); snap = null; touch.top = root.scrollTop; touch.lead = d; }
  if (e.cancelable) e.preventDefault(); touch.d = d; const to = touch.top + d - touch.lead; root.scrollTop = touch.flat ? Math.min(touch.flat.to, Math.max(touch.flat.from, to)) : to; // the page moves with the finger from where it was caught
}, { passive: false });
['touchend', 'touchcancel'].forEach((n) => addEventListener(n, () => { const t = touch; touch = null; if (!t?.on) return; if (Math.abs(t.d) > 14) nudge(Math.sign(t.d), t.from, t.flat); else snapTo(closest(root.scrollTop)); }));

// Left between two stops by anything else (the scrollbar, a new window size), the page settles into the nearer one.
let down = false, rest = 0, rested = 0; addEventListener('pointerdown', () => { down = true; }, true); ['pointerup', 'pointercancel', 'blur'].forEach((e) => addEventListener(e, () => { down = false; }, true));
updaters.add((dt) => {
  if (!story.on || reduced || !stops.length) return; const y = root.scrollTop;
  if (push && performance.now() - felt > 130) { const p = push; push = 0; if (fresh && (Math.abs(p) >= 8 || (count === 1 && Math.abs(p) >= 3))) { fresh = false; nudge(Math.sign(p), undefined, flat); } } // a gentle push still goes on
  if (snap || tween || down || push || touch || Math.abs(closest(y) - y) < 1 || Math.abs(y - rested) > 1) { rest = 0; rested = y; return; } if ((rest += dt) > .22) { rest = 0; snapTo(closest(y)); }
});

export const jump = (name) => { root.scrollTop = story.y = tops.find((s) => s.name === name).land; current = name; paint(); };
export const goTo = (y) => glide(null, y);
// Neighbours are reached by travelling; anything further away dips through black, so nobody sits through a long ride.
export function glide(name, y = tops.find((s) => s.name === name).land) {
  stop(); push = 0; fresh = false; snap?.kill(); snap = null; root.focus({ preventScroll: true }); if (name) current = name; const d = Math.abs(y - root.scrollTop); if (d < 2) return; if (reduced) { root.scrollTop = y; return; }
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
