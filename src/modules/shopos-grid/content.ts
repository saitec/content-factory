/**
 * Everything the ShopOS site says and shows, in the order it is seen:
 * a loader of 3D studio marks, an intro on a ruled grid, the studios as a templates panel,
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
}

export const studios: Studio[] = [
  {
    id: "herdunherd",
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

/** The 3D studio marks of the loader, in the order they rise in between “shop” and “os”. */
export const marks = [
  { id: "shopos", name: "ShopOS", src: `${IMG}/marks/shopos.webp` },
  {
    id: "herdunherd",
    name: "Herd Unherd",
    src: `${IMG}/marks/herdunherd.webp`,
  },
  {
    id: "content-factory",
    name: "Content Factory",
    src: `${IMG}/marks/content-factory.webp`,
    wide: true,
  },
  { id: "crafeed", name: "Crafeed", src: `${IMG}/marks/crafeed.webp` },
  { id: "4lunches", name: "4Lunches", src: `${IMG}/marks/4lunches.webp` },
  { id: "ktlg", name: "KTLG", src: `${IMG}/marks/ktlg.webp` },
  { id: "sloosh", name: "Sloosh", src: `${IMG}/marks/sloosh.webp`, wide: true },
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
  /** The bar at the foot of the screen. Each link lights up while its section is in view. */
  nav: {
    home: { label: "ShopOS", href: "#top" },
    links: [
      { id: "studios", label: "Studios", href: "#studios" },
      { id: "story", label: "Why ShopOS", href: "#story" },
      { id: "contact", label: "Contact", href: "#contact" },
    ],
    cta: { label: "Let’s talk", href: "mailto:hi@shopos.ai" },
  },
  loader: { word: ["shop", "os"], skip: "Skip" },
  hero: {
    title: ["Studios with taste,", "and the best of AI."],
    /** Two lines, no more. */
    text: [
      "Brand, film, content, ads, pictures and voice,",
      "made for you by six studios working as one.",
    ],
    /**
     * The blooming flower beside the headline: a Seedance film (the 480p draft for now, the
     * 1080p final to follow). Set video to undefined and a drawn flower stands in.
     */
    bloom: {
      video: "/videos/shopos-grid/bloom-draft.mp4" as string | undefined,
    },
    cta: { label: "See the studios", href: "#studios" },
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
  studios: {
    title: "Studios",
    search: "Search studios",
    empty: "No studio matches that. Try another word.",
    help: {
      title: "Not sure where to start?",
      text: "Tell us what you’re making and we’ll pick the studio.",
      label: "Talk to us",
      href: "mailto:hi@shopos.ai",
    },
    open: "Open",
    visit: "Visit the studio",
    soon: "Coming soon",
    close: "Close",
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
