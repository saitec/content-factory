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
  paint();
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

// Catches: places where the scroll clicks in and holds (the steps of Brand Memory). Each entry returns one row of scroll positions.
// A small push only leans on the page and springs back; a real one moves exactly one place. Past the last place the page scrolls freely again.
export const catches = []; const GIVE = 55; // wheel travel needed to let go, in px
let snap = null, push = 0, felt = 0, size = 0, ready = 0, calm = true, out = 0; story.push = 0;
const rows = () => catches.map((f) => f()), rowAt = (y) => rows().find((r) => y >= r[0] - 2 && y <= r.at(-1) + 2);
const caught = () => { left = 0; push = 0; calm = false; ready = performance.now(); };
function snapTo(y) { snap?.kill(); left = 0; push = 0; const v = { y: root.scrollTop }; snap = gsap.to(v, { y, duration: .6, ease: 'power3.out', onUpdate: () => { root.scrollTop = v.y; }, onComplete: () => { snap = null; caught(); } }); }
function nudge(row, dir) { const y = root.scrollTop, i = row.reduce((a, s, k) => (Math.abs(s - y) < Math.abs(row[a] - y) ? k : a), 0), to = row[i + dir]; if (to === undefined) return false; snapTo(to); return true; }
function held(d) { // true: the catch takes this bit of wheel
  const t = performance.now(), gap = t - felt, grew = Math.abs(d) > size * 1.6 + 8; felt = t; size = Math.abs(d); if (snap) return true;
  const row = rowAt(root.scrollTop); if (!row) { out = 0; return false; } if (out && Math.sign(d) === out) return false; out = 0;
  if (!calm) { if (gap > 140 || (grew && t > ready + 150) || t > ready + 900) calm = true; else return true; } // what is left of the last flick
  push += d; if (Math.abs(push) < GIVE) return true;
  const dir = Math.sign(push); push = 0; if (nudge(row, dir)) return true; out = dir; return false;
}
addEventListener('keydown', (e) => {
  const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!dir || reduced || !story.on || story.root.inert || e.metaKey || e.altKey || e.ctrlKey || (e.key === ' ' && e.target.closest?.('a,button'))) return;
  const row = rowAt(root.scrollTop); if (row && (snap || nudge(row, dir))) e.preventDefault();
});
// A finger scrolls natively; there the browser's own snap points do the catching (.snap in the CSS).
root.addEventListener('touchstart', () => { snap?.kill(); snap = null; root.classList.add('touch'); }, { passive: true });

// The wheel is applied here, not by the browser, so the pictures (canvas) and the words (page) move in the same frame.
let left = 0, pos = 0;
root.addEventListener('wheel', (e) => { if (e.ctrlKey || reduced || !story.on) return; e.preventDefault(); root.classList.remove('touch'); const d = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? win.h : 1); if (d && !held(d)) left += d; }, { passive: false });
updaters.add((dt) => {
  if (push && performance.now() - felt > 110) push = Math.abs(push) < .5 ? 0 : push * Math.exp(-dt * 11); story.push += (push - story.push) * (1 - Math.exp(-dt * 18)); if (Math.abs(story.push) < .05) story.push = 0;
  if (!left) return; const step = Math.abs(left) < 1 ? left : left * (1 - Math.exp(-dt * 22)); left -= step; const was = Math.abs(root.scrollTop - pos) > 2 ? root.scrollTop : pos; pos = was + step;
  for (const r of rows()) { const a = r[0], b = r.at(-1), stop = was < a - 2 && pos >= a ? a : was > b + 2 && pos <= b ? b : null; if (stop !== null) { pos = stop; caught(); break; } } // arriving from outside: held at the first place
  root.scrollTop = pos;
});

export const jump = (name) => { root.scrollTop = story.y = tops.find((s) => s.name === name).land; current = name; paint(); };
export const goTo = (y) => glide(null, y);
// Neighbours are reached by travelling; anything further away dips through black, so nobody sits through a long ride.
export function glide(name, y = tops.find((s) => s.name === name).land) {
  stop(); left = 0; push = 0; snap?.kill(); snap = null; root.classList.remove('touch'); root.focus({ preventScroll: true }); if (name) current = name; const d = Math.abs(y - root.scrollTop); if (d < 2) return; if (reduced) { root.scrollTop = y; return; }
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
