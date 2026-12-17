/**
 * Everything the ShopOS site says and shows, in the order it is seen:
 * a loader of studio logos (flat, or 3D with ?loader=3d), an intro on a ruled grid, the studios as a stack of cards,
 * the story as six paintings that turn from blue dither to colour, and the way in.
 */

const IMG = "/images/shopos-grid";
const CARDS = "/images/glass-home/cards";

export interface Studio {
  id: string;
  name: string;
  /** One of the panel's filters. */
  category: string;
  meta: string;
  line: string;
  detail: string;
  poster: string;
  video?: { mp4: string; webm: string };
  link?: string;
  /** Two colours for the grainy gradient behind the poster. */
  glow: [string, string];
  /** The studio's wordmark in ink for white, and its width over its height; none means type. */
  wordmark?: { src: string; ratio: number };
}

export const studios: Studio[] = [
  {
    id: "herdunherd",
    wordmark: { src: `${IMG}/wordmarks/herdunherd.png`, ratio: 900 / 112 },
    name: "Herd Unherd",
    category: "brand",
    meta: "Brand · Film · Social",
    line: "Makes the one thing nobody in your feed is making.",
    detail:
      "A brand and film studio for the work that has to stop the scroll: launch films, brand worlds and the odd pink sheep.",
    poster: `${CARDS}/herdunherd-card-v2.webp`,
    link: "https://content-factory-liard.vercel.app/herdunherd",
    glow: ["#ff9db5", "#ffd3c2"],
  },
  {
    id: "content-factory",
    wordmark: { src: `${IMG}/wordmarks/content-factory.png`, ratio: 332 / 180 },
    name: "Content Factory",
    category: "content",
    meta: "Content · Social · Daily",
    line: "Turns ideas into posts, every day.",
    detail:
      "Posts, reels and carousels shipped daily in your voice, planned from what your audience actually responds to.",
    poster: `${CARDS}/content-factory-card-v2.webp`,
    link: "https://content-factory-liard.vercel.app/",
    glow: ["#b6e36b", "#e5f5b8"],
  },
  {
    id: "crafeed",
    wordmark: { src: `${IMG}/wordmarks/crafeed.png`, ratio: 900 / 157 },
    name: "Crafeed",
    category: "ads",
    meta: "Paid ads · Creative · Store",
    line: "Runs the ads, the creative in them, and the store they land on.",
    detail:
      "Performance creative tested every week, with the landing pages and store fixes that turn clicks into orders.",
    poster: `${CARDS}/crafeed-card-v2.webp`,
    link: "https://content-factory-liard.vercel.app/crafeed",
    glow: ["#7fb2ff", "#cfe0ff"],
  },
  {
    id: "4lunches",
    name: "4Lunches",
    category: "voice",
    meta: "Voice · Agents · Soon",
    line: "Answers every call in your brand’s voice.",
    detail:
      "Voice agents that pick up, know your products and sound like you, day and night.",
    poster: `${CARDS}/4lunches-card-v2.webp`,
    glow: ["#7fdcb0", "#d4f3e2"],
  },
  {
    id: "ktlg",
    wordmark: { src: `${IMG}/wordmarks/ktlg.png`, ratio: 517 / 180 },
    name: "KTLG",
    category: "pictures",
    meta: "Product pictures · Testing",
    line: "Tests your product pictures and keeps the one that sells.",
    detail:
      "Every product shot made in many versions, put in front of buyers, and narrowed to the one that converts.",
    poster: `${CARDS}/ktlg-card-v2.webp`,
    link: "https://katalog-virid.vercel.app/",
    glow: ["#ffa463", "#ffdcc0"],
  },
  {
    id: "sloosh",
    wordmark: { src: `${IMG}/wordmarks/sloosh.png`, ratio: 405 / 180 },
    name: "Sloosh",
    category: "models",
    meta: "Image · Video · Models",
    line: "Puts every image and video model in one place.",
    detail:
      "The studio floor the others work on: every frontier image and video model, your brand kit and your Warehouse, side by side.",
    poster: `${CARDS}/sloosh-card-v2.webp`,
    video: {
      mp4: `${CARDS}/sloosh-loop.mp4`,
      webm: `${CARDS}/sloosh-loop.webm`,
    },
    link: "https://sloosh.ai",
    glow: ["#ffd84d", "#fff0b3"],
  },
];

