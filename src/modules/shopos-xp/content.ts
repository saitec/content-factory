/**
 * Everything the ShopOS site says and shows, in the order it is seen:
 * an opening on stone (after immersive-g.com), the studios on black, then the story,
 * walked through as watercolours that paint themselves (after davidwhyte.com/experience).
 */

import { centredAt } from './lib/xp';

const CARDS = '/images/glass-home/cards';
const STORY = '/images/shopos-xp/story';
const RELIEF = '/images/shopos-xp/relief';

export interface Studio {
  id: string;
  name: string;
  meta: string;
  /** One line, set large beside the work. */
  line: string;
  /** A few sentences more, under the line. */
  detail: string;
  poster: string;
  /** A looping clip that plays over the poster, where the studio has one. */
  video?: { mp4: string; webm: string };
  link?: string;
}

/** One beat of the story: a landscape on the sheet behind, a subject cut out in front. */
export interface Scene {
  id: string;
  title: string;
  line: string;
  painting: string;
  subject: string;
  /** uv centre (from the top) of the patch of landscape cut out as the small third sheet. */
  detail: [number, number];
}

export interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** One sheet of painted paper standing in the scene. */
export interface Paper {
  id: string;
  scene: number;
  /** `sheet`: a whole painting on a sheet with ragged edges. `blob`: a cut-out patch of it. */
  shape: 'sheet' | 'blob';
  art: string;
  /** Part of the picture shown: centre and size in uv (0–1). */
  crop: Crop;
  /** Where it stands (bottom-centre) and how big, in world units. */
  pos: [number, number];
  size: [number, number];
  startAt: number;
  endAt: number;
  /** Seconds to wait after the story starts, so the first scene comes up one sheet at a time. */
  delay?: number;
  /** The scene's main painting carries the label that opens it full screen. */
  title?: string;
  seed: number;
}

export const studios: Studio[] = [
  {
    id: 'herdunherd',
    name: 'Herd Unherd',
    meta: 'Brand · Film · Social',
    line: 'Makes the one thing nobody in your feed is making.',
    detail: 'A brand and film studio for the work that has to stop the scroll: launch films, brand worlds and the odd pink sheep.',
    poster: `${CARDS}/herdunherd-card-v2.webp`,
    link: 'https://content-factory-liard.vercel.app/herdunherd',
  },
  {
    id: 'content-factory',
    name: 'Content Factory',
    meta: 'Content · Social · Daily',
    line: 'Turns ideas into posts, every day.',
    detail: 'Posts, reels and carousels shipped daily in your voice, planned from what your audience actually responds to.',
    poster: `${CARDS}/content-factory-card-v2.webp`,
    link: 'https://content-factory-liard.vercel.app/',
  },
  {
    id: 'crafeed',
    name: 'Crafeed',
    meta: 'Paid ads · Creative · Store',
    line: 'Runs the ads, the creative in them, and the store they land on.',
    detail: 'Performance creative tested every week, with the landing pages and store fixes that turn clicks into orders.',
    poster: `${CARDS}/crafeed-card-v2.webp`,
    link: 'https://content-factory-liard.vercel.app/crafeed',
  },
  {
    id: '4lunches',
    name: '4Lunches',
    meta: 'Voice · Agents · Soon',
    line: 'Answers every call in your brand’s voice.',
    detail: 'Voice agents that pick up, know your products and sound like you, day and night.',
    poster: `${CARDS}/4lunches-card-v2.webp`,
  },
  {
    id: 'ktlg',
    name: 'KTLG',
    meta: 'Product pictures · Testing',
    line: 'Tests your product pictures and keeps the one that sells.',
    detail: 'Every product shot made in many versions, put in front of buyers, and narrowed to the one that converts.',
    poster: `${CARDS}/ktlg-card-v2.webp`,
    link: 'https://katalog-virid.vercel.app/',
  },
  {
    id: 'sloosh',
    name: 'Sloosh',
    meta: 'Image · Video · Models',
    line: 'Puts every image and video model in one place.',
    detail: 'The studio floor the others work on: every frontier image and video model, your brand kit and your Warehouse, side by side.',
    poster: `${CARDS}/sloosh-card-v2.webp`,
    video: { mp4: `${CARDS}/sloosh-loop.mp4`, webm: `${CARDS}/sloosh-loop.webm` },
    link: 'https://sloosh.ai',
  },
];

