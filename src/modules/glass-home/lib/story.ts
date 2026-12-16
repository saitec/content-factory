/**
 * What comes up around each paragraph of the story:
 *   drafts:  a few drafts for one brief each side, all slop; a scroll on,
 *            the good one turns up among them as "taste" is marked.
 *   acquire: the studios' logos as letter stickers, cut to their shape; some
 *            flat, some with a corner peeling, never the same corner twice
 *            in a row. Stuck down, they don't move.
 *   memory:  the Warehouse: a brand's folder open one side, a search across
 *            its folders the other.
 *   models:  Sloosh's models, half the page each side.
 *   harness: the brand's taste at work in a chat, in Claude one side and in
 *            ChatGPT the other (cards of our own, not either app's screen).
 *   human:   nothing; the whole line is marked.
 *
 * Placed pieces (stickers, screens, chats): x and y place a piece from the middle of the screen, as a
 * share of half its width and height (-1 the left or top edge, 1 the right
 * or bottom); h is its height in screen heights; r its tilt in degrees.
 * Grid pieces are laid out by Story.tsx on the paper's dot grid, filling the
 * room either side of the text, nearest the text first.
 */

const PRODUCT = '/images/glass-home/product';
const DRAFTS = '/images/glass-home/story/drafts';
const STICKERS = '/images/glass-home/story/stickers';

/** A piece on the grid: a draft. */
export interface GridItem {
  src: string;
  /** The picture that turns up in this one's place on the reveal (the good draft). */
  reveal?: string;
}

/** Where a piece placed by hand goes, and its size. */
interface Placed {
  /** Width over height. */
  aspect: number;
  x: number;
  y: number;
  h: number;
  r: number;
  /** Where it goes on a phone. */
  phone: [number, number];
}

/** A studio's logo as a sticker. */
export interface Sticker extends Placed {
  kind: 'sticker';
  src: string;
}

/** A screen from one of our products, as captured (scripts/glass-home/capture_product.mjs). */
export interface Shot extends Placed {
  kind: 'screen';
  src: string;
}

/** A chat in an assistant with the Warehouse plugged in: asked, the Warehouse read, answered. */
export interface Chat extends Placed {
  kind: 'chat';
  app: string;
  ask: string;
  /** The Warehouse folders it reads. */
  read: string;
  answer: string[];
}

export type Piece = Sticker | Shot | Chat;

export interface StoryGrid {
  /** Width over height of a cell. */
  aspect: number;
  /** Cell pitch to try first, in px (a multiple of the paper's 28); shrunk until every item fits. */
  pitch: number;
}

/** A scene is laid on the grid, or is pieces (or nothing) placed by hand. */
export type StoryScene = { grid: StoryGrid; items: GridItem[] } | { grid?: undefined; items: Piece[] };

/**
 * A studio's sticker, made in Sloosh from its logo and cut out of its green
 * screen (scripts/glass-home/cut_stickers.py): w and h its size in px as
 * written, at three times the size it shows on a 900 px tall screen.
 */
const sticker = (
  name: string,
  w: number,
  h: number,
  x: number,
  y: number,
  r: number,
  phone: [number, number]
): Sticker => ({
  kind: 'sticker',
  src: `${STICKERS}/${name}.webp`,
  aspect: w / h,
  x,
  y,
  h: h / 3 / 900,
  r,
  phone,
});

/** Slop for one brief, made with Sloosh: six kinds of bad AI ad, a few takes each. */
const SLOP = [
  'galaxy-1', 'bland-1', 'luxury-1', 'template-1', 'glitter-1', 'banner-1', 'galaxy-2', 'bland-2',
  'luxury-2', 'template-2', 'glitter-2', 'banner-2', 'galaxy-3', 'luxury-3', 'template-3', 'glitter-3',
  'banner-3', 'bland-4', 'galaxy-4', 'luxury-4', 'template-4', 'glitter-4', 'banner-4',
].map((f) => `${DRAFTS}/slop-${f}.webp`);
/** The ones shown: one of each kind, three a side (the first is where the good one turns up). */
const SHOWN = [0, 1, 3, 2, 5, 10];

