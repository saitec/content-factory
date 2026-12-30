// The lab section is one idea: Memory. A two-line heading, then a dial: names on the left, one chip on the right that gains a layer with every turn (dial.js, recall.js). Words are in content.js (`home.memory`, `dial`).
import { dial } from './content.js'; import { heading } from './heading.js'; import { cardsHtml } from './cards.js';
document.querySelector('#lab').innerHTML = `<div class="lab-in">${heading('memory')}</div>
  <div id="dial"><div class="dial-pin"><div class="dial-text"><p class="dial-label">Brand<br>Memory™</p><div id="dial-ticks" aria-hidden="true"></div>
    <ul id="dial-names">${dial.map((c) => `<li><h3><button>${c.name}</button></h3><div><p class="dial-say">${c.title}</p><p class="dial-of">${c.text}</p></div></li>`).join('')}</ul></div>
    <div id="dial-frame"><canvas aria-hidden="true"></canvas></div>${cardsHtml()}</div></div>`;
