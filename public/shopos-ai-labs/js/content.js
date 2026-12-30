// Everything you would want to swap lives here: names, copy, links, project list, images.
export const brand = {
  title: 'ShopOS AI Labs', // the browser tab
  eyebrow: 'An AI lab dedicated to marketing.', headline: 'The business of marketing. Accelerated.',
  tagline: ['We acquire and accelerate specialist marketing companies', 'through AI, technology and Brand Memory™.'],
  email: 'hi@shopos.ai', projectsEmail: 'hi@shopos.ai', phone: '',
  socials: [['Instagram', 'https://www.instagram.com/shop.os.ai/'], ['X', 'https://x.com/shoposai'], ['LinkedIn', 'https://www.linkedin.com/company/shopos-ai/']],
};
// Who we are, straight after the opening.
export const who = {
  text: 'We’re a *roll-up of specialist marketing companies*, bringing creative, content, performance and commerce together.',
  // at the sides: one picture for each of the four things in the sentence. at: how far in from its side, how far down, how wide (% of the screen); phone: the same on a narrow one; deep: how much slower or faster than the page it moves
  pics: [
    { for: 'creative', image: 'img/who/creative.jpg', moving: 'img/who/creative.mp4', side: 'left', at: [5.5, 15, 17], phone: [5, 12, 40], deep: .16, shape: 1.6 },
    { for: 'content', image: 'img/who/content.jpg', moving: 'img/who/content.mp4', side: 'right', at: [9, 19, 15], phone: [5, 17, 36], deep: .34, shape: 1.6 },
    { for: 'performance', image: 'img/who/performance.jpg', moving: 'img/who/performance.mp4', side: 'right', at: [5, 63, 18], phone: [6, 78, 42], deep: .2, shape: 1.6 },
    { for: 'commerce', image: 'img/who/shirt-0.jpg', takes: ['img/who/shirt-1.jpg', 'img/who/shirt-2.jpg', 'img/who/shirt-3.jpg', 'img/who/shirt-4.jpg', 'img/who/shirt-5.jpg', 'img/who/shirt-0.jpg'], side: 'left', at: [11.5, 58, 10.5], phone: [10, 75, 24], deep: .28, shape: .8 },
  ],
  go: [['I’m a brand', '#for-brands'], ['I’m an agency', '#agencies-and-us']],
};
// The words are from "ShopOS Website Content Master V4" (30 December 2026), cut to about half as the user asked: keep them short. The inner pages are in texts.js.
// Headings on the one long scroll, two lines each; sub: the text under it; go: its button, [words, address].
export const home = {
  companies: { title: ['A new generation of', 'marketing companies.'], sub: '' },
  memory: { title: ['Intelligence that never', 'starts from zero.'], sub: 'What if everything your brand knew made everything it did next a little smarter? That’s Brand Memory™.', go: ['Discover Brand Memory™', '#brand-memory'] },
  work: { title: ['Interesting is good.', 'Effective is better.'], sub: 'Some of the brands we’ve helped.' },
  experiments: { title: ['Interesting things are happening to marketing.', 'We’re building some of them.'], sub: 'Not everything starts with a brief. Some things start with “What if?”', go: ['Enter Content Factory', '#content-factory'] },
  partners: { title: ['What if your agency had', 'an AI lab behind it?'], sub: 'You’ve got the ideas and the people. We can offer more ways to make those ideas real.' },
};
// For agencies, whether they join us or not.
export const ways = [
  { title: 'If we acquire you', drawn: 'join', text: 'You bring the business, the people and the ambition. We bring *an AI lab dedicated to marketing*.',
    points: ['You keep your name and your leaders', 'You get our technology and AI expertise', 'You work with the other companies in the group'], go: ['Start a founder conversation', '#build-with-us'] },
  { title: 'If we don’t', drawn: 'beside', text: '*Your agency. Your identity.* We help you grow on your own.',
    points: ['Explore new formats together', 'Bring our specialists into a client brief', 'Find out where AI could improve how you work'], go: ['Explore a collaboration', '#for-agencies'] },
];
// The end. ways: two clear routes, [words, address].
export const close = {
  picture: 'img/end/escalator.jpg', title: ['What could we make', 'possible together?'],
  ways: [['I’m a brand', '#for-brands'], ['I’m an agency', '#for-agencies']],
};

