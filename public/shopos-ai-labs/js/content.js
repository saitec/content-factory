// Everything you would want to swap lives here: names, copy, links, project list, images.
export const brand = {
  title: 'ShopOS AI Labs', // the browser tab
  eyebrow: 'An AI lab dedicated to marketing.', headline: 'The business of marketing. Accelerated.',
  tagline: ['We acquire and accelerate specialist marketing companies', 'through AI, technology and Brand Memory™.'],
  email: 'hi@shopos.ai', projectsEmail: 'hi@shopos.ai', phone: '',
  socials: [], // [name, address] each; nothing shows in the menu until there is a real one (the same goes for phone)
};
// The words are from "ShopOS Website Content Master V4" (30 December 2026), cut to about half as the user asked: keep them short. The inner pages are in texts.js.
// Headings on the one long scroll, two lines each; sub: the text under it; go: its button, [words, address].
export const home = {
  companies: { title: ['A new generation of', 'marketing companies.'], sub: 'Independent by design. Connected by intelligence. Accelerated by AI.' },
  memory: { title: ['Intelligence that never', 'starts from zero.'], sub: 'What if everything your brand knew made everything it did next a little smarter? That’s Brand Memory™.', go: ['Discover Brand Memory™', '#brand-memory'] },
  capabilities: { title: ['More than the sum', 'of your agencies.'], sub: 'Work with one specialist or the whole ecosystem. Either way, the thinking shouldn’t have to start over.', go: ['Explore our capabilities', '#capabilities'] },
  belief: { title: ['Marketing is still marketing.', 'Thank goodness.'], sub: 'AI doesn’t change why people care about brands. It changes how much we can do about it.', go: ['More about us', '#about'] },
  work: { title: ['Interesting is good.', 'Effective is better.'], sub: 'See how our teams put ideas and technology to work on real business challenges.' },
  experiments: { title: ['Interesting things are happening to marketing.', 'We’re building some of them.'], sub: 'Not everything starts with a brief. Some things start with “What if?”', go: ['Enter Content Factory', '#content-factory'] },
  partners: { title: ['What if your agency had', 'an AI lab behind it?'], sub: 'You’ve got the ideas and the people. We can offer more ways to make those ideas real.', go: ['Explore a collaboration', '#for-agencies'] },
};
// The end. ways: two clear routes, [words, address].
export const close = {
  picture: 'img/end/escalator.jpg', title: ['What could we make', 'possible together?'],
  ways: [['I’m a brand', '#for-brands'], ['I’m an agency', '#for-agencies']],
};

// The companies. kind: the line under its name. Links come from the ShopOS site (glass-home.json).
// Card picture: img/companies/<slug>.jpg. moving: a film that plays on the card instead (Crafeed's is drawn by tools/crafeed-film). Company page: the same film, then img/agencies/<slug>.webp and .mp4
export const projects = [
  { slug: "herdunherd", kind: "Creative & content", title: "Herd Unherd", tags: ["Creative & content", "Campaigns", "Design"], moving: "img/films/herdunherd-walk.mp4", url: "https://content-factory-liard.vercel.app/herdunherd", bg: "#f3e6ec",
    does: "Ideas worth making. Brand thinking, campaigns, design and content." },
  { slug: "crafeed", kind: "Performance marketing", title: "Crafeed", tags: ["Performance marketing", "Media", "Creative testing"], moving: "img/films/crafeed-desk.mp4", url: "https://content-factory-liard.vercel.app/crafeed", bg: "#dfe6f1",
    does: "Growth with a creative streak. Media, creative intelligence and experimentation, tied to commercial outcomes." },
  { slug: "ktlg", kind: "Commerce & CRO", title: "Katalog", tags: ["Commerce & CRO", "Websites", "Conversion"], moving: "img/films/ktlg-spiral.mp4", url: "https://katalog-virid.vercel.app/", bg: "#f0dfd8",
    does: "Make the journey count. Better experiences between discovery and purchase." },
  { slug: "4lunches", kind: "Consumer intelligence", title: "4Lunches", tags: ["Consumer intelligence", "AI voice"], moving: "img/films/4lunches-wave.mp4", url: "", bg: "#f1e6d8",
    does: "More ways to hear people. AI voice technology for listening to, speaking with and understanding consumers." },
  { slug: "sloosh", kind: "AI studio", title: "Sloosh", tags: ["AI studio"], moving: "img/films/sloosh-armchair.mp4", url: "https://sloosh.ai", bg: "#dde4ea",
    does: "The AI studio our businesses make their work in: every image and video model in one place, for films, ads and catalog pictures." },
].map((a) => ({ ...a, at: `#companies-${a.slug}`, visual: `img/companies/${a.slug}.jpg`, image: `img/agencies/${a.slug}.webp`, video: `img/agencies/${a.slug}.mp4` }));
// The experiment: its film is on the home scroll and on its own page (texts.js).
export const factory = { slug: "content-factory", visual: 'img/companies/content-factory.jpg', moving: 'img/films/content-factory-desk.mp4' };

// Client work. Every line is from the ShopOS site (agency-home/content/home.json, "work"), which takes its numbers from the case studies.
export const work = [
  { brand: 'Van Heusen', line: 'Personalised films', image: 'img/work/van-heusen.webp', position: '50% 70%', alt: 'Shorts made of film strip, pegged on a washing line above wild flowers' },
  { brand: 'SHEIN', line: 'Catalog', image: 'img/work/shein.webp', alt: 'SHEIN campaign: a woman in a black blazer, hands offering her yellow phones and a keyboard' },
  { brand: 'Derby Jeans', line: 'Performance', image: 'img/work/derby-jeans.webp', alt: 'A person in wide blue jeans and a suede jacket walking past a factory at dusk' },
  { brand: 'Celio', line: 'Catalog to 3D', image: 'img/work/celio.webp', alt: 'Celio campaign: a group of women in denim and knitwear' },
  { brand: 'Lotto', line: 'Social', image: 'img/work/lotto.webp', position: '50% 62%', alt: 'White and pink Lotto trainers hanging by their laces from a cable over a New York street' },
  { brand: 'Wild Oak', line: 'Performance creative', image: 'img/work/wild-oak.webp', alt: 'Wild Oak ad: a person in blue jeans stepping out of a closing lift' },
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

// The Memory dial: name, what it keeps, and what that is. The first four each add a layer to the chip (recall.js); the last one is the whole.
export const dial = [
  { name: 'Strategy', title: 'What makes you, you.', text: 'Identity and positioning.' },
  { name: 'Consumer', title: 'What you know about people.', text: 'Consumer and category intelligence.' },
  { name: 'Performance', title: 'What happened when the work met the market.', text: 'Performance evidence.' },
  { name: 'Creative', title: 'What you’ve tried and why.', text: 'Creative history.' },
  { name: 'Memory', title: 'The next idea knows more.', text: 'All of it, ready for the next brief.' },
];
