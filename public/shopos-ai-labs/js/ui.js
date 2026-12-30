import { win, mouse, isTouch, updaters, reduced, stage } from './stage.js';
import { brand, menu as links, more } from './content.js';
import { story } from './story.js'; import { createMark } from './mark.js'; import { createHall } from './hall.js';
const gsap = window.gsap, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const chars = (t, c) => [...t].map((x) => `<span class="${c}">${x}</span>`).join('');

// ---------- cursor: a ring that lags, stretches with speed, and becomes a pill around nav items
export const cursor = { scale: 1 };
if (!isTouch) {
  const el = $('#cursor'), ring = el.firstElementChild, p = { x: win.w / 2, y: win.h / 2 }; 
  updaters.add(() => { const t = mouse, dx = t.x - p.x, dy = t.y - p.y; p.x += dx * .2; p.y += dy * .2; const s = Math.min(Math.hypot(dx, dy) / 700, .35), a = Math.atan2(dy, dx) * 180 / Math.PI; el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${a}deg) scale(${1 + s},${1 - s})`; });
  document.addEventListener('pointerover', (e) => { cursor.hide(e.target.closest('a,button,.slider')); });
  addEventListener('pointerdown', () => gsap.to(ring, { scale: .8 * (cursor.hidden ? 0 : 1), duration: .2 })); addEventListener('pointerup', () => gsap.to(ring, { scale: cursor.hidden ? 0 : 1, duration: .2 }));
  cursor.hide = (v) => { v = !!v; if (v === cursor.hidden) return; cursor.hidden = v; gsap.to(ring, { scale: v ? 0 : 1, opacity: v ? 0 : 1, duration: .8, ease: 'expo.out' }); };
} else { cursor.hide = () => {}; $('#cursor').remove(); }

// ---------- static copy
$$('.brand-title').forEach((e) => { e.textContent = brand.headline; }); $('.brand-eyebrow').textContent = brand.eyebrow; $$('.brand-tag').forEach((e) => { e.innerHTML = brand.tagline.join(' <br>'); });
$$('[data-mail]').forEach((a) => { const m = brand[a.dataset.mail]; a.href = 'mailto:' + m; const s = $('span', a) || a; s.textContent = m; s.dataset.t = m; }); $('#phone').style.display = brand.phone ? '' : 'none'; $('#phone').textContent = brand.phone; $('#phone').href = 'tel:' + brand.phone.replace(/[^\d+]/g, ''); $('#socials').innerHTML = brand.socials.map(([s, to]) => `<a href="${to}" target="_blank" rel="noopener">${s}</a>`).join('');
// ---------- the menu behind the two dots
$('.menu nav').innerHTML = links.map(([href, name]) => `<a href="${href}"><span class="name">${name}</span></a>`).join('') + `<div class="more">${more.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}</div>`;
const items = $$('.menu nav a'), btn = $('.menu-btn'), menu = $('.menu'), quick = reduced ? .001 : 1; menu.inert = true;
gsap.set(menu, { xPercent: 100 }); gsap.set([items, '.menu footer'], { opacity: 0, x: reduced ? 0 : 40 });
const tl = gsap.timeline({ paused: true }).to(menu, { xPercent: 0, duration: .7 * quick, ease: 'expo.inOut' }, 0)
  .to(items, { opacity: 1, x: 0, duration: .6 * quick, stagger: .05 * quick, ease: 'expo.out' }, .3 * quick).to('.menu footer', { opacity: 1, x: 0, duration: .6 * quick, ease: 'expo.out' }, .55 * quick)
  .to('.menu-btn .dots', { opacity: 0, scale: 0, duration: .35 * quick, ease: 'expo.inOut' }, 0).to('.menu-btn .x', { rotate: 0, scale: 1, duration: .6 * quick, ease: 'expo.inOut' }, .05 * quick);
export const menuState = { open: false, onToggle: null };
export function toggleMenu(v = !menuState.open) { if (v === menuState.open) return; menuState.open = v; document.body.classList.toggle('menu-open', v); btn.setAttribute('aria-expanded', v); menu.inert = !v; $('#shade').hidden = !v; v ? tl.timeScale(1).play() : tl.timeScale(1.7).reverse(); menuState.onToggle?.(v); }
btn.onclick = () => toggleMenu(); $('#shade').onclick = () => toggleMenu(false); addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuState.open) { toggleMenu(false); btn.focus(); } });
btn.addEventListener('pointerenter', () => { if (!menuState.open) gsap.to('.menu-btn .dots', { rotate: '+=180', duration: .5, ease: 'expo.inOut' }); });
items.forEach((a) => { a.onclick = () => toggleMenu(false); });
export function setActive(route) { items.forEach((a) => { const on = a.getAttribute('href') === route; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); }

// ---------- opening: black screen, the flat logo slides out, turns once and slides back in; then the name, the text and the button.
// It is the first section of the scroll, so it is still there on the way back up, and the logo turns again when you return.
const mark = createMark($('.mark')); let hall = createHall($('.hall')); window.__mark = mark; // debug handle
const words = ['.brand-eyebrow', '.brand-title', '.brand-tag'], buttons = ['.enter']; gsap.set([...words, ...buttons], { autoAlpha: 0 });
const lift = () => { const h = hall; hall = null; stage.covered = false; gsap.to('.loader', { autoAlpha: 0, duration: reduced ? 0 : .8, ease: 'sine.inOut', onComplete: () => { h.dispose(); $('.loader').remove(); } }); };
export const loader = { waiting: false,
  enter() { if (!this.waiting) return; this.waiting = false; document.body.classList.remove('opening'); },
  async ready(home) {
    if (!home || new URLSearchParams(location.search).has('skip')) { mark.rest(); gsap.set([...words, '.enter'], { autoAlpha: 1 }); document.body.classList.remove('opening'); lift(); }
    else {
      stage.covered = true; if (reduced) { mark.rest(); gsap.set(words, { autoAlpha: 1 }); }
      else { await mark.appear(); await new Promise((r) => setTimeout(r, 120)); const at = mark.HIT - .3; // the words arrive just before it is seated
        await new Promise((ok) => { gsap.timeline().call(() => mark.jump(), null, 0).fromTo('.brand-eyebrow', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out' }, at).fromTo('.brand-title', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out' }, at + .12).fromTo('.brand-tag', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out' }, at + .24).call(ok, null, at + .5); }); }
      lift(); gsap.fromTo('.enter', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out' }); this.waiting = true;
    }
    $('.enter').onpointerenter = () => !reduced && mark.jump();
    let away = story.y > win.h; updaters.add(() => { mark.on = story.on && story.y < win.h; if (story.y > win.h * .9) away = true; else if (away && story.y < win.h * .35) { away = false; if (!reduced) mark.jump(); } });
  } };
