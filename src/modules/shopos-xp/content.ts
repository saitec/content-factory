/**
 * Everything the ShopOS experience says and shows. The page is a faithful rebuild
 * of the layout and mechanics of davidwhyte.com/experience; only the words, the
 * links and the paintings are ShopOS's own.
 */

import { centredAt } from './lib/xp';

const CARDS = '/images/glass-home/cards';
const PAINT = '/images/shopos-xp';

export interface Studio {
  id: string;
  name: string;
  meta: string;
  line: string;
  /** Watercolour landscape on the sheet behind the scene. */
  painting: string;
  /** Watercolour subject cut out on paper in front of it. */
  subject: string;
  /** The studio's real work, which comes through when a painting is held. */
  work: string;
  link?: string;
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
  /** The picture held under the painting, and the part of it shown. */
  real: string;
  realCrop: Crop;
  /** Where it stands (bottom-centre) and how big, in world units. */
  pos: [number, number];
  size: [number, number];
  startAt: number;
  endAt: number;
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
    painting: `${PAINT}/herdunherd-painting.webp`,
    subject: `${PAINT}/herdunherd-subject.webp`,
    work: `${CARDS}/herdunherd-card-v2.webp`,
    link: 'https://content-factory-liard.vercel.app/herdunherd',
  },
  {
    id: 'content-factory',
    name: 'Content Factory',
    meta: 'Content · Social · Daily',
    line: 'Ideas to posts, shipped every day.',
    painting: `${PAINT}/content-factory-painting.webp`,
    subject: `${PAINT}/content-factory-subject.webp`,
    work: `${CARDS}/content-factory-card-v2.webp`,
    link: 'https://content-factory-liard.vercel.app/',
  },
  {
    id: 'crafeed',
    name: 'Crafeed',
    meta: 'Paid ads · Creative · Store',
    line: 'Paid ads, the creative in them, and the store they land on.',
    painting: `${PAINT}/crafeed-painting.webp`,
    subject: `${PAINT}/crafeed-subject.webp`,
    work: `${CARDS}/crafeed-card-v2.webp`,
    link: 'https://content-factory-liard.vercel.app/crafeed',
  },
  {
    id: '4lunches',
    name: '4Lunches',
    meta: 'Voice · Agents · Soon',
    line: 'Voice agents that answer every call in your brand’s voice.',
    painting: `${PAINT}/4lunches-painting.webp`,
    subject: `${PAINT}/4lunches-subject.webp`,
    work: `${CARDS}/4lunches-card-v2.webp`,
  },
  {
    id: 'ktlg',
    name: 'KTLG',
    meta: 'Product pictures · Testing',
    line: 'Tests your product pictures and keeps the one that sells.',
    painting: `${PAINT}/ktlg-painting.webp`,
    subject: `${PAINT}/ktlg-subject.webp`,
    work: `${CARDS}/ktlg-card-v2.webp`,
    link: 'https://katalog-virid.vercel.app/',
  },
  {
    id: 'sloosh',
    name: 'Sloosh',
    meta: 'Image · Video · Models',
    line: 'Every image and video model in one place.',
    painting: `${PAINT}/sloosh-painting.webp`,
    subject: `${PAINT}/sloosh-subject.webp`,
    work: `${CARDS}/sloosh-card-v2.webp`,
    link: 'https://sloosh.ai',
  },
];

/**
 * uv centres (from the top) for the cut-outs: `detail` is where the small patch is cut
 * from the landscape; `main` and `work` are where the held poster is cropped under each cut-out.
 */
const FOCUS: Record<string, { main: [number, number]; detail: [number, number]; paint: [number, number] }> = {
  herdunherd: { main: [0.5, 0.52], detail: [0.2, 0.62], paint: [0.4, 0.66] },
  'content-factory': { main: [0.5, 0.5], detail: [0.8, 0.4], paint: [0.3, 0.55] },
  crafeed: { main: [0.5, 0.5], detail: [0.25, 0.35], paint: [0.3, 0.5] },
  '4lunches': { main: [0.5, 0.5], detail: [0.78, 0.6], paint: [0.4, 0.36] },
  ktlg: { main: [0.5, 0.5], detail: [0.22, 0.55], paint: [0.62, 0.6] },
  sloosh: { main: [0.48, 0.5], detail: [0.8, 0.5], paint: [0.45, 0.68] },
};

const SCENE_X0 = 3.2;
const SCENE_GAP = 9.4;

