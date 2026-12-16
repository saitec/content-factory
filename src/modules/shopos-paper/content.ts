/** Everything the paper home says, in story order. */


export interface Studio {
  id: string;
  name: string;
  line: string;
  poster: string;
  alt: string;
  video?: string;
  link?: string;
}

const CARDS = '/images/glass-home/cards';

export const content = {
  meta: { title: 'ShopOS · We roll up taste.' },
  nav: {
    links: [
      { label: 'Studios', href: '#studios' },
      { label: 'What we do', href: '#why' },
    ],
    cta: { label: 'Get in touch', href: '/shopos-website/contact' },
  },
  hero: {
    title: 'We roll up taste.',
    line: 'A collective of creative studios who get AI, and get it done for you.',
  },
  labels: { intro: 'ShopOS', why: 'Why we exist', studios: 'Studios', world: 'Brand world' },
  intro: {
    text: 'ShopOS is a collective of the best creative studios in the world, under one roof. They get AI, and they get outcomes: more made, more sold, and all of it still made by people with taste.',
  },
  why: [
    { id: 'bots', text: 'The internet is filling up with bots, talking to bots.', mark: 'talking to bots', doodle: 'bots', side: 'right' },
    { id: 'slop', text: 'Moving at the speed of AI shouldn’t mean making AI slop.', mark: 'AI slop', doodle: 'slop', side: 'left' },
    { id: 'lift', text: 'So we find studios with taste, bring them in, and supercharge them.', mark: 'supercharge them', doodle: 'lift', side: 'right' },
    { id: 'human', text: 'So brands can make and sell more, and still feel human.', mark: 'still feel human', doodle: 'heart', side: 'left' },
  ] as const,
  studiosCall: 'Check out the studios',
  studios: [
    {
      id: 'herdunherd',
      name: 'Herd Unherd',
      line: 'Makes the one thing nobody in your feed is making.',
      poster: `${CARDS}/herdunherd-card-v2.webp`,
      alt: 'Herd Unherd’s site, its slot machine spinning',
      link: 'https://content-factory-liard.vercel.app/herdunherd',
    },
    {
      id: 'content-factory',
      name: 'Content Factory',
      line: 'Ideas to posts, shipped every day.',
      poster: `${CARDS}/content-factory-card-v2.webp`,
      alt: 'Content Factory’s clay character at his night kiosk',
      link: 'https://content-factory-liard.vercel.app/',
    },
    {
      id: 'crafeed',
      name: 'Crafeed',
      line: 'Paid ads, the creative in them, and the store they land on.',
      poster: `${CARDS}/crafeed-card-v2.webp`,
      alt: 'Crafeed: performance marketing, creative and Shopify in one team',
      link: 'https://content-factory-liard.vercel.app/crafeed',
    },
    {
      id: '4lunches',
      name: '4Lunches',
      line: 'Voice agents that answer every call in your brand’s voice.',
      poster: `${CARDS}/4lunches-card-v2.webp`,
      alt: 'A 4Lunches voice agent on a live call',
    },
    {
      id: 'ktlg',
      name: 'KTLG',
      line: 'Tests your product pictures and keeps the one that sells.',
      poster: `${CARDS}/ktlg-card-v2.webp`,
      alt: 'KTLG’s site: a 3D garment turning on a red sweep',
      link: 'https://katalog-virid.vercel.app/',
    },
    // Off for now (Sai, 2026-12-16); keep for when it comes back.
    // {
    //   id: 'jammie',
    //   name: 'Jammie',
    //   line: 'An ideas feed for your store.',
    //   poster: `${CARDS}/jammie-card-v2.webp`,
    //   alt: 'Jammie’s feed of ideas beside its waving mascot',
    //   link: 'https://shop-os-feed.vercel.app/app.html',
    // },
    {
      id: 'sloosh',
      name: 'Sloosh',
      line: 'Every image and video model in one place.',
      poster: `${CARDS}/sloosh-card-v2.webp`,
      video: `${CARDS}/sloosh-loop`,
      alt: 'A Sloosh film: a woman in a long black coat and her clones',
      link: 'https://sloosh.ai',
    },
  ] satisfies Studio[] as Studio[],
  world: {
    title: 'A brand is a world model.',
    body: 'Who it talks to, what it’s tried, what worked, and why. Every brand gets a Warehouse that remembers it, and every studio, Claude and ChatGPT included, works from it.',
    /** A few pieces of the Warehouse, pinned about the words rather than the whole thing. */
    scraps: [
      { src: '/images/glass-home/product/warehouse-folder.webp', size: [1300, 972], alt: 'A brand kit in the Warehouse: logos, colours and type', note: 'the kit' },
      { src: '/images/glass-home/product/warehouse-search.webp', size: [1300, 833], alt: 'Searching the Warehouse for “friday”: folders, media and routines', note: 'what it’s tried' },
      { src: '/images/glass-home/product/warehouse-home-phone.webp', size: [1091, 1100], alt: 'The Warehouse home: a brand’s folders on shelves', note: 'all of it, kept' },
    ],
  },
  footer: {
    title: 'Tell us what you’re building.',
    mail: 'hi@shopos.ai',
    place: 'Made with care in Bengaluru.',
    socials: [
      { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/shopos-ai/' },
      { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/shop.os.ai/' },
      { id: 'x', label: 'X', href: 'https://x.com/shoposai' },
    ],
    legal: '© 2026 ShopOS',
  },
};