export const scenes: Scene[] = [
  { id: 'slop', title: 'Bots talking to bots', line: 'The internet is filling up with things nobody chose.', painting: `${STORY}/slop-painting.webp`, subject: `${STORY}/slop-subject.webp`, detail: [0.42, 0.62] },
  { id: 'speed', title: 'The speed of AI', line: 'Fast doesn’t have to mean careless.', painting: `${STORY}/speed-painting.webp`, subject: `${STORY}/speed-subject.webp`, detail: [0.6, 0.55] },
  { id: 'taste', title: 'This one', line: 'Taste is the eye that picks one out of a hundred.', painting: `${STORY}/taste-painting.webp`, subject: `${STORY}/taste-subject.webp`, detail: [0.3, 0.7] },
  { id: 'studios', title: 'Bringing them in', line: 'We find studios that have it, and bring them home.', painting: `${STORY}/studios-painting.webp`, subject: `${STORY}/studios-subject.webp`, detail: [0.55, 0.6] },
  { id: 'warehouse', title: 'The Warehouse', line: 'One memory of your brand, under every studio.', painting: `${STORY}/warehouse-painting.webp`, subject: `${STORY}/warehouse-subject.webp`, detail: [0.24, 0.55] },
  { id: 'ai', title: 'The best of AI', line: 'The machines do the making. Taste stays human.', painting: `${STORY}/ai-painting.webp`, subject: `${STORY}/ai-subject.webp`, detail: [0.42, 0.6] },
];

const SCENE_X0 = 3.2;
const SCENE_GAP = 9.4;

function scenePapers(s: Scene, i: number): Paper[] {
  const sx = SCENE_X0 + i * SCENE_GAP;
  const at = (x: number, lead: number) => Math.max(0, centredAt(x) - lead);
  const until = (x: number) => centredAt(x) + 2.4;
  // The paintings are 3:2 and the sheet is 1.6:1, so trim a little off the top and bottom.
  const sheetCrop: Crop = { x: 0.5, y: 0.5, w: 1, h: 0.94 };
  // The subject sits small in the middle of its square sheet: cut in close around it.
  const subjectCrop: Crop = { x: 0.5, y: 0.52, w: 0.72, h: 0.68 };
  const detailCrop: Crop = { x: s.detail[0], y: s.detail[1], w: 0.3, h: 0.47 };
  return [
    {
      id: `${s.id}-back`,
      scene: i,
      shape: 'sheet',
      art: s.painting,
      crop: sheetCrop,
      pos: [sx + 0.9, -2.6],
      size: [7.4, 4.62],
      startAt: i === 0 ? 0 : at(sx + 0.9, 3),
      delay: i === 0 ? 0.5 : 0,
      endAt: until(sx + 0.9),
      title: 'Open the painting',
      seed: i * 3 + 1,
    },
    {
      id: `${s.id}-main`,
      scene: i,
      shape: 'blob',
      art: s.subject,
      crop: subjectCrop,
      pos: [sx - 1.0, 0.8],
      size: [3.5, 3.3],
      startAt: i === 0 ? 0 : at(sx - 1.3, 4),
      endAt: until(sx - 1.3),
      seed: i * 3 + 2,
    },
    {
      id: `${s.id}-detail`,
      scene: i,
      shape: 'blob',
      art: s.painting,
      crop: detailCrop,
      pos: [sx + 3.6, 1.7],
      size: [1.8, 1.7],
      startAt: i === 0 ? 0 : at(sx + 3.9, 4.5),
      delay: i === 0 ? 1.3 : 0,
      endAt: until(sx + 3.9),
      seed: i * 3 + 3,
    },
  ];
}

export const papers: Paper[] = scenes.flatMap(scenePapers);

/** Camera time at which each scene is best seen: its subject just left of the middle. */
export const sceneTimes: number[] = scenes.map((_, i) => centredAt(SCENE_X0 + i * SCENE_GAP - 1.3) - 0.4);

/** Plaster reliefs set into the stone of the opening. */
export const reliefs = {
  bird: `${RELIEF}/bird.webp`,
  hand: `${RELIEF}/hand.webp`,
  sheep: `${RELIEF}/sheep.webp`,
  shell: `${RELIEF}/shell.webp`,
};

/** The words down the left of the story. A block is a stanza; `from` is its small source line. */
export interface Stanza {
  lines: string[];
  from?: string;
}

