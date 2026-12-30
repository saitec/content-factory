// The companies, one after the other down the middle. cloth.js draws the pictures moving.
import { projects } from './content.js'; import { heading } from './heading.js'; import { plain, films } from './stage.js';
document.querySelector('#companies').innerHTML = `${heading('companies')}
  <div class="cards">${projects.map((p) => `<a class="card ${p.slug}" href="${p.at}" data-stop data-rise="90"><figure>${plain && films && p.moving ? `<video src="${p.moving}" poster="${p.visual}" muted loop playsinline preload="none" aria-hidden="true"></video>` : `<img src="${p.visual}" alt="" decoding="async">`}</figure><h2>${p.title}</h2><p>${p.kind}</p></a>`).join('')}</div>`;
if (plain && films) { const see = new IntersectionObserver((l) => l.forEach(({ target: v, isIntersecting: on }) => (on ? v.play().catch(() => {}) : v.pause()))); document.querySelectorAll('#companies video').forEach((v) => { v.muted = true; see.observe(v); }); } // no cloth to draw them on: they play as they are
