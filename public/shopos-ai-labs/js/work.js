// Work: the brands we've helped. Six simple cards, then more brands as logos, all in one ink. Everything is in content.js (`workTitle`, `work`, `brands`). cloth.js draws the pictures moving.
import { work, workTitle, brands } from './content.js';
document.querySelector('#work').innerHTML = `<header class="statement-head" data-rise="80"><h2 class="h1 two">${workTitle.map((l) => `<span>${l}</span>`).join('')}</h2></header>
  <div class="work-cards">${work.map((w) => `<article data-rise="70"><figure><img src="${w.image}" alt="${w.alt}" loading="lazy" decoding="async" draggable="false" style="object-position:${w.position || '50% 50%'}"></figure><h3>${w.brand}</h3><p>${w.line}</p></article>`).join('')}</div>
  <ul class="brand-wall" data-rise="50" aria-label="More brands we’ve helped">${brands.map(([name, file, width]) => `<li><img src="img/brands/${file}.webp" alt="${name}" loading="lazy" decoding="async" draggable="false" style="--w:${width}rem"></li>`).join('')}</ul>`;
