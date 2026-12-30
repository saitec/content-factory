// The companies go by sideways: the screen holds still while the scroll moves the row. The heading comes first (on a phone it stays above the row), then each company is one stop.
// Scrolling down, swiping sideways, arrow keys and tabbing all move the same number: the scroll position. With reduced motion the companies are an ordinary list.
import { win, calm, updaters } from './stage.js';
import { story, goTo, catches } from './story.js';
const sec = document.querySelector('#companies'), row = sec.querySelector('.cards'), head = sec.querySelector('.side-head'), cards = [...row.children], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let top = 0, room = 1, xs = [0], phone = false, drawn = null; // xs: where the row stands at each stop
function size() {
  phone = win.w < 768; top = sec.getBoundingClientRect().top + story.root.scrollTop; room = Math.max(1, sec.offsetHeight - sec.firstElementChild.offsetHeight);
  const at = cards.map((c) => win.w / 2 - c.offsetLeft - c.offsetWidth / 2); xs = phone ? at : [0, ...at]; drawn = null; draw();
}
const stop = (i) => top + room / (xs.length - 1) * i, of = (card) => cards.indexOf(card) + (phone ? 0 : 1);
export const along = (y) => clamp((y - top) / room); // 0 to 1 through the row
export const held = (y) => clamp(y - top, 0, room); // how much of the scroll went sideways, in px
function draw() {
  const p = along(story.root.scrollTop) * (xs.length - 1), i = Math.min(xs.length - 2, Math.floor(p)), x = xs[i] + (xs[i + 1] - xs[i]) * (p - i); if (x === drawn) return; drawn = x;
  row.style.transform = `translate3d(${x}px,0,0)`; head.style.transform = phone ? '' : `translate3d(${x}px,0,0)`; head.style.opacity = phone ? '' : clamp(1.25 - p * 1.7); // gone by the time the first company stands in the middle
}
if (!calm) {
  catches.push(() => { size(); return xs.map((_, i) => stop(i)); }); updaters.add(() => { if (story.on) draw(); });
  story.sideways = () => { const y = story.root.scrollTop; return y > top - 2 && y < top + room + 2 ? { from: top, to: top + room, pace: room / Math.abs(xs.at(-1) - xs[0]) } : null; }; // pace: scroll for each px the row moves
  cards.forEach((c) => {
    c.addEventListener('click', (e) => { const r = c.getBoundingClientRect(); if (Math.abs(r.left + r.width / 2 - win.w / 2) > r.width / 2) { e.preventDefault(); goTo(stop(of(c))); } }); // one that only looks in from the side comes to the middle first
    c.addEventListener('focus', () => { if (c.matches(':focus-visible')) goTo(stop(of(c))); });
  });
}
