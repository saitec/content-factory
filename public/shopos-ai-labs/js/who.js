// Who we are: one sentence on the black, right after the opening. Its words light up one after another as it comes into view.
import { who } from './content.js'; import { button } from './heading.js';
let n = 0; const words = who.text.split('*').map((part, k) => part.split(/( )/).map((w) => (w.trim() ? `<span class="${k % 2 ? 'key' : ''}" style="--n:${n++}">${w}</span>` : w)).join('')).join('');
document.querySelector('#who').innerHTML = `<div class="who-in" data-rise="50"><h2 data-see>${words}</h2><nav aria-label="Who are you?">${who.go.map((g, i) => button(g, i ? 'line' : '')).join('')}</nav></div>`;
