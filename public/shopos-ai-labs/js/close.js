// The end of the scroll: you walk out through an arch, and a domed pavilion stands across the water, at this hour in Bengaluru.
// The pictures are photo-real stills made in Sloosh (img/end, listed in content.js). ?hour=6.5 shows another time of day.
import { win, reduced } from './stage.js';
import { close, brand } from './content.js';
import { breeze } from './breeze.js';
const root = document.querySelector('#contact'), story = document.querySelector('#story'), clamp = (v) => Math.min(1, Math.max(0, v)), asked = parseFloat(new URLSearchParams(location.search).get('hour'));
const mail = (s) => `mailto:${brand.email}?subject=${encodeURIComponent(s)}`;
root.innerHTML = `<div class="close-pin"><img class="close-view" alt="" decoding="async"><canvas class="close-view" aria-hidden="true"></canvas><p class="close-top">${close.city} <time></time> <svg viewBox="0 0 16 16" aria-hidden="true"><path class="sun" d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M13 3l-1.4 1.4M4.4 11.6 3 13"/><circle class="sun" cx="8" cy="8" r="2.6"/><path class="moon" d="M12.6 10A5.4 5.4 0 0 1 6 3.4 5.4 5.4 0 1 0 12.6 10z"/></svg></p>
  <h2>${close.title.split(/(?<=[.?]) /).map((t) => `<span>${t}</span>`).join(' ')}</h2><p class="close-ways">${close.ways.map((w) => `<a href="${mail(w.subject)}">${w.ask}</a>`).join('')}</p></div>`;
const pin = root.firstElementChild, view = pin.querySelector('img'), clock = pin.querySelector('time'), air = pin.querySelector('canvas'), words = [...pin.children].slice(2); let wind; // the photo, and the same photo with air in it

// The picture for the hour. A time of day without its own picture yet falls back to day.
const part = (h) => (h < 5 || h >= 19 ? 'night' : h < 7.5 ? 'dawn' : h < 17 ? 'day' : 'dusk');
let last = '', shown = '';
const paint = (h) => { const src = close.pictures[part(h)] || close.pictures.day; if (src !== shown) { shown = src; view.src = src; } };
const city = new Intl.DateTimeFormat('en-GB', { timeZone: close.zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const hourNow = () => { const [H, M] = city.format(new Date()).split(':').map(Number); return asked >= 0 && asked < 24 ? asked : H + M / 60; };
if (/^#\/?contact$/.test(location.hash)) paint(hourNow()); else addEventListener('load', () => setTimeout(() => paint(hourNow()), 2500)); // fetched early, so it is there when the arch opens
export const outside = { on: false }; // true once the scene fills the screen: the header turns white over it
export function showEnd(time) { // every frame, but it returns at once unless the end is near
  const r = root.getBoundingClientRect(); outside.on = false; story.classList.toggle('end', r.height > 0 && r.top <= 0); if (!r.height || r.top > win.h * 3 || r.bottom < 0) return;
  const room = r.height - win.h, p = reduced || room < 10 ? 1 : clamp((win.h * .75 - r.top) / (win.h * .75 + room * .8)), k = p * p * (3 - 2 * p); outside.on = p > .93; // the arch opens until it is the screen
  const x = win.w * (win.w < 768 ? .2 : .37) * (1 - k), y = win.h * .2 * (1 - k), R = (win.w / 2 - x) * (1 - k ** 6); pin.style.clipPath = p === 1 ? 'none' : `inset(${y}px ${x}px 0 ${x}px round ${R}px ${R}px 0 0)`;
  const t = clamp((p - .72) / .28); words.forEach((e) => { e.style.opacity = t; e.style.visibility = t ? 'visible' : 'hidden'; });
  const hour = hourNow(), h = Math.floor(hour), text = `${h % 12 || 12}:${String(Math.round((hour - h) * 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  if (text !== last) { last = text; clock.textContent = text; pin.classList.toggle('night', hour < 6 || hour >= 18.25); }
  paint(hour);
  if (reduced) return; view.style.transform = air.style.transform = `scale(${1.1 - .1 * k})`; // the view settles as the arch opens
  if (wind === undefined) wind = breeze(air); if (wind) { wind.show(shown); if (r.top < win.h) wind.draw(time); }
}