// The companies. kind: the line under its name. Links come from the ShopOS site (glass-home.json).
// Card picture: img/companies/<slug>.jpg. moving: a film that plays on the card instead (Crafeed's is drawn by tools/crafeed-film). Company page: the same film, then img/agencies/<slug>.webp and .mp4
export const projects = [
  { slug: "herdunherd", doodle: "bulb", kind: "Creative & content", title: "Herd Unherd", tags: ["Creative & content", "Campaigns", "Design"], moving: "img/films/herdunherd-walk.mp4", url: "https://content-factory-liard.vercel.app/herdunherd", bg: "#f3e6ec",
    does: "Finds the idea, then makes the campaign, the films and the design." },
  { slug: "crafeed", doodle: "chart", kind: "Performance marketing", title: "Crafeed", tags: ["Performance marketing", "Media", "Creative testing"], moving: "img/films/crafeed-desk.mp4", url: "https://content-factory-liard.vercel.app/crafeed", bg: "#dfe6f1",
    does: "Makes your ads, runs them, and moves money to the ones that sell." },
  { slug: "ktlg", doodle: "hanger", kind: "Commerce & CRO", title: "Katalog", tags: ["Commerce & CRO", "Websites", "Conversion"], moving: "img/films/ktlg-spiral.mp4", url: "https://katalog-virid.vercel.app/", bg: "#f0dfd8",
    does: "Builds your store and product pages, and makes them easier to buy from." },
  { slug: "4lunches", doodle: "voice", kind: "Voice agents", title: "4Lunches", tags: ["Consumer intelligence", "AI voice"], moving: "img/films/4lunches-wave.mp4", url: "", bg: "#f1e6d8",
    does: "AI voices that call your customers, listen, and tell you what they said." },
  { slug: "sloosh", doodle: "stars", kind: "AI studio", title: "Sloosh", tags: ["AI studio"], moving: "img/films/sloosh-armchair.mp4", url: "https://sloosh.ai", bg: "#dde4ea",
    does: "Puts every image and video model in one place, so each job gets the best one." },
].map((a) => ({ ...a, at: `#companies-${a.slug}`, visual: `img/companies/${a.slug}.jpg`, image: `img/agencies/${a.slug}.webp`, video: `img/agencies/${a.slug}.mp4` }));
// The experiment: its film is on the home scroll and on its own page (texts.js).
export const factory = { slug: "content-factory", visual: 'img/companies/content-factory.jpg', moving: 'img/films/content-factory-desk.mp4' };

