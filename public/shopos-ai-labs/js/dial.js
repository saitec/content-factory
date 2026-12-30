// The Memory dial. The names ride one big wheel; the chip beside them (recall.js) is built from the same number (`at`), so they always move together.
// The scroll sets that number (main.js); dragging the dial or pressing a name moves the scroll. One name is sharp, its neighbours are soft.
import { win, calm as reduced, updaters } from './stage.js';
import { story, goTo, catches } from './story.js';
import { dial } from './content.js';
import { recall } from './recall.js';
const $ = (s) => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), items = dial, N = items.length;

const STEP = 18, HOLD = .24, SOFT = 5; // degrees between two names; how long each stays put; blur of the neighbours in px
const sec = $('#dial'), pin = $('.dial-pin'), rows = [...$('#dial-names').children], btns = rows.map((r) => r.querySelector('button')), notes = rows.map((r) => r.lastElementChild), ticks = $('#dial-ticks'), label = $('.dial-label'), cards = [...$('#dial-cards').children], show = recall($('#dial-frame canvas'));
ticks.innerHTML = `<div>${Array.from({ length: (N + 3) * 8 + 1 }, (_, k) => k - 16).map((k) => `<i${k % 8 ? '' : ' class="on"'} style="transform:rotate(${k * STEP / 8}deg)"></i>`).join('')}</div>`;
const wheel = ticks.firstChild;

let at = 0, want = 0, still = 0, near = -1, drawn = null;
function draw() {
  if (drawn === at) return; drawn = at; const i = Math.round(at); wheel.style.transform = `rotate(${-at * STEP}deg)`; show.set(at); label.style.opacity = clamp((N - 1.15 - at) * 2.5); // the last name is the label itself
  rows.forEach((r, k) => { const d = k - at, a = Math.abs(d), b = Math.round(Math.min(a, 1.5) * SOFT * 2) / 2, s = btns[k].style; r.style.transform = `rotate(${d * STEP}deg)`; s.filter = b ? `blur(${b}px)` : 'none'; s.opacity = a <= 1 ? 1 - .76 * a : .24 * clamp(2 - a); notes[k].style.opacity = clamp(1 - a * 2.6); r.style.pointerEvents = a < 1.5 ? '' : 'none'; });
  if (i !== near) { near = i; cards.forEach((c, k) => c.classList.toggle('on', k === i)); btns.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); notes[k].setAttribute('aria-hidden', k !== i); }); }
}
export const span = () => { const top = sec.getBoundingClientRect().top + story.root.scrollTop; return { top, room: sec.offsetHeight - win.h }; };
export function turn(p) { // p: 0 to 1 through the section
  const raw = clamp(p * N - .5, 0, N - 1), i = Math.floor(raw), t = clamp((raw - i - HOLD) / (1 - 2 * HOLD));
  want = i + t * t * (3 - 2 * t); still = 0; if (reduced) at = want = Math.round(raw); draw();
}
updaters.add((dt) => {
  if (!story.on || reduced) return; still += dt; const goal = still > .22 && !drag ? Math.round(want) : want; // left between two, it clicks into the nearer one
  if (at === goal) return; at += (goal - at) * (1 - Math.exp(-dt * (still > .22 ? 5 : 12))); if (Math.abs(goal - at) < .0006) at = goal; draw();
});
new IntersectionObserver(([e]) => { show.run(e.isIntersecting); }, { rootMargin: '10% 0px' }).observe($('#dial-frame'));

// Turn it by hand (mouse or pen; a finger already scrolls).
let drag = null, moved = false; const centre = (i) => { const { top, room } = span(); return top + room / N * (i + .5); };
catches.push(() => items.map((_, i) => centre(i))); // each name is a stop of the scroll
btns.forEach((b, i) => { b.onclick = () => { if (!moved) goTo(centre(i)); }; b.addEventListener('focus', () => { if (b.matches(':focus-visible')) goTo(centre(i)); }); });
pin.addEventListener('pointerdown', (e) => { moved = false; const { top, room } = span(), y = story.root.scrollTop; if (e.pointerType === 'touch' || e.button || y < top - 2 || y > top + room + 2) return; drag = { y: e.clientY, top: y }; });
addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientY - drag.y; if (!moved && Math.abs(d) < 5) return; moved = true; pin.classList.add('held'); still = 0; story.root.scrollTop = clamp(drag.top - d * span().room / N / (win.h * .34), centre(0), centre(N - 1)); });
const drop = () => { if (!drag) return; drag = null; pin.classList.remove('held'); if (moved) { goTo(centre(Math.round(want))); setTimeout(() => { moved = false; }); } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
draw();