function scenePapers(s: Studio, i: number): Paper[] {
  const sx = SCENE_X0 + i * SCENE_GAP;
  const focus = FOCUS[s.id];
  const at = (x: number, lead: number) => Math.max(0, centredAt(x) - lead);
  const until = (x: number) => centredAt(x) + 2.4;
  const back: Paper = {
    id: `${s.id}-back`,
    scene: i,
    shape: 'sheet',
    art: s.painting,
    // The paintings are 3:2 and the sheet is 1.6:1, so trim a little off the top and bottom.
    crop: { x: 0.5, y: 0.5, w: 1, h: 0.94 },
    real: s.work,
    realCrop: { x: 0.5, y: 0.5, w: 1, h: 1 },
    pos: [sx + 0.9, -2.6],
    size: [7.4, 4.62],
    startAt: i === 0 ? 0.4 : at(sx + 0.9, 3),
    endAt: until(sx + 0.9),
    title: 'Open the studio',
    seed: i * 3 + 1,
  };
  const main: Paper = {
    id: `${s.id}-main`,
    scene: i,
    shape: 'blob',
    art: s.subject,
    // The subject sits small in the middle of its square sheet: cut in close around it.
    crop: { x: 0.5, y: 0.52, w: 0.72, h: 0.68 },
    real: s.work,
    realCrop: { x: focus.main[0], y: focus.main[1], w: 0.42, h: 0.62 },
    pos: [sx - 1.0, 0.8],
    size: [3.5, 3.3],
    startAt: i === 0 ? 0 : at(sx - 1.3, 4),
    endAt: until(sx - 1.3),
    seed: i * 3 + 2,
  };
  const detail: Paper = {
    id: `${s.id}-detail`,
    scene: i,
    shape: 'blob',
    art: s.painting,
    crop: { x: focus.paint[0], y: focus.paint[1], w: 0.3, h: 0.47 },
    real: s.work,
    realCrop: { x: focus.detail[0], y: focus.detail[1], w: 0.26, h: 0.38 },
    pos: [sx + 3.6, 1.7],
    size: [1.8, 1.7],
    startAt: i === 0 ? 1.25 : at(sx + 3.9, 4.5),
    endAt: until(sx + 3.9),
    seed: i * 3 + 3,
  };
  return [back, main, detail];
}

export const papers: Paper[] = studios.flatMap(scenePapers);

/** The words down the left of the experience. A block is a stanza; `from` is its small source line. */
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
      { label: 'Home', href: '/shopos-website', active: false },
      { label: 'Studios', sub: 'ShopOS', href: '#studios', active: true, hover: 'Six studios with taste' },
    ],
    signIn: { label: 'hi@shopos.ai', href: 'mailto:hi@shopos.ai' },
    cta: { label: 'Let’s chat', href: 'mailto:hi@shopos.ai' },
  },
  loader: {
    loading: 'Loading',
    enter: 'Enter',
    description: 'Walk through ShopOS: six studios with taste, painted as you go',
  },
  scrollHint: 'Scroll to explore',
  back: 'Back',
  cursor: { text: 'Read it all', hold: 'Hold to see the work' },
  stanzas: [
    {
      lines: ['We’re ShopOS.', 'We find studios', 'with taste,', 'bring them in,', 'and hand them', 'the best of AI.'],
      from: '(from “What we do”)',
    },
    {
      lines: [
        'The internet is filling up',
        'with bots',
        'talking to bots.',
        '',
        'Moving at the speed of AI',
        'shouldn’t mean',
        'making slop.',
      ],
      from: '(from “A note on taste”)',
    },
    {
      lines: [
        'Herd Unherd',
        'makes the one thing',
        'nobody in your feed',
        'is making.',
        '',
        'Content Factory',
        'turns ideas into posts,',
        'every day.',
        '',
        'Crafeed runs the ads,',
        'the creative in them,',
        'and the store they land on.',
        '',
        '4Lunches answers',
        'every call',
        'in your brand’s voice.',
        '',
        'KTLG tests',
        'your product pictures',
        'and keeps the one that sells.',
        '',
        'Sloosh puts every image',
        'and video model',
        'in one place.',
        '',
        'And under all of them,',
        'a Warehouse',
        'that remembers your brand.',
      ],
      from: '(from “Six studios, one memory”)',
    },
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
    restart: 'Restart the experience',
    credit: 'A ShopOS rebuild of the David Whyte Experience by Immersive Garden.',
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