export const filters = [
  { id: "all", label: "All" },
  { id: "brand", label: "Brand & film" },
  { id: "content", label: "Content" },
  { id: "ads", label: "Ads & store" },
  { id: "voice", label: "Voice" },
  { id: "pictures", label: "Product pictures" },
  { id: "models", label: "Models" },
];

/**
 * The studio marks of the loader, in the order they rise in between “shop” and “os”. Each has
 * two looks: flat is the plain 2D logo (the default), src the glossy 3D mark (?loader=3d).
 * 4Lunches has no drawn logo, so its flat mark is the figure itself, set in type.
 */
export const marks: {
  id: string;
  name: string;
  src: string;
  flat: string | { glyph: string; colour: string };
  wide?: boolean;
}[] = [
  {
    id: "shopos",
    name: "ShopOS",
    src: `${IMG}/marks/shopos.webp`,
    flat: `${IMG}/flat/shopos.svg`,
  },
  {
    id: "herdunherd",
    name: "Herd Unherd",
    src: `${IMG}/marks/herdunherd.webp`,
    flat: `${IMG}/flat/herdunherd.png`,
  },
  {
    id: "content-factory",
    name: "Content Factory",
    src: `${IMG}/marks/content-factory.webp`,
    flat: `${IMG}/flat/content-factory.svg`,
    wide: true,
  },
  {
    id: "crafeed",
    name: "Crafeed",
    src: `${IMG}/marks/crafeed.webp`,
    flat: `${IMG}/flat/crafeed.png`,
  },
  {
    id: "4lunches",
    name: "4Lunches",
    src: `${IMG}/marks/4lunches.webp`,
    flat: { glyph: "4", colour: "#f2a48f" },
  },
  {
    id: "ktlg",
    name: "KTLG",
    src: `${IMG}/marks/ktlg.webp`,
    flat: `${IMG}/flat/ktlg.png`,
  },
  {
    id: "sloosh",
    name: "Sloosh",
    src: `${IMG}/marks/sloosh.webp`,
    flat: `${IMG}/flat/sloosh.png`,
    wide: true,
  },
];

export interface Chapter {
  id: string;
  title: string;
  lines: string[];
  painting: string;
  alt: string;
  /** Which side of the painting the framed box sits on, clear of the main figure. */
  side: "left" | "right";
}

export const chapters: Chapter[] = [
  {
    id: "noise",
    title: "Bots talking to bots",
    lines: [
      "The internet is filling up with bots talking to bots,",
      "and things nobody chose.",
    ],
    painting: `${IMG}/story/noise.webp`,
    alt: "A hall of bronze automatons shouting through trumpets while a woman in blue covers her ears",
    side: "left",
  },
  {
    id: "speed",
    title: "The speed of AI",
    lines: ["Moving at the speed of AI", "shouldn’t mean making slop."],
    painting: `${IMG}/story/speed.webp`,
    alt: "Mercury racing through the sky above a harbour city beside a white horse",
    side: "right",
  },
  {
    id: "taste",
    title: "This one",
    lines: [
      "Taste is the eye that looks at a hundred",
      "and says: not that one. This one.",
    ],
    painting: `${IMG}/story/taste.webp`,
    alt: "A woman in a blue gown holding a small painting up to the window light while painters wait",
    side: "right",
  },
  {
    id: "studios",
    title: "Bringing them in",
    lines: ["So we find studios that have it,", "and bring them in."],
    painting: `${IMG}/story/studios.webp`,
    alt: "A merchant in red walking along an arcade of open workshops",
    side: "left",
  },
  {
    id: "warehouse",
    title: "The Warehouse",
    lines: [
      "Under all of them, a Warehouse that remembers your brand:",
      "who you talk to, what you tried, what worked.",
    ],
    painting: `${IMG}/story/warehouse.webp`,
    alt: "A keeper with a lantern unrolling an inventory scroll in a vaulted library",
    side: "right",
  },
  {
    id: "ai",
    title: "The best of AI",
    lines: [
      "Then we hand them the best of AI.",
      "The machines do the making. Taste stays human.",
    ],
    painting: `${IMG}/story/ai.webp`,
    alt: "A winged muse handing a golden astrolabe to a young inventor",
    side: "left",
  },
];