/** A product screen: w and h its size in px, so it keeps its shape; h is screen heights. */
const shot = (
  name: string,
  w: number,
  h: number,
  size: number,
  x: number,
  y: number,
  r: number,
  phone: [number, number]
): Shot => ({ kind: 'screen', src: `${PRODUCT}/${name}.webp`, aspect: w / h, x, y, h: size, r, phone });

/** By the story's paragraph ids (content.story.parts). */
export const STORY_SCENES: Record<string, StoryScene> = {
  // A few drafts either side, large: all slop, until the one that's right turns up.
  drafts: {
    grid: { aspect: 4 / 5, pitch: 196 },
    items: SHOWN.map((n, i) => ({
      src: SLOP[n],
      reveal: i === 0 ? `${DRAFTS}/good.webp` : undefined,
    })),
  },
  // The studios ShopOS has brought in: their logos as stickers, a column each side.
  acquire: {
    items: [
      // On a phone: three above the text, four below, two to a row.
      sticker('herdunherd', 873, 247, -0.62, -0.6, -4, [-0.42, -0.74]),
      sticker('content-factory', 615, 351, -0.7, -0.18, 5, [-0.5, -0.46]),
      sticker('crafeed', 996, 217, -0.66, 0.22, -3, [-0.42, 0.44]),
      sticker('sloosh', 665, 325, -0.7, 0.62, 6, [-0.5, 0.72]),
      sticker('4lunches', 1003, 215, 0.64, -0.56, 4, [0.44, -0.6]),
      sticker('ktlg', 746, 290, 0.7, -0.04, -5, [0.5, 0.4]),
      sticker('jammie', 794, 272, 0.62, 0.48, 3, [0.44, 0.68]),
    ],
  },
  // The Warehouse: one brand's folder open, and a search across all of them.
  memory: {
    items: [
      shot('warehouse-folder', 1300, 972, 0.31, -0.69, -0.14, -2, [-0.22, -0.6]),
      shot('warehouse-search', 1300, 833, 0.26, 0.69, 0.18, 2.5, [0.22, 0.6]),
    ],
  },
  // Sloosh: its models, a half of the page each side (its top is the pillar card's).
  models: {
    items: [
      shot('sloosh-grid', 1300, 1129, 0.33, -0.69, 0.12, 2, [-0.22, -0.6]),
      shot('sloosh-grid-right', 1300, 1129, 0.33, 0.69, -0.12, -2.5, [0.22, 0.6]),
    ],
  },
  // The same Warehouse, read from inside Claude and inside ChatGPT.
  harness: {
    items: [
      {
        kind: 'chat',
        app: 'In Claude',
        ask: 'Three launch captions for Olio’s new menu, in our voice.',
        read: 'Brand kit, Rules',
        answer: [
          'Proper pizza, properly hot. The new menu’s here.',
          'Eight new pies. 485°C. Ninety seconds. You know what to do.',
          'New menu, same oven. Come hungry.',
        ],
        aspect: 0.9,
        x: -0.68,
        y: -0.06,
        h: 0.42,
        r: -1.5,
        phone: [-0.2, -0.55],
      },
      {
        kind: 'chat',
        app: 'In ChatGPT',
        ask: 'Write Friday’s offer email, short. Use the reel we posted.',
        read: 'Brand kit, Media',
        answer: [
          'Subject: Friday’s on us (almost)',
          'Two pies, one price, all Friday. The oven’s already at 485°C.',
          'Attached: friday-offer-reel.mp4',
        ],
        aspect: 0.9,
        x: 0.68,
        y: 0.08,
        h: 0.42,
        r: 2,
        phone: [0.2, 0.55],
      },
    ],
  },
  human: { items: [] },
};
