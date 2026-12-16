/** Everything the wall says and shows, in the order you walk past it. */

const CARDS = '/images/glass-home/cards';

export type ArtId =
  | 'hands'
  | 'bots'
  | 'rider'
  | 'fire'
  | 'herd'
  | 'factory'
  | 'crafeed'
  | 'lunches'
  | 'ktlg'
  | 'sloosh'
  | 'warehouse'
  | 'end';

export interface Studio {
  name: string;
  meta: string;
  line: string;
  poster: string;
  alt: string;
  link?: string;
}

export interface Stop {
  id: string;
  art: ArtId;
  /** Painting size in art units (1 unit = 0.0055 wall-heights). */
  box: [number, number];
  /** Centre along the wall, in wall-heights. */
  x: number;
  kind: 'title' | 'line' | 'studio' | 'warehouse' | 'end';
  /** Big serif line(s) under the painting. */
  lines: string[];
  /** Small line under that, or the studio's one line. */
  sub?: string;
  studio?: Studio;
}

export const WALL_LENGTH = 19.6;

export const content = {
  meta: { title: 'ShopOS · Studios with taste, painted on one wall.' },
  top: { mail: 'hi@shopos.ai', say: 'Say hi' },
  loader: 'Six studios, painted on one wall.',
  scrollHint: 'Scroll to explore',
  holdHint: 'hold the painting',
  seeWork: 'See the work',
  back: 'Back',
  stops: [
    {
      id: 'hello',
      art: 'hands',
      box: [150, 100],
      x: 0.95,
      kind: 'title',
      lines: ['We’re ShopOS.'],
      sub: 'We roll up studios with taste and hand them the best of AI.',
    },
    {
      id: 'bots',
      art: 'bots',
      box: [160, 100],
      x: 2.55,
      kind: 'line',
      lines: ['The internet is filling up', 'with bots talking to bots.'],
    },
    {
      id: 'speed',
      art: 'rider',
      box: [160, 100],
      x: 4.15,
      kind: 'line',
      lines: ['Moving at the speed of AI', 'shouldn’t mean making slop.'],
    },
    {
      id: 'roof',
      art: 'fire',
      box: [160, 100],
      x: 5.75,
      kind: 'line',
      lines: ['So we find studios with taste,', 'bring them in, and supercharge them.'],
      sub: 'Six of them, so far.',
    },
    {
      id: 'herdunherd',
      art: 'herd',
      box: [160, 100],
      x: 7.4,
      kind: 'studio',
      lines: ['Herd Unherd'],
      studio: {
        name: 'Herd Unherd',
        meta: 'Brand · Film · Social',
        line: 'Makes the one thing nobody in your feed is making.',
        poster: `${CARDS}/herdunherd-card-v2.webp`,
        alt: 'Herd Unherd: a pink sheep in a grey flock',
        link: 'https://content-factory-liard.vercel.app/herdunherd',
      },
    },
    {
      id: 'content-factory',
      art: 'factory',
      box: [160, 100],
      x: 9.0,
      kind: 'studio',
      lines: ['Content Factory'],
      studio: {
        name: 'Content Factory',
        meta: 'Content · Social · Daily',
        line: 'Ideas to posts, shipped every day.',
        poster: `${CARDS}/content-factory-card-v2.webp`,
        alt: 'Content Factory’s clay character at his night kiosk',
        link: 'https://content-factory-liard.vercel.app/',
      },
    },
    {
      id: 'crafeed',
      art: 'crafeed',
      box: [160, 100],
      x: 10.6,
      kind: 'studio',
      lines: ['Crafeed'],
      studio: {
        name: 'Crafeed',
        meta: 'Paid ads · Creative · Store',
        line: 'Paid ads, the creative in them, and the store they land on.',
        poster: `${CARDS}/crafeed-card-v2.webp`,
        alt: 'Crafeed: a little clay studio in a box',
        link: 'https://content-factory-liard.vercel.app/crafeed',
      },
    },
    {
      id: '4lunches',
      art: 'lunches',
      box: [160, 100],
      x: 12.2,
      kind: 'studio',
      lines: ['4Lunches'],
      studio: {
        name: '4Lunches',
        meta: 'Voice · Agents · Soon',
        line: 'Voice agents that answer every call in your brand’s voice.',
        poster: `${CARDS}/4lunches-card-v2.webp`,
        alt: 'A 4Lunches voice wave in a glass sphere',
      },
    },
    {
      id: 'ktlg',
      art: 'ktlg',
      box: [160, 100],
      x: 13.8,
      kind: 'studio',
      lines: ['KTLG'],
      studio: {
        name: 'KTLG',
        meta: 'Product pictures · Testing',
        line: 'Tests your product pictures and keeps the one that sells.',
        poster: `${CARDS}/ktlg-card-v2.webp`,
        alt: 'KTLG: a garment on a red sweep',
        link: 'https://katalog-virid.vercel.app/',
      },
    },
    {
      id: 'sloosh',
      art: 'sloosh',
      box: [160, 100],
      x: 15.4,
      kind: 'studio',
      lines: ['Sloosh'],
      studio: {
        name: 'Sloosh',
        meta: 'Image · Video · Models',
        line: 'Every image and video model in one place.',
        poster: `${CARDS}/sloosh-card-v2.webp`,
        alt: 'Sloosh: a woman in a long black coat and her clones',
        link: 'https://sloosh.ai',
      },
    },
    {
      id: 'warehouse',
      art: 'warehouse',
      box: [180, 112],
      x: 17.1,
      kind: 'warehouse',
      lines: ['A brand is a world model.'],
      sub: 'Every brand gets a Warehouse that remembers it: who it talks to, what it’s tried, what worked. Every studio works from it, and so do Claude & ChatGPT.',
    },
    {
      id: 'end',
      art: 'end',
      box: [160, 100],
      x: 18.75,
      kind: 'end',
      lines: ['Let’s make something', 'with taste.'],
      sub: 'Your hand goes up next.',
    },
  ] satisfies Stop[] as Stop[],
  after: {
    kicker: 'Work with ShopOS',
    title: 'Bring your brand to the wall.',
    body: 'The internet is filling up with bots talking to bots. We find studios with taste, bring them in and supercharge them, so brands make more, sell more, and still feel human.',
    getTitle: 'What you get',
    gets: [
      { t: 'Studios with taste', d: 'Six studios, from brand and film to ads, product pictures and voice, working as one.' },
      { t: 'A Warehouse', d: 'Your brand’s memory: who you talk to, what you’ve tried, what worked. Every studio starts from it.' },
      { t: 'The best of AI', d: 'Every studio works with Claude & ChatGPT, reading from your Warehouse, so nothing comes out as slop.' },
    ],
    ctas: [
      { note: 'Tell us what you’re building. We write back.', label: 'Let’s chat · hi@shopos.ai', href: 'mailto:hi@shopos.ai' },
      { note: 'Based in Bengaluru, working everywhere.', label: 'Follow along on LinkedIn', href: 'https://www.linkedin.com/company/shopos-ai/' },
    ],
    faqTitle: ['Commonly', 'asked questions'],
    faq: [
      { q: 'What is ShopOS?', a: 'A roll-up of creative studios with taste. We bring them in, give them the best of AI and a shared memory of your brand, and they make the things your brand needs.' },
      { q: 'Is everything made by AI?', a: 'No. People with taste decide what gets made and what’s good. AI does the heavy lifting in between, so it’s faster without turning into slop.' },
      { q: 'What is the Warehouse?', a: 'Your brand’s memory: logos, colours, type, who you talk to, what you’ve tried and what worked. Every studio reads from it, and so do Claude & ChatGPT.' },
      { q: 'Can we start with one studio?', a: 'Yes. Start with the one you need. The Warehouse comes with it, so the next studio starts where the last one left off.' },
      { q: 'How do we start?', a: 'Write to hi@shopos.ai with what you’re building, and we’ll write back.' },
    ],
  },
  footer: {
    share: 'Share the wall',
    shareUrl: 'https://shopos.ai',
    subtitle: 'Studios with taste',
    title: 'ShopOS',
    restart: 'Paint the wall again',
    socials: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/shopos-ai/' },
      { label: 'Instagram', href: 'https://www.instagram.com/shop.os.ai/' },
      { label: 'X', href: 'https://x.com/shoposai' },
    ],
    credit: 'Painted in code by ShopOS ✱ Bengaluru · © 2026',
    after: 'After the rock shelters of Bhimbetka, and the David Whyte Experience.',
  },
};
