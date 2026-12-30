// The sections that are mostly words: capabilities, belief, experiments, agencies.
import { home, factory } from './content.js'; import { disciplines } from './texts.js'; import { heading, button } from './heading.js'; import { plain, films } from './stage.js';
const put = (id, html) => { document.querySelector('#' + id).innerHTML = html; };
put('capabilities', `${heading('capabilities', { go: false })}<ul class="five" data-stop data-rise="50">${disciplines.map((d) => `<li><h3>${d.tag}</h3><p>${d.h}</p></li>`).join('')}<li class="last">${button(home.capabilities.go)}</li></ul>`);
put('belief', heading('belief')); put('partners', heading('partners'));
put('experiments', `${heading('experiments', { go: false })}<div class="trial" data-stop data-rise="70"><a class="card" href="${home.experiments.go[1]}" aria-label="Content Factory"><figure>${plain && films ? `<video src="${factory.moving}" poster="${factory.visual}" muted autoplay loop playsinline aria-hidden="true"></video>` : `<img src="${factory.visual}" alt="" decoding="async">`}</figure></a>${button(home.experiments.go)}</div>`);
