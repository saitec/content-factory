// The end of the scroll: an arch opens onto a meadow, where an escalator climbs into a cloud.
// The picture is a photo-real still made in Sloosh (listed in content.js, prepared by tools/ending/sky.py).
import { win, calm as reduced, plain } from './stage.js';
import { close } from './content.js'; import { button } from './heading.js';
import { breeze } from './breeze.js';
const root = document.querySelector('#contact'), story = document.querySelector('#story'), clamp = (v) => Math.min(1, Math.max(0, v));
root.innerHTML = `<div class="close-pin"><img class="close-view" alt="" decoding="async"><canvas class="close-view" aria-hidden="true"></canvas>
  <h2>${close.title.map((t) => `<span>${t}</span>`).join(' ')}</h2><div class="close-ways"><nav aria-label="Get in touch">${close.ways.map((w) => button(w)).join('')}</nav></div></div>`;
const pin = root.firstElementChild, view = pin.querySelector('img'), air = pin.querySelector('canvas'), words = [...pin.children].slice(2); let wind; // the photo, and the same photo with air in it
const paint = () => { if (!view.src) view.src = close.picture; };
if (/^#\/?contact$/.test(location.hash)) paint(); else addEventListener('load', () => setTimeout(paint, 2500)); // fetched early, so it is there when the arch opens
export const outside = { on: false }; // true once the scene fills the screen: the header turns white over it
export function showEnd(time) { // every frame, but it returns at once unless the end is near
  const r = root.getBoundingClientRect(); outside.on = false; story.classList.toggle('end', r.height > 0 && r.top <= 1); if (!r.height || r.top > win.h * 3 || r.bottom < 0) return;
  const room = r.height - win.h, p = reduced || room < 10 ? 1 : clamp((win.h * .75 - r.top) / (win.h * .75 + room * .8)), k = p * p * (3 - 2 * p); outside.on = p > .93; // the arch opens until it is the screen
  const x = win.w * (win.w < 768 ? .2 : .37) * (1 - k), y = win.h * .2 * (1 - k), R = (win.w / 2 - x) * (1 - k ** 6); pin.style.clipPath = p === 1 ? 'none' : `inset(${y}px ${x}px 0 ${x}px round ${R}px ${R}px 0 0)`;
  const t = clamp((p - .72) / .28); words.forEach((e) => { e.style.opacity = t; e.style.visibility = t ? 'visible' : 'hidden'; });
  paint();
  if (reduced) return; view.style.transform = air.style.transform = `scale(${1.1 - .1 * k})`; // the view settles as the arch opens
  if (wind === undefined) wind = plain ? null : breeze(air); if (wind) { wind.show(close.picture); if (r.top < win.h) wind.draw(time); }
}
