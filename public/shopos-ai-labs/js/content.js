// Everything you would want to swap lives here: names, copy, links, project list, images.
export const brand = {
  first: 'ShopOS', second: 'AI Labs',      // header wordmark: sans + serif
  title: 'ShopOS AI Labs',
  tagline: ['The business of marketing. Accelerated.', 'We’re an AI lab that acquires and accelerates marketing businesses.'],
  email: 'hi@shopos.ai', projectsEmail: 'hi@shopos.ai', phone: '',
  socials: [], // [name, address] each; nothing shows in the menu until there is a real one (the same goes for phone)
};
// The end. city and zone: whose time and sky it shows. ways: who writes to us (one link each).
export const close = {
  pictures: { day: 'img/end/day.jpg' }, city: 'Bengaluru', zone: 'Asia/Kolkata', title: 'Already building something? Let’s accelerate it.',
  ways: [{ ask: 'Build with us', subject: 'Building with ShopOS' }, { ask: 'Join the lab', subject: 'Joining the lab' }],
};

// The companies. idea: the line under its picture. Facts and links come from the ShopOS site (glass-home.json). categories: only "experiments" matters, for the title on its page.
// Card picture: img/companies/<slug>.jpg. moving: a film that plays on the card instead (Crafeed's is drawn by tools/crafeed-film). Company page: the same film, then img/agencies/<slug>.webp and .mp4
export const projects = [
  { slug: "crafeed", idea: "Performance marketing you can measure.", title: "Crafeed", tags: ["Performance marketing", "Paid ads", "Shopify"], categories: ["performance"], moving: "img/films/crafeed-desk.mp4", url: "https://content-factory-liard.vercel.app/crafeed", bg: "#dfe6f1",
    does: "A performance marketing business. It connects what a brand spends with what comes back: paid ads across Meta, Google, Amazon and more, the creative that runs in them, and the Shopify store they land on." },
  { slug: "herdunherd", idea: "Sees what everyone posts, then makes what no one has.", title: "Herd Unherd", tags: ["Creative studio", "Film"], categories: ["creative"], moving: "img/films/herdunherd-walk.mp4", url: "https://content-factory-liard.vercel.app/herdunherd", bg: "#f3e6ec",
    does: "A creative studio for brands that live on social. It reads what your whole category posts, then makes the one thing nobody in your feed is making, plus the occasional film." },
  { slug: "4lunches", idea: "AI voice that listens to your customers.", title: "4Lunches", tags: ["AI voice", "Consumer insight"], categories: ["insight"], moving: "img/films/4lunches-wave.mp4", url: "", bg: "#f1e6d8",
    does: "AI voice for human insight. It listens to people, and makes what they say useful to the next marketing decision." },
  { slug: "sloosh", idea: "Every image and video model, in one studio.", title: "Sloosh", tags: ["AI studio"], categories: ["creative"], moving: "img/films/sloosh-armchair.mp4", url: "https://sloosh.ai", bg: "#dde4ea",
    does: "The AI studio our businesses make their work in: every image and video model in one place, for films, ads and catalog pictures." },
  { slug: "ktlg", idea: "Tests your catalog pictures and keeps the winner.", title: "KTLG", tags: ["Catalog CRO"], categories: ["performance"], moving: "img/films/ktlg-spiral.mp4", url: "https://katalog-virid.vercel.app/", bg: "#f0dfd8",
    does: "Catalog CRO. Your catalog is the control: we make variations of your product pictures and pages, test them, and ship only the one that beats it." },
  { slug: "content-factory", idea: "An experiment in what content can become.", title: "Content Factory", tags: ["Experiment", "Content"], categories: ["experiments"], moving: "img/films/content-factory-desk.mp4", url: "https://content-factory-liard.vercel.app/", bg: "#e4e8da",
    does: "A lab space, not a studio for hire. We try new formats and new ways of making content, to see what human judgement and AI can do together. Every experiment starts with a marketing question." },
].map((a) => ({ ...a, description: a.tags.join(', '), visual: `img/companies/${a.slug}.jpg`, image: `img/agencies/${a.slug}.webp`, video: `img/agencies/${a.slug}.mp4` }));

