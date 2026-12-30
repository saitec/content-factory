// The heading of a section on the long scroll: two lines, the text under it, and its button. Words: `home` in content.js.
import { home } from './content.js'; import { marked } from './paper.js';
export const button = ([words, to], look = '') => `<a class="btn ${look}" href="${to}"${/^http/.test(to) ? ' target="_blank" rel="noopener"' : ''}><span>${words}</span><svg><use href="#arrow"/></svg></a>`;
export const heading = (name, { go = true } = {}) => { const h = home[name]; return `<header class="statement-head" data-rise="80"><h2 class="h1 two${h.title.some((l) => l.length > 34) ? ' long' : ''}">${h.title.map((l) => `<span>${l}</span>`).join(' ')}</h2>${h.sub ? `<p class="sub">${marked(h.sub)}</p>` : ''}${go && h.go ? button(h.go) : ''}</header>`; };
