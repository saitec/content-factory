// A few pencil lines (chalk where the page is black), key words, and what starts things that play once they are seen.
import { calm } from './stage.js';
export const marked = (t) => t.split('*').map((p, i) => (i % 2 ? `<b class="key">${p}</b>` : p)).join(''); // *key words* stand out by being the brighter ones
const vars = (o) => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `--${k}:${v}`).join(';');
// A pencil note: three drawings side by side in one picture, shown in turn, so the line trembles. x, y: its middle, from the middle of what it lies on.
export const pencil = (name, { x = 0, y = 0, w = 4, only = '' } = {}) => `<span class="pencil ${only}" style="${vars({ x, y, w })}" data-see aria-hidden="true"><img src="img/sq/wall/${name}.webp" alt="" loading="lazy" decoding="async"></span>`;
export const tick = '<svg class="sign yes" viewBox="0 0 20 20" aria-hidden="true"><path d="M2.6 10.9C4.2 12.4 5.7 14.3 7 16.7 9.3 11.6 13 6.4 18.4 2.4"/></svg>';
// seen: once it has come into view (it is written, stuck on or marked then) | live: only while it is in view (so nothing trembles off screen)
export function watch(root) {
  const see = new IntersectionObserver((l) => l.forEach(({ target: e, isIntersecting: on }) => { e.classList.toggle('live', on && !calm); if (on) e.classList.add('seen'); if (e.dataset.doodle !== undefined) e.classList.toggle('drawn', on); }), { rootMargin: '0px 0px -14% 0px', threshold: .15 });
  root.querySelectorAll('[data-see],.beside').forEach((e) => see.observe(e));
}
