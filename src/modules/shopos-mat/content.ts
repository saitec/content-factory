/** Everything the mat home says and shows, in page order. */

const CARDS = '/images/glass-home/cards';
const STICKERS = '/images/glass-home/story/stickers';
const DRAFTS = '/images/glass-home/story/drafts';
const PRODUCT = '/images/glass-home/product';

/** A picture pinned in the margin beside a paragraph while it is lit. */
export interface Prop {
  src: string;
  alt: string;
  /** Which margin, how far down the paragraph (%), how wide (px at desktop) and its tilt. */
  side: 'left' | 'right';
  top: number;
  width: number;
  tilt: number;
  /** How far out from the column (px). */
  out: number;
  /** Polaroid (white border and a caption) or a plain print. */
  kind: 'polaroid' | 'print';
  caption?: string;
}

export interface Paragraph {
  id: string;
  text: string;
  /** Words circled or underlined in yellow when the paragraph lights. */
  mark?: { words: string; how: 'circle' | 'underline' };
  /** A handwritten note in the margin, pointing in. */
  note?: { text: string; side: 'left' | 'right' };
  props?: Prop[];
  /** The opening lines: always lit. */
  lead?: boolean;
}

export interface Studio {
  id: string;
  name: string;
  meta: string;
  line: string;
  tags: string[];
  poster: string;
  alt: string;
  sticker: string;
  folder: string;
  video?: string;
  link?: string;
}

