// The sections that are mostly words: belief, experiments, agencies.
import { home, factory } from './content.js'; import { heading, button } from './heading.js'; import { plain, films } from './stage.js';
const put = (id, html) => { document.querySelector('#' + id).innerHTML = html; };
put('belief', heading('belief')); put('partners', heading('partners'));
put('experiments', `${heading('experiments', { go: false })}<div class="trial" data-stop data-rise="70"><a class="card" href="${home.experiments.go[1]}" aria-label="Content Factory"><figure>${plain && films ? `<video src="${factory.moving}" poster="${factory.visual}" muted autoplay loop playsinline aria-hidden="true"></video>` : `<img src="${factory.visual}" alt="" decoding="async">`}</figure></a>${button(home.experiments.go)}</div>`);