// Client work, from the published case studies. film: the whole film, with sound; it lies on the squares page's own address, so it is not copied here.
const FILM = 'https://content-factory-liard.vercel.app/images/shopos-squares/plays/';
const P = 'img/sq/plays/';
export const work = [
  { brand: 'Fizzy Goblet', tags: 'Film, VFX', line: 'Kareena Kapoor Khan, filmed for real in a palace made with AI.', image: P + 'fizzy.webp', moving: P + 'fizzy-loop.mp4', film: FILM + 'fizzy.mp4', length: '1:32', alt: 'A woman on a chaise longue in a palace, with attendants around' },
  { brand: 'SHEIN', tags: 'AI catalogue', line: 'Five new pictures for every product, and each one live in half the time.', image: P + 'shein.webp', alt: 'A SHEIN campaign: a woman in a black blazer, hands offering her yellow phones and a keyboard' },
  { brand: 'Van Heusen', tags: 'AI film', line: 'A grand house, a party and a pair of trunks. All made with AI.', image: P + 'party.webp', moving: P + 'party-loop.mp4', film: FILM + 'party.mp4', length: '0:56', alt: 'Guests at a grand house on a festive night' },
  { brand: 'Cosmix', tags: 'Paid ads', line: '*7× growth* in Shopify revenue.', image: P + 'cosmix.webp', position: '50% 86%', alt: 'A green Cosmix pouch of plant protein between a wooden scoop and a glass of chocolate shake' },
  { brand: 'Coke Zero Zero', tags: '3D films, AI video, stills', line: 'We made the launch for social. One film passed *7.2 million views*.', image: P + 'coke.webp', moving: P + 'coke-loop.mp4', film: FILM + 'coke.mp4', length: '0:25', alt: 'A black and gold can of Coca-Cola in a splash of cola' },
  { brand: 'Peter England', tags: 'Launch films', line: 'Ten films to launch ARQ, their new brand, *delivered in 24 hours*.', image: P + 'peter-england.webp', moving: P + 'peter-england-loop.mp4', film: FILM + 'peter-england.mp4', length: '0:40', alt: 'A man in a white T-shirt choosing between five colours of it' },
];
// Experiments, side by side: Content Factory's own film between two things that came out of the lab.
export const tries = [
  { image: P + 'mannequin.webp', moving: P + 'mannequin.mp4', alt: 'A mannequin in a blue jacket, then a bomber, then a suit' },
  { image: factory.visual, moving: factory.moving, alt: 'Content Factory' },
  { image: P + 'jacket.webp', moving: P + 'jacket.mp4', alt: 'A cream puffer jacket turning with nobody in it' },
];
// More brands, shown as logos under the cards. All of them are in the logo strip on shopos.ai. Name, file in img/brands, width in rem (set so they look equally big).
export const showLogos = false; // the logo wall is off: the user asked to remove it (2026-12-30)
export const brands = [
  ['Hamleys', 'hamleys', 8], ['Calvin Klein', 'calvin-klein', 11.5], ['GAP', 'gap', 5.9], ['Mothercare', 'mothercare', 10.5],
  ['Nothing', 'nothing', 11.5], ['Lee Cooper', 'lee-cooper', 7.6], ['Gerber', 'gerber', 5.8], ['Armani Exchange', 'armani-exchange', 8],
  ['Tommy Hilfiger', 'tommy-hilfiger', 12.5], ['Amazon Basics', 'amazon-basics', 6.6], ['Splash', 'splash', 7.8], ['Nautica', 'nautica', 10.5],
  ['Raid London', 'raid-london', 9.5], ['Babyshop', 'babyshop', 9.5], ['John Player Special', 'john-player-special', 4.8], ['French Connection', 'french-connection', 10.5],
];

// The menu behind the two dots: the main places, then the smaller ones.
export const menu = [['#capabilities', 'Capabilities'], ['#brand-memory', 'Brand Memory™'], ['#our-companies', 'Companies'], ['#work', 'Work'], ['#content-factory', 'Experiments']];
export const more = [['#about', 'About'], ['#for-brands', 'For brands'], ['#for-agencies', 'For agencies'], ['#build-with-us', 'Build with us'], ['#lets-talk', 'Let’s talk']];

// The Memory dial: what Brand Memory does. card: the small card beside the chip (cards.js). Each one also adds a layer to the chip (recall.js), so there are always five.
export const dial = [
  { name: 'Brand', card: 'brand', title: 'It understands who you are.', text: 'Your fonts, your colours, and what you’d never say.' },
  { name: 'Brief', card: 'brief', title: 'It reads your brief.', text: 'Against everything it already knows about you.' },
  { name: 'Creatives', card: 'creatives', title: 'It sees what’s growing.', text: 'What works, what doesn’t, and A/B tests on all of it.' },
  { name: 'Evals', card: 'evals', title: 'We run evals.', text: 'Every piece is scored against your own rules.' },
  { name: 'Memory', card: 'decisions', title: 'It keeps every decision.', text: 'So the next idea knows more.' },
];
