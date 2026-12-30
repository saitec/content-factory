// What Brand Memory does, as six cards under the chip. They are soft white like the chip and use its colours; each one plays once, when it is first seen (--told runs from 0 to 1).
// The brand on them is made up. Words under them: `does` in content.js.
import { does } from './content.js'; import { marked, tick } from './paper.js';
const rows = (l) => l.map(([k, v], i) => `<p style="--n:${i}"><small>${k}</small><span>${v}</span></p>`).join('');
const cards = {
  brand: `<div class="type"><b>Aa</b><i style="--c:#60708c"></i><i style="--c:#d67a0c"></i><i style="--c:#e23e0e"></i><i style="--c:#2654e8"></i><i style="--c:#141416"></i></div>${rows([['Tone', 'Warm, short, a bit cheeky'], ['Never', 'Countdowns and shouting']])}`,
  brief: `<b>Launch the winter bag</b>${rows([['Who', 'People with full days'], ['Say', 'Room for all of it'], ['Not', 'Another sale']])}`,
  creatives: [['A', 'herdunherd', .38], ['B', 'sloosh', .9]].map(([n, pic, far]) => `<figure style="--far:${far}"><img src="img/companies/${pic}.jpg" alt="" loading="lazy" decoding="async"><figcaption>${n}<i></i></figcaption></figure>`).join(''),
  evals: [['On brand', 1], ['Real product', 1], ['Easy to read', 1], ['One clear idea', 1], ['Three exclamation marks', 0]].map(([t, ok], i) => `<p class="${ok ? '' : 'no'}" style="--n:${i}">${ok ? tick : '<svg class="sign" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11"/></svg>'}<span>${t}</span>${ok ? '' : '<em>Sent back</em>'}</p>`).join(''),
  decisions: [['Real people only', 'They trust it more', 'Yes'], ['No countdowns', 'It feels desperate', 'No'], ['Short lines win', 'Tested in three films', 'Yes']].map(([t, why, say], i) => `<p style="--n:${i}"><span>${t}<small>${why}</small></span><em class="${say === 'No' ? 'no' : ''}">${say}</em></p>`).join(''),
  next: '<img src="img/chip/big/140.webp" alt="" loading="lazy" decoding="async">',
};
export const doesHtml = () => `<div id="does">${does.map((d) => `<article data-stop data-rise="60"><div class="panel ${d.board}" data-see aria-hidden="true">${cards[d.board]}</div><h3>${d.title}</h3><p>${marked(d.text)}</p></article>`).join('')}</div>`;