// Client work. Every line is from the ShopOS site (agency-home/content/home.json, "work"), which takes its numbers from the case studies.
export const work = [
  { brand: 'Van Heusen', line: 'Personalised films', image: 'img/work/van-heusen.webp', position: '50% 70%', alt: 'Shorts made of film strip, pegged on a washing line above wild flowers' },
  { brand: 'SHEIN', line: 'Catalog', image: 'img/work/shein.webp', alt: 'SHEIN campaign: a woman in a black blazer, hands offering her yellow phones and a keyboard' },
  { brand: 'Derby Jeans', line: 'Performance', image: 'img/work/derby-jeans.webp', alt: 'A person in wide blue jeans and a suede jacket walking past a factory at dusk' },
  { brand: 'Celio', line: 'Catalog to 3D', image: 'img/work/celio.webp', alt: 'Celio campaign: a group of women in denim and knitwear' },
  { brand: 'Lotto', line: 'Social', image: 'img/work/lotto.webp', position: '50% 62%', alt: 'White and pink Lotto trainers hanging by their laces from a cable over a New York street' },
  { brand: 'Wild Oak', line: 'Performance creative', image: 'img/work/wild-oak.webp', alt: 'Wild Oak ad: a person in blue jeans stepping out of a closing lift' },
];
export const workTitle = ['Some of the brands', 'we’ve helped.'];
// More brands, shown as logos under the cards. All of them are in the logo strip on shopos.ai. Name, file in img/brands, width in rem (set so they look equally big).
export const showLogos = false; // the logo wall is off: the user asked to remove it (2026-12-30)
export const brands = [
  ['Hamleys', 'hamleys', 8], ['Calvin Klein', 'calvin-klein', 11.5], ['GAP', 'gap', 5.9], ['Mothercare', 'mothercare', 10.5],
  ['Nothing', 'nothing', 11.5], ['Lee Cooper', 'lee-cooper', 7.6], ['Gerber', 'gerber', 5.8], ['Armani Exchange', 'armani-exchange', 8],
  ['Tommy Hilfiger', 'tommy-hilfiger', 12.5], ['Amazon Basics', 'amazon-basics', 6.6], ['Splash', 'splash', 7.8], ['Nautica', 'nautica', 10.5],
  ['Raid London', 'raid-london', 9.5], ['Babyshop', 'babyshop', 9.5], ['John Player Special', 'john-player-special', 4.8], ['French Connection', 'french-connection', 10.5],
];

// Heading over the companies, and the menu behind the two dots: link, name, what you find there.
export const companies = { title: ['Independent businesses,', 'one AI lab behind them.'] }; // two lines, nothing under it
export const menu = [
  ['#home', 'Home', 'The business of marketing. Accelerated.'],
  ['#agencies', 'Companies', 'Independent businesses, and one experiment'],
  ['#lab', 'The lab', 'Memory, and how it works'],
  ['#work', 'Work', 'Some of the brands we’ve helped'],
  ['#contact', 'Contact', 'Already building something? Let’s talk'],
];

// The lab is one thing: Memory. Two lines for the heading, then the dial: name, what it adds, and the things in it. The first four each add a part to the building (recall.js); the last one is the whole.
export const lab = {
  title: ['Where intelligence', 'compounds.'],
  cards: [
    { name: 'Strategy', title: 'Starts with what the brand stands for.', text: 'Positioning, voice, decisions.' },
    { name: 'Consumer', title: 'Adds what people need and say.', text: 'Interviews, feedback, category.' },
    { name: 'Performance', title: 'Adds what worked, and why.', text: 'Ads, store, sales.' },
    { name: 'Creative', title: 'Adds every idea and how it landed.', text: 'Films, posts, catalogs.' },
    { name: 'Memory', title: 'The operating system for a brand.', text: 'All four in one place, for every new brief.' },
  ],
};