export const content = {
  meta: { title: 'ShopOS · Studios with taste' },
  banner: { label: 'Six studios, one memory of your brand. Meet the Warehouse →', href: '#warehouse' },
  header: {
    logo: 'ShopOS',
    pages: [
      { label: 'Home', href: '/shopos-website', active: true },
      { label: 'Studios', sub: 'ShopOS', href: '#studios', active: false, hover: 'Six studios with taste' },
    ],
    signIn: { label: 'hi@shopos.ai', href: 'mailto:hi@shopos.ai' },
    cta: { label: 'Let’s chat', href: 'mailto:hi@shopos.ai' },
  },
  loader: {
    loading: 'Loading',
    enter: 'Enter',
    description: 'ShopOS: studios with taste, and a story painted as you go',
  },
  opening: {
    mark: 'ShopOS',
    tagline: 'Studios with taste, and the best of AI',
    scroll: 'Scroll down',
    statement: 'We find creative studios with taste, bring them in, and hand them the best of AI, so nothing your brand makes comes out as slop.',
    approachLabel: 'What we do',
    approach:
      'Six studios and one memory of your brand. Brand, film, content, ads, product pictures and voice, all reading from the Warehouse, so every studio starts where the last one left off.',
  },
  studiosPage: {
    label: 'The studios',
    title: 'Six studios with taste',
    intro: 'Each one is a team of people who know good work when they see it, working with the best of AI and one memory of your brand.',
    visit: 'Visit',
    soon: 'Coming soon',
  },
  scrollHint: 'Scroll to explore',
  back: 'Back',
  cursor: { text: 'Read it all', open: 'Open' },
  stanzas: [
    { lines: ['The internet is filling up', 'with bots', 'talking to bots.'], from: '(from “A note on taste”)' },
    { lines: ['Moving at the speed of AI', 'shouldn’t mean', 'making slop.'] },
    { lines: ['Taste is the eye', 'that looks at a hundred', 'and says:', 'not that one.', 'This one.'] },
    { lines: ['So we find studios', 'that have it,', 'and bring them in.'], from: '(from “What we do”)' },
    {
      lines: ['Under all of them,', 'a Warehouse', 'that remembers your brand:', 'who you talk to,', 'what you tried,', 'what worked.'],
    },
    { lines: ['Then we hand them', 'the best of AI.', '', 'The machines do the making.', 'Taste stays human.'] },
  ] satisfies Stanza[] as Stanza[],
  after: {
    title: 'Become a ShopOS brand',
    description:
      'Six studios with taste, working from one memory of your brand. New studios join as we find them, and every one of them starts where the last left off.',
    benefitsTitle: 'What you get',
    benefits: [
      { title: 'Studios with taste', info: 'Brand, film, content, ads, product pictures and voice, working as one team.' },
      { title: 'A Warehouse', info: 'Your brand’s memory: who you talk to, what you’ve tried and what worked.' },
      { title: 'The best of AI', info: 'Every studio works with Claude & ChatGPT, reading from your Warehouse, so nothing comes out as slop.' },
    ],
    ctas: [
      { note: 'Start with one studio, add the rest later', label: 'Let’s chat · hi@shopos.ai', href: 'mailto:hi@shopos.ai' },
      { note: 'Follow what the studios are making', label: 'Follow on LinkedIn', href: 'https://www.linkedin.com/company/shopos-ai/' },
    ],
    faqTitle: 'Commonly Asked Questions',
    faq: [
      {
        q: 'What is ShopOS?',
        a: 'A roll-up of creative studios with taste. We bring them in, give them the best of AI and a shared memory of your brand, and they make the things your brand needs.',
      },
      {
        q: 'Is everything made by AI?',
        a: 'No. People with taste decide what gets made and what’s good. AI does the heavy lifting in between, so it’s faster without turning into slop.',
      },
      {
        q: 'What is the Warehouse?',
        a: 'Your brand’s memory: logos, colours, type, who you talk to, what you’ve tried and what worked. Every studio reads from it, and so do Claude & ChatGPT.',
      },
      {
        q: 'Can we start with one studio?',
        a: 'Yes. Start with the one you need. The Warehouse comes with it, so the next studio starts where the last one left off.',
      },
      { q: 'How do we start?', a: 'Write to hi@shopos.ai with what you’re building, and we’ll write back.' },
    ],
    share: { label: 'Share the experience', url: 'https://shopos.ai' },
    footerSubtitle: 'Studios with taste',
    footerTitle: 'ShopOS',
    restart: 'Back to the top',
    credit: 'After the work of Immersive Garden.',
  },
  footer: {
    links: [
      { label: 'Studios', href: '#studios' },
      { label: 'Warehouse', href: '#warehouse' },
      { label: 'Sloosh', href: 'https://sloosh.ai' },
    ],
    blocks: [
      {
        title: 'Sloosh',
        description: 'Every image and video model in one place.',
        cta: { label: 'Discover Sloosh', href: 'https://sloosh.ai' },
      },
      {
        title: 'Get in touch',
        description: 'Tell us what you’re building. We write back.',
        cta: { label: 'Write to us', href: 'mailto:hi@shopos.ai' },
      },
    ],
    smallLinks: [
      { label: 'Herd Unherd', href: 'https://content-factory-liard.vercel.app/herdunherd' },
      { label: 'Content Factory', href: 'https://content-factory-liard.vercel.app/' },
      { label: 'Crafeed', href: 'https://content-factory-liard.vercel.app/crafeed' },
    ],
    copyright: 'ShopOS, Bengaluru · 2026',
    socials: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/shopos-ai/' },
      { label: 'Instagram', href: 'https://www.instagram.com/shop.os.ai/' },
      { label: 'X', href: 'https://x.com/shoposai' },
    ],
  },
};
