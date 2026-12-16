/** Everything the folio home says and shows, in page order. */

const CARDS = '/images/glass-home/cards';
const PRODUCT = '/images/glass-home/product';

export type Kind = 'brand' | 'ads' | 'product' | 'voice';

export interface Studio {
  id: string;
  name: string;
  meta: string;
  line: string;
  kinds: Kind[];
  poster: string;
  alt: string;
  link?: string;
}

export const content = {
  meta: { title: 'ShopOS · We roll up taste.' },
  nav: {
    left: [
      { label: 'Studios', href: '#studios' },
      { label: 'About', href: '#about' },
    ],
    right: [
      { label: 'Warehouse', href: '#warehouse' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  hero: {
    hello: 'Hello! We’re ShopOS,',
    rest: 'we roll up studios with taste and supercharge them with AI.',
    cta: { label: 'Let’s chat', href: 'mailto:hi@shopos.ai' },
    status: ['Say hi', 'hi@shopos.ai'],
  },
  about: {
    name: 'ShopOS',
    vol: 'Studios with taste, vol. 1',
    years: 'for 2025 — 2026',
    label: 'About us',
    text: [
      'Hello, there! We’re ShopOS, the best creative studios in the world under one roof.',
      'The internet is filling up with bots talking to bots, and moving at the speed of AI shouldn’t mean making AI slop.',
      'So we find studios with taste, bring them in and supercharge them, and brands make more, sell more, and still feel human.',
    ],
    facts: [
      { k: 'Studios', v: 'Six, so far' },
      { k: 'Works with', v: 'Claude & ChatGPT' },
      { k: 'Based in', v: 'Bengaluru' },
      { k: 'What we want', v: 'Brands that still feel human' },
    ],
    photo: { src: `${CARDS}/herdunherd-card-v2.webp`, alt: 'A pink sheep in a grey flock, from Herd Unherd' },
    mail: 'hi@shopos.ai',
    place: 'Bengaluru',
  },
  book: {
    kicker: 'shopos / the studio book',
    title: 'The studios',
    body: 'Each one is a studio with taste, brought in and handed the best of AI. Together they make the things your brand needs, and make them feel like you.',
    prompt: ['pick a stamp', 'to meet the studio'],
    tabs: [
      { id: 'all', label: 'All', tone: '#f2c68a' },
      { id: 'brand', label: 'Brand', tone: '#f3b8c9' },
      { id: 'ads', label: 'Ads', tone: '#b9dca0' },
      { id: 'product', label: 'Product', tone: '#b6cdf3' },
      { id: 'voice', label: 'Voice', tone: '#e2c9f2' },
    ] as const,
    foot: ['ShopOS ✱ studio book', 'vol. 01'],
  },
  studios: [
    {
      id: 'herdunherd',
      name: 'Herd Unherd',
      meta: 'Brand · Film · Social',
      line: 'Makes the one thing nobody in your feed is making.',
      kinds: ['brand'],
      poster: `${CARDS}/herdunherd-card-v2.webp`,
      alt: 'Herd Unherd: a pink sheep in a grey flock',
      link: 'https://content-factory-liard.vercel.app/herdunherd',
    },
    {
      id: 'content-factory',
      name: 'Content Factory',
      meta: 'Content · Social · Daily',
      line: 'Ideas to posts, shipped every day.',
      kinds: ['brand'],
      poster: `${CARDS}/content-factory-card-v2.webp`,
      alt: 'Content Factory’s clay character at his night kiosk',
      link: 'https://content-factory-liard.vercel.app/',
    },
    {
      id: 'crafeed',
      name: 'Crafeed',
      meta: 'Paid ads · Creative · Store',
      line: 'Paid ads, the creative in them, and the store they land on.',
      kinds: ['ads'],
      poster: `${CARDS}/crafeed-card-v2.webp`,
      alt: 'Crafeed: a little clay studio in a box',
      link: 'https://content-factory-liard.vercel.app/crafeed',
    },
    {
      id: '4lunches',
      name: '4Lunches',
      meta: 'Voice · Agents · Soon',
      line: 'Voice agents that answer every call in your brand’s voice.',
      kinds: ['voice'],
      poster: `${CARDS}/4lunches-card-v2.webp`,
      alt: 'A 4Lunches voice wave in a glass sphere',
    },
    {
      id: 'ktlg',
      name: 'KTLG',
      meta: 'Product pictures · Testing',
      line: 'Tests your product pictures and keeps the one that sells.',
      kinds: ['product'],
      poster: `${CARDS}/ktlg-card-v2.webp`,
      alt: 'KTLG: a garment on a red sweep',
      link: 'https://katalog-virid.vercel.app/',
    },
    // Jammie is off for now (Sai, 2026-12-16); keep for when it comes back.
    // {
    //   id: 'jammie',
    //   name: 'Jammie',
    //   meta: 'Ideas',
    //   line: 'An ideas feed for your store.',
    //   kinds: ['product'],
    //   poster: `${CARDS}/jammie-card-v2.webp`,
    //   alt: 'Jammie’s feed of ideas beside its waving mascot',
    //   link: 'https://shop-os-feed.vercel.app/app.html',
    // },
    {
      id: 'sloosh',
      name: 'Sloosh',
      meta: 'Image · Video · Models',
      line: 'Every image and video model in one place.',
      kinds: ['product', 'ads'],
      poster: `${CARDS}/sloosh-card-v2.webp`,
      alt: 'Sloosh: a woman in a long black coat and her clones',
      link: 'https://sloosh.ai',
    },
  ] satisfies Studio[] as Studio[],
  warehouse: {
    struck: 'a brand kit',
    title: 'A brand is a world model.',
    body: 'Every brand gets a Warehouse that remembers it, and every studio works from it.',
    shots: [
      { src: `${PRODUCT}/warehouse-folder.webp`, size: [1300, 972], alt: 'A brand kit in the Warehouse: logos, colours and type' },
      { src: `${PRODUCT}/warehouse-search.webp`, size: [1300, 833], alt: 'Searching the Warehouse for “friday”: folders, media and routines' },
      { src: `${PRODUCT}/warehouse-home-phone.webp`, size: [1091, 1100], alt: 'The Warehouse home: a brand’s folders on shelves' },
    ],
    noteTop: 'who it talks to, what it’s tried, what worked',
    readBy: { label: 'read by:', before: 'every studio,', struck: 'guesswork', after: ', Claude & ChatGPT' },
  },
  footer: {
    title: 'Let’s make something with taste.',
    line: 'Tell us what you’re building. We write back.',
    socials: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/shopos-ai/' },
      { label: 'Instagram', href: 'https://www.instagram.com/shop.os.ai/' },
      { label: 'X', href: 'https://x.com/shoposai' },
    ],
    credit: 'Design by ShopOS ✱ · made with care in Bengaluru · © 2026',
  },
};