export const content = {
  meta: { title: 'ShopOS · We roll up taste.' },
  nav: [
    { id: 'hello', label: 'hello' },
    { id: 'about', label: 'about' },
    { id: 'studios', label: 'studios' },
    { id: 'warehouse', label: 'warehouse' },
    { id: 'contact', label: 'contact' },
  ],
  hero: {
    title: 'We roll up taste.',
    line: 'A collective of creative studios who get AI, and get it done for you.',
    hint: 'go on, move them around',
    /** The studios’ own stickers, scattered on the mat: left %, top %, width px, tilt; `py` moves one on a phone. */
    stickers: [
      { id: 'herdunherd', x: 6, y: 14, w: 250, r: -8 },
      { id: 'content-factory', x: 72, y: 9, w: 230, r: 7 },
      { id: 'crafeed', x: 4, y: 62, w: 260, r: 5, py: 70 },
      { id: 'sloosh', x: 76, y: 56, w: 210, r: -6, py: 62 },
      { id: 'ktlg', x: 18, y: 82, w: 200, r: -3 },
      { id: '4lunches', x: 62, y: 84, w: 220, r: 4 },
    ],
  },
  story: [
    { id: 'hello', lead: true, text: 'Hello, we’re ShopOS.' },
    {
      id: 'roof',
      text: 'A collective of the best creative studios in the world, under one roof.',
      mark: { words: 'under one roof', how: 'circle' },
      note: { text: 'six of them, so far', side: 'right' },
    },
    {
      id: 'bots',
      text: 'Meanwhile the internet is filling up with bots, talking to bots.',
      mark: { words: 'talking to bots', how: 'underline' },
      note: { text: 'read the comments lately?', side: 'left' },
    },
    {
      id: 'slop',
      text: 'Moving at the speed of AI shouldn’t mean making AI slop.',
      mark: { words: 'AI slop', how: 'circle' },
      note: { text: 'we’ve all seen these', side: 'right' },
      props: [
        { src: `${DRAFTS}/slop-glitter-1.webp`, alt: 'A glittery AI ad for a serum, shouting fifty percent off', side: 'left', top: -30, width: 210, tilt: -9, out: 70, kind: 'print' },
        { src: `${DRAFTS}/slop-galaxy-2.webp`, alt: 'A galaxy-themed AI ad crowded with stickers', side: 'left', top: 45, width: 170, tilt: 6, out: 190, kind: 'print' },
        { src: `${DRAFTS}/slop-banner-1.webp`, alt: 'A loud green AI banner: get clear skin', side: 'right', top: -10, width: 200, tilt: 8, out: 90, kind: 'print' },
        { src: `${DRAFTS}/slop-luxury-2.webp`, alt: 'A gold “luxurious glow elixir” AI ad', side: 'right', top: 55, width: 170, tilt: -5, out: 200, kind: 'print' },
      ],
    },
    {
      id: 'taste',
      text: 'So we find studios with taste, bring them in, and supercharge them.',
      mark: { words: 'taste', how: 'circle' },
      note: { text: 'you can’t prompt taste', side: 'left' },
      props: [
        { src: `${CARDS}/herdunherd-card-v2.webp`, alt: '', side: 'left', top: -20, width: 230, tilt: -6, out: 90, kind: 'polaroid', caption: 'herd unherd' },
        { src: `${CARDS}/crafeed-card-v2.webp`, alt: '', side: 'left', top: 50, width: 180, tilt: 5, out: 200, kind: 'polaroid', caption: 'crafeed' },
        { src: `${CARDS}/ktlg-card-v2.webp`, alt: '', side: 'right', top: -25, width: 210, tilt: 7, out: 100, kind: 'polaroid', caption: 'ktlg' },
        { src: `${CARDS}/content-factory-card-v2.webp`, alt: '', side: 'right', top: 45, width: 190, tilt: -4, out: 200, kind: 'polaroid', caption: 'content factory' },
      ],
    },
    {
      id: 'outcomes',
      text: 'They get AI. They get outcomes.',
      mark: { words: 'outcomes', how: 'underline' },
      note: { text: 'more made, more sold', side: 'right' },
    },
    {
      id: 'human',
      text: 'So brands can make more, sell more, and still feel human.',
      mark: { words: 'still feel human', how: 'underline' },
      note: { text: 'that’s the whole point', side: 'left' },
      props: [
        { src: `${DRAFTS}/good.webp`, alt: 'A quiet, well-made serum ad on orange', side: 'right', top: -20, width: 230, tilt: 5, out: 120, kind: 'polaroid', caption: 'made with taste' },
      ],
    },
  ] satisfies Paragraph[] as Paragraph[],
  studiosLabel: 'Studios',
  studios: [
    {
      id: 'herdunherd',
      name: 'Herd Unherd',
      meta: 'Studio / Brand / Film / Social',
      line: 'Makes the one thing nobody in your feed is making.',
      tags: ['Brand', 'Film', 'Social'],
      poster: `${CARDS}/herdunherd-card-v2.webp`,
      alt: 'Herd Unherd’s site, its slot machine spinning',
      sticker: `${STICKERS}/herdunherd.webp`,
      folder: '#ff6a3d',
      link: 'https://content-factory-liard.vercel.app/herdunherd',
    },
    {
      id: 'content-factory',
      name: 'Content Factory',
      meta: 'Studio / Content / Every day',
      line: 'Ideas to posts, shipped every day.',
      tags: ['Content', 'Social', 'Daily'],
      poster: `${CARDS}/content-factory-card-v2.webp`,
      alt: 'Content Factory’s clay character at his night kiosk',
      sticker: `${STICKERS}/content-factory.webp`,
      folder: '#7b4dff',
      link: 'https://content-factory-liard.vercel.app/',
    },
    {
      id: 'crafeed',
      name: 'Crafeed',
      meta: 'Studio / Performance / Shopify',
      line: 'Paid ads, the creative in them, and the store they land on.',
      tags: ['Paid ads', 'Creative', 'Store'],
      poster: `${CARDS}/crafeed-card-v2.webp`,
      alt: 'Crafeed: performance marketing, creative and Shopify in one team',
      sticker: `${STICKERS}/crafeed.webp`,
      folder: '#ff8fb8',
      link: 'https://content-factory-liard.vercel.app/crafeed',
    },
    {
      id: '4lunches',
      name: '4Lunches',
      meta: 'Studio / Voice / Coming soon',
      line: 'Voice agents that answer every call in your brand’s voice.',
      tags: ['Voice', 'Agents'],
      poster: `${CARDS}/4lunches-card-v2.webp`,
      alt: 'A 4Lunches voice agent on a live call',
      sticker: `${STICKERS}/4lunches.webp`,
      folder: '#ffd43b',
    },
    {
      id: 'ktlg',
      name: 'KTLG',
      meta: 'Studio / Product pictures / Testing',
      line: 'Tests your product pictures and keeps the one that sells.',
      tags: ['Product photos', 'Testing'],
      poster: `${CARDS}/ktlg-card-v2.webp`,
      alt: 'KTLG’s site: a 3D garment turning on a red sweep',
      sticker: `${STICKERS}/ktlg.webp`,
      folder: '#35c98b',
      link: 'https://katalog-virid.vercel.app/',
    },
    // Jammie is off for now (Sai, 2026-12-16); keep for when it comes back.
    // {
    //   id: 'jammie',
    //   name: 'Jammie',
    //   meta: 'Studio / Ideas',
    //   line: 'An ideas feed for your store.',
    //   tags: ['Ideas'],
    //   poster: `${CARDS}/jammie-card-v2.webp`,
    //   alt: 'Jammie’s feed of ideas beside its waving mascot',
    //   sticker: `${STICKERS}/jammie.webp`,
    //   folder: '#ff4d6d',
    //   link: 'https://shop-os-feed.vercel.app/app.html',
    // },
    {
      id: 'sloosh',
      name: 'Sloosh',
      meta: 'Studio / Image / Video / Models',
      line: 'Every image and video model in one place.',
      tags: ['Image', 'Video', 'Models'],
      poster: `${CARDS}/sloosh-card-v2.webp`,
      video: `${CARDS}/sloosh-loop`,
      alt: 'A Sloosh film: a woman in a long black coat and her clones',
      sticker: `${STICKERS}/sloosh.webp`,
      folder: '#ff4d6d',
      link: 'https://sloosh.ai',
    },
  ] satisfies Studio[] as Studio[],
  warehouse: {
    title: 'A brand is a world model.',
    body: 'Every brand gets a Warehouse that remembers it, and every studio, Claude and ChatGPT included, works from it.',
    slips: [
      { id: 'remembers', title: 'What it remembers', tone: 'yellow', items: ['Who it talks to', 'What it’s tried', 'What worked, and why', 'Its logos, colours and type', 'Every picture it’s made'] },
      { id: 'reads', title: 'Who reads it', tone: 'blue', items: ['Every ShopOS studio', 'Claude', 'ChatGPT', 'Your own team'] },
    ],
    shot: { src: `${PRODUCT}/warehouse-folder.webp`, alt: 'A brand kit in the Warehouse: logos, colours and type, in files', caption: 'the kit, kept' },
  },
  contact: {
    title: 'Tell us what you’re building.',
    keys: [
      { id: 'mail', label: 'Email hi@shopos.ai', href: 'mailto:hi@shopos.ai', note: 'say hi, we write back', at: 'below' },
      { id: 'linkedin', label: 'ShopOS on LinkedIn', href: 'https://www.linkedin.com/company/shopos-ai/', note: 'the grown-up updates', at: 'above' },
      { id: 'instagram', label: 'ShopOS on Instagram', href: 'https://www.instagram.com/shop.os.ai/', note: 'the pretty stuff', at: 'below' },
      { id: 'x', label: 'ShopOS on X', href: 'https://x.com/shoposai', note: 'the loud thoughts', at: 'above' },
    ],
    place: 'Made with care in Bengaluru',
    legal: '© 2026 ShopOS',
  },
};