export const content = {
  meta: { title: "ShopOS · Studios with taste" },
  loader: { word: ["shop", "os"], skip: "Skip" },
  hero: {
    /** The bar at the top of the first screen: the ShopOS logo and one button. */
    top: {
      home: { label: "ShopOS", href: "#top" },
      cta: { label: "Let’s talk", href: "mailto:hi@shopos.ai" },
    },
    /** What ShopOS is: one big line, in the words from the call, and a smaller one under it. */
    title: "We roll up taste.",
    sub: "ShopOS acquires creative agencies and accelerates them with context and the best of AI.",
    /**
     * The blooming flower beside the statement: a Seedance film of a clear iridescent glass
     * flower on black, its stem growing up from the foot of the frame before the bud opens (the
     * 480p draft for now). Only part of it is in view.
     */
    bloom: {
      video: "/videos/shopos-grid/bloom-glass-draft.mp4",
      /** The open flower, 7–10 s of the bloom played forward then back, so it loops seamlessly. */
      hold: "/videos/shopos-grid/bloom-glass-open.mp4",
      /** The film's shape, width over height. */
      ratio: 16 / 9,
    },
    /** The names the tracking boxes on the flower keep turning through. */
    labels: [
      "flower.bloom",
      "studio.taste",
      "agency.acquired",
      "growth.accelerated",
      "brand.world",
      "film.cut",
      "content.daily",
      "ads.tested",
      "voice.cast",
      "pictures.shot",
      "ai.frontier",
      "taste.human",
      "craft.kept",
      "store.lifted",
    ],
  },
  intro: {
    label: "What we do",
    engraving: {
      src: `${IMG}/engraving.webp`,
      alt: "An engraving of a craftsman painting at his workbench",
      caption: "Fig. 1 — The craftsman",
    },
    cells: [
      {
        title: "Studios",
        text: "Six teams who know good work when they see it.",
      },
      {
        title: "The best of AI",
        text: "Every frontier model, in the hands of people with taste.",
        filled: true,
      },
      {
        title: "The Warehouse",
        text: "One memory of your brand, under every studio.",
      },
      {
        title: "One team",
        text: "Brand, film, content, ads, pictures and voice, working as one.",
      },
    ],
  },
  /** The wall of studio logos right after the hero, on the Warehouse dot wall. */
  wall: {
    title: ["A collection of the best", "creative studios"],
  },
  /**
   * Why ShopOS: the lines come in one at a time as you scroll, and the card beside them shows
   * each step: a brand comes in, we take in all its context, the studios make the work, and the
   * brand sells more. Lines after the user's own (the call notes on positioning).
   */
  why: {
    label: "Why ShopOS",
    steps: [
      {
        title: "A brand comes to us.",
        text: "On an internet that’s going dead, run by bots.",
      },
      {
        title: "We take in all of its context.",
        text: "A brand is a world model: its voice, its products, its people.",
      },
      {
        title: "Studios with taste make the work.",
        text: "Moving at the speed of AI doesn’t mean making AI slop.",
      },
      {
        title: "Brands make and sell more.",
        text: "And they still feel human.",
      },
    ],
    card: "Brand world model",
    brand: "Your brand",
    context: [
      ["Voice", "Warm, direct"],
      ["Products", "The whole catalogue"],
      ["Audience", "Who buys, and why"],
      ["Campaigns", "Everything you’ve made"],
      ["Typography", "Your type"],
      ["Colour", "Your palette"],
      ["Reviews", "What buyers say"],
      ["Competitors", "Who else is on the shelf"],
    ] as [string, string][],
    made: "Made by the studios",
    sold: "Sales",
  },
  story: {
    label: "The story",
    title: "Why ShopOS",
    text: "Six pictures, from the noise to the people who cut through it.",
  },
  contact: {
    label: "Contact",
    title: "Become a ShopOS brand.",
    text: "Start with one studio and add the rest later. Every one of them starts where the last left off.",
    ctas: [
      { label: "hi@shopos.ai", href: "mailto:hi@shopos.ai", primary: true },
      {
        label: "Follow on LinkedIn",
        href: "https://www.linkedin.com/company/shopos-ai/",
      },
    ],
  },
  footer: { left: "ShopOS AI Labs", right: "© 2026" },
};
