// Work: the brands we've helped. Six simple cards, then, if `showLogos` is on, more brands as logos in their own colours. Everything is in content.js (`home.work`, `work`, `brands`). cloth.js draws the pictures moving.
import { work, brands, showLogos } from './content.js'; import { heading } from './heading.js';
document.querySelector('#work').innerHTML = `${heading('work')}
  <div class="work-cards">${work.map((w) => `<article data-stop data-rise="70"><figure><img src="${w.image}" alt="${w.alt}" loading="lazy" decoding="async" draggable="false" style="object-position:${w.position || '50% 50%'}"></figure><h3>${w.brand}</h3><p>${w.line}</p></article>`).join('')}</div>
  ${showLogos ? `<ul class="brand-wall" data-stop data-rise="50" aria-label="More brands we’ve helped">${brands.map(([name, file, width]) => `<li><img src="img/brands/${file}.webp?colour" alt="${name}" loading="lazy" decoding="async" draggable="false" style="--w:${width}rem"></li>`).join('')}</ul>` : ''}`;
