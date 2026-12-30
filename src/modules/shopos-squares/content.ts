/**
 * Everything /shopos-squares says and shows. The hero and the companies and what we offer agencies are worded as in the
 * team's content master (V4). The rest starts from the brand book (V3) and /shopos-ai-labs;
 * every result comes from a published case study (this repo's Crafeed pages, or shopos.ai/casestudy). The pictures and
 * films are ones we already had (tools/things), and the brain is made in tools/brain. *Between asterisks* is highlighted.
 */
import type { Tone } from "./marked";

export const IMG = "/images/shopos-squares";

export interface Picture {
  src: string;
  film?: string;
  /** How much faster than it was made the film plays. */
  pace?: number;
  alt: string;
  /** Which part to keep when the picture is cropped (object-position). */
  focus?: string;
  /** The colour behind what is cut out: it stands there whole. */
  ground?: string;
}

/** A whole film, with its sound, that opens over the page. */
export interface Play {
  src: string;
  title: string;
  /** As it is written, and as it is read out. */
  length: string;
  spoken: string;
  tall?: boolean;
}

/** Where something lies on the sheet, in squares: from the left, from the top, how wide, how high. */
export type Place = readonly [number, number, number, number];

/** A picture, or a silent film, on whole squares of the page; `phone` where it lies on a narrow one. */
export interface Piece extends Picture {
  at: Place;
  /** Without it, it is left out on a narrow page. */
  phone?: Place;
  /** The film that opens on a click. */
  play?: Play;
}

/** Words on whole squares of the page, as many of them high as three or four lines take (.about). */
export interface Words {
  at: Place;
  phone: Place;
  tags?: readonly string[];
  text: string;
  /** What the picked-out part of it is in. */
  tone?: Tone;
  /** Lined up on the right, towards its picture. */
  right?: boolean;
  /** With a link to the case study. */
  read?: boolean;
}

export interface Project {
  id: string;
  title: string;
  /** Without it the name is in the picture already. */
  name?: {
    at: Place;
    phone: Place;
  };
  pieces: readonly Piece[];
  words: readonly Words[];
  /** Its case study, which its pictures lead to as well. */
  href?: string;
}

/** A pencil note, or a sticky one, on the wall (tools/wall); without `phone` there is no room for it on a narrow page. */
export interface Note {
  name: string;
  at: Place;
  /** Where it is in a window about as wide as the sheet. */
  mid?: Place;
  phone?: Place;
  /** A sticky one: also over what is there. */
  stuck?: boolean;
  /** In pencil, on a picture. */
  over?: boolean;
}

/** In empty squares. */
export const notes: Record<"hero" | "work" | "experiments", readonly Note[]> = {
  // On the folders' own squares, in what those leave free
  hero: [
    { name: "ninth", at: [14, 7.3, 2, 2.34], stuck: true },
    { name: "for", at: [9.8, 9.9, 2, 2.39], stuck: true },
    { name: "finals", at: [0, 17.6, 2.8, 2.1] },
    { name: "loop", at: [12.2, 16.2, 3.6, 1.9] },
  ],
  work: [
    { name: "takes", at: [12.9, 7.4, 2.4, 3.2], phone: [5.2, 11, 2.7, 3.6] },
    { name: "five", at: [0.1, 12.8, 4, 3.2] },
    { name: "seven", at: [-0.4, 38.6, 4.3, 4.3] },
    { name: "real", at: [9.8, 50.9, 6, 2] },
    { name: "shorter", at: [7.6, 58.44, 3, 3.46], phone: [5.1, 81.46, 2.8, 3.24], stuck: true },
    { name: "cold", at: [12.2, 58.4, 3.2, 4], phone: [5.1, 77.4, 2.9, 3.6] },
    { name: "clock", at: [1.4, 67.6, 3.8, 3.8] },
  ],
  experiments: [
    { name: "hi", at: [2.45, 0.3, 1.5, 1.5], phone: [2.45, 0.3, 1.5, 1.5], over: true },
    { name: "laugh", at: [0.8, 6.13, 2.5, 2.86], stuck: true },
    { name: "smiled", at: [12.9, 2.75, 3, 1.5] },
    { name: "loud", at: [9.9, 5.3, 2, 2] },
    { name: "tape", at: [12.5, 7.5, 2.8, 1.02], phone: [0.6, 6.45, 2.8, 1.02], stuck: true },
  ],
};

export const still = (name: string, alt: string, focus?: string): Picture => ({ src: `${IMG}/${name}.webp`, alt, focus });
export const film = (name: string, alt: string, focus?: string, pace?: number): Picture => ({ ...still(name, alt), film: `${IMG}/${name}.mp4`, focus, pace });

/** Where a button leads. */
export interface Onwards {
  label: string;
  href: string;
}
/** A picture with a few words under it (deal.tsx): a photograph, or a print on a colour. `name` lies over its top edge. */
export interface Card {
  name?: string;
  title: string;
  text: string;
  picture: Picture;
}

export const meta = { title: "ShopOS · The business of marketing. Accelerated." };

/** The burst the page opens with, its colours before the black, and the name on the paper that opens out of it. */
export const opening = {
  logo: { src: `${IMG}/logos/shopos.svg`, width: 1093, height: 261, alt: "ShopOS" },
  /** "AI Lab" in letters out of papers (tools/name/letters.py): how wide the paper is, its colour, how it lies and how far down. */
  lab: {
    says: "AI Lab",
    letters: [
      { width: 212, paper: "#ff5a00", wide: 1.24, turn: -4, down: 0.02 },
      { width: 109, paper: "#ece8df", wide: 0.78, turn: 3, down: -0.06 },
      { width: 176, paper: "#2a4bff", wide: 1.12, turn: -2, down: 0.05, light: true },
      { width: 204, paper: "#ff86bb", wide: 1.18, turn: 4, down: -0.03 },
      { width: 145, paper: "#0fae62", wide: 1, turn: -3, down: 0.04 },
    ].map((letter, i) => ({ light: false, ...letter, src: `${IMG}/wall/letter-${i + 1}.webp` })),
  },
  /** It walks, but only its board shows until the page is scrolled (tools/name/billboard.py). */
  billboard: { src: `${IMG}/wall/billboard.webp`, width: 708, height: 906, alt: "A billboard that says: We roll up creativity." },
  text: "We are an AI lab dedicated to marketing. We *acquire and accelerate specialist marketing companies through AI, technology and Brand Memory™*.",
  arrive: ["#ff5a00", "#ff86bb", "#2a4bff", "#ffffff", "#0fae62"],
} as const;

const [ORANGE, PINK, BLUE, WHITE, GREEN] = opening.arrive;
const print = (name: string) => `${IMG}/tiles/${name}.webp`;
const deck = (names: string) => names.split(" ").map(print);

/**
 * The pictures that come and go on the page's squares (tiles.tsx), made in tools/tiles: people, hands, people crossed
 * with things, things, and a few with no reason at all, shuffled. They are black and white, and lie on the opening's colours.
 */
export const prints = {
  opening: {
    prints: deck(
      "shouting tv snap leaping bag tiger mouth megaphone laughing parcel-legs disco running camera-eye palm trolley crow surprised mic tag-hug banana finger headphones magnet flower-head skate clapping target horse whispering phone bulb-head goldfish photographer lipstick dice eye thinking record",
    ),
    grounds: [ORANGE, BLUE, PINK, GREEN, WHITE],
  },
};

/** The landing page, and the postcard: a page of its own (contact.tsx). Its fields and most of its words are the current ShopOS contact page's. */
export const home = "/shopos-squares";
export const contact = {
  title: "Get in touch",
  /** With ?about= and one of the stamps' names that one is picked. */
  href: `${home}/contact`,
  text: "Whether you run an agency or you’re a brand looking for one of our studios, tell us a little and *we’ll write back*.",
  mail: "hi@shopos.ai",
  about: "Pick your stamp",
  stamps: [
    { id: "brand", label: "I’m a brand", print: print("shopping"), ground: ORANGE },
    { id: "agency", label: "I run an agency", print: print("megaphone"), ground: PINK },
    { id: "other", label: "Something else", print: print("dice"), ground: GREEN },
  ],
  fields: {
    note: { label: "Dear ShopOS,", hint: "What you make, who you make it for, and what you’d like from us…" },
    name: { label: "Your name", hint: "Alex Rivera" },
    email: { label: "Work email", hint: "alex@studio.com" },
    company: { label: "Company or website", hint: "studio.com" },
  },
  send: "Send message",
  sent: "It’s in your mail app. Just hit send.",
} as const;
export type Topic = (typeof contact.stamps)[number]["id"];

/** What the letters of the headline turn into (letters.tsx), in this order. */
export const things = "voice bag films store swatches posts box interviews sales pin feedback catalogs stamp ads positioning rules decisions type"
  .split(" ")
  .map((name) => `${IMG}/things/${name}.webp`);

/** One page for brands and agencies: ?for=agencies opens it on their side. */
export const together: Onwards = { label: "Work with us", href: `${home}/work-with-us` };

export const hero = {
  /** One line; on a phone each part has one of its own. */
  lines: [["The business", "of marketing.", "Accelerated."]],
  text: "We’re a *roll-up of specialist marketing companies*, bringing creative, content, performance and commerce together to expand what’s possible for brands and agencies.",
  choice: [
    { label: "I’m a brand", href: `${together.href}?for=brands` },
    { label: "I’m an agency", href: `${together.href}?for=agencies` },
  ],
} as const;

/** Beside the last folder: what the lab and the studios do for each other. */
export const effect = {
  title: "The acceleration effect.",
  text: "The lab makes the studios better. *The studios make the lab smarter.*",
};
/** Between the first two folders: what all of it adds up to. */
export const fresh = {
  title: "A new generation of marketing companies.",
};

/** The roll-up in one line, by hand (tools/wall), down the middle between the folders: how wide each piece of it is, in squares. */
export const rollUp = {
  says: "We acquire great companies, accelerate and scale.",
  lines: [
    { name: "roll1", wide: 3.4 },
    { name: "roll2", wide: 4.4 },
    { name: "roll3", wide: 3.4 },
    { name: "roll4", wide: 3.4 },
  ],
};

/** A studio's folder, and the three things that come together beside it (folders.tsx): a film, a note and a picture. */
export interface Studio {
  id: string;
  title: string;
  /** Its logo, or only its mark, with the name written beside it. None: the name alone. */
  logo?: string;
  mark?: string;
  /** The small line over what it does. */
  kind: string;
  /** Exactly what it does, in one sentence. */
  does: string;
  /** On the paper in the folder's notch. */
  tab: string;
  /** The bright sheet that looks out of the folder, and the note. */
  colour: string;
  film: Picture;
  /** What you get from it. */
  note: string;
  services: string;
  picture: Picture;
}

/** One for each kind of work. Voice agents are something we can do, not a company of ours, and are named as that. */
export const companies: readonly Studio[] = [
  {
    id: "creative-studio",
    // Its own name and logo are still to come.
    title: "Creative studio",
    kind: "Creative",
    does: "Finds the idea, then makes the campaign, the films and the design.",
    tab: "Campaigns",
    colour: "#ff5a00",
    film: film("studios/herd-unherd", "A red paper flamingo walking through a crowd of camera-headed men in grey coats", "57% 50%"),
    note: "One idea people remember, wherever they see it.",
    services: "Brand strategy, films, social content",
    picture: still("folders/megaphone", "A megaphone folded from red paper"),
  },
  {
    id: "crafeed",
    title: "Crafeed",
    logo: `${IMG}/logos/crafeed.webp`,
    kind: "Performance marketing",
    does: "Makes your ads, runs them, and moves money to the ones that sell.",
    tab: "Paid media",
    colour: "#4da3ff",
    film: film("studios/crafeed", "A tablet on a desk showing what each ad costs and brings back"),
    note: "You see what every ad costs, and what it brings back.",
    services: "Media buying, creative testing, reporting",
    picture: still("folders/dressfolk", "A blue silk saree over a stack of folded ones"),
  },
  {
    id: "katalog",
    title: "Katalog",
    mark: `${IMG}/logos/katalog.webp`,
    kind: "Commerce & conversion",
    does: "Builds your store and product pages, and makes them easier to buy from.",
    tab: "Online stores",
    colour: "#0fae62",
    film: film("studios/katalog", "Six products turning on a pale ground: a bag, a watch, headphones, perfume, a lipstick and a serum"),
    note: "Better pictures, better pages, an easier checkout.",
    services: "Websites, catalogues, conversion",
    picture: still("folders/shein", "A SHEIN campaign: a woman in a black blazer, hands offering her yellow phones", "50% 82%"),
  },
  {
    id: "voice-agents",
    title: "4Lunches",
    logo: `${IMG}/logos/4lunches.webp`,
    kind: "Consumer intelligence",
    does: "Voice agents that call your customers, listen, and tell you what they said.",
    tab: "Customer calls",
    colour: "#ff86bb",
    film: film("studios/4lunches", "Hands arranging strips of paper into a sound wave on blue", undefined, 1.7),
    note: "Real conversations, turned into answers you can use.",
    services: "Customer calls, consumer research",
    picture: still("books/talk-mic", "An ice cream that is also a microphone"),
  },
  {
    id: "sloosh",
    title: "Sloosh",
    logo: `${IMG}/logos/sloosh.webp`,
    kind: "Creative generation",
    does: "Puts every image and video model in one place.",
    tab: "AI models",
    colour: "#ffcf24",
    film: film("studios/sloosh-reel", "Four films in a row: a paper whale, a tangerine rolling through Lisbon, a brass band in a rice field and a small car among sunflowers"),
    note: "Every job gets the best model for it.",
    services: "Films, ads, product shots, catalogues",
    picture: still("folders/tangerine", "A hand picking up a tangerine from a cobbled street"),
  },
];

/** Real campaigns: a few silent seconds of each film, and the whole of it on a click. */
const campaign = (name: string, alt: string, at: Place, phone: Place, play: Omit<Play, "src">): Piece => ({
  src: `${IMG}/plays/${name}.webp`,
  film: `${IMG}/plays/${name}-loop.mp4`,
  alt,
  at,
  phone,
  play: { src: `${IMG}/plays/${name}.mp4`, ...play },
});

const story = (name: string) => `${home}/work/${name}`;

/** First every case study that is live on shopos.ai/casestudy, with the numbers from there, and a page of its own here (cases.ts). Then films that have none. */
export const work = {
  intro: "Interesting is good. *Effective is better.*",
  text: "Some of the brands we’ve helped.",
  read: "Read the case study",
  projects: [
    {
      id: "van-heusen",
      title: "Van Heusen",
      href: story("van-heusen"),
      name: { at: [9.9, 1.45, 6, 1], phone: [1.9, 0.45, 6, 1] },
      pieces: [
        campaign("pujo", "A family at Durga Puja, among lights and flowers", [1, 1, 4, 7], [0, 9, 5, 9], {
          title: "Van Heusen, Durga Puja",
          length: "1:14",
          spoken: "1 minute 14 seconds",
          tall: true,
        }),
        campaign("party", "Guests at a grand house on a festive night", [6, 2, 9, 5], [0, 1, 8, 5], {
          title: "Van Heusen",
          length: "0:56",
          spoken: "56 seconds",
        }),
      ],
      words: [
        { at: [6, 7, 6, 1], phone: [0, 6, 8, 2], tags: ["AI film"], text: "A grand house, a party and a pair of trunks. All made with AI." },
        { at: [1, 8, 5, 1], phone: [0, 18, 8, 2], text: "Three shoots became ads for *10,000 shops*, each in its own name.", tone: "pink", read: true },
      ],
    },
    {
      id: "shein",
      title: "SHEIN",
      href: story("shein"),
      pieces: [{ ...still("cases/shein", "A SHEIN campaign: a woman in a black blazer, hands offering her yellow phones and a keyboard"), at: [9, 11, 6, 6], phone: [1, 22, 7, 7] }],
      words: [{ at: [4, 11, 5, 1], phone: [1, 29, 7, 2], text: "*5,000 products a month*, with five new pictures for every one.", tone: "green", right: true, read: true }],
    },
    {
      id: "celio",
      title: "Celio",
      href: story("celio"),
      name: { at: [6.2, 18.45, 3.7, 1], phone: [0.4, 32.45, 4, 1] },
      pieces: [
        { ...still("cases/celio", "A man in a black shirt standing still under the Eiffel Tower while people rush past"), at: [1, 19, 9, 5], phone: [0, 33, 8, 4] },
        { ...still("cases/celio-beach", "Two friends in Celio shirts laughing by the sea"), at: [11, 22, 3, 4] },
      ],
      words: [{ at: [10, 19, 5, 1], phone: [0, 37, 8, 2], text: "The shop, the posts, the films and Diwali, all from one team.", read: true }],
    },
    {
      id: "derby",
      title: "Derby",
      href: story("derby"),
      name: { at: [11.4, 26.45, 4, 1], phone: [3.6, 41.45, 4, 1] },
      pieces: [
        { ...film("plays/derby-loop", "Two friends driving an open cream car past fields"), at: [1, 26, 4, 7] },
        { ...still("cases/derby", "Three men in Derby shirts laughing on the steps of a house"), at: [6, 27, 8, 6], phone: [0, 42, 8, 6] },
      ],
      words: [{ at: [6, 33, 8, 1], phone: [0, 48, 8, 2], text: "2,000 pictures and 30 videos instead of two shoots a month. Their ads now bring back *114% more*.", tone: "blue", read: true }],
    },
    {
      id: "cosmix",
      title: "Cosmix",
      href: story("cosmix"),
      name: { at: [7.4, 36.45, 4, 1], phone: [0.1, 52.45, 4, 1] },
      pieces: [{ ...still("cases/cosmix", "A green Cosmix pouch of plant protein between a wooden scoop and a glass of chocolate shake", "50% 86%"), at: [9, 37, 6, 6], phone: [1, 53, 7, 7] }],
      words: [{ at: [4, 38, 5, 1], phone: [1, 60, 7, 2], text: "*7× growth* in Shopify revenue, with Crafeed.", tone: "yellow", right: true, read: true }],
    },
  ] satisfies readonly Project[] as readonly Project[],
  more: { title: "And a few films we love.", at: [4, 45, 8, 1] as Place, phone: [0, 65, 8, 1] as Place },
  films: [
    {
      id: "fizzy-goblet",
      title: "Fizzy Goblet",
      name: { at: [2.6, 47.45, 7, 1], phone: [1.2, 67.45, 6.8, 1] },
      pieces: [
        campaign("fizzy", "Kareena Kapoor Khan on a chaise longue in a palace, with attendants around", [0, 48, 10, 5], [0, 68, 8, 4], {
          title: "Fizzy Goblet",
          length: "1:32",
          spoken: "1 minute 32 seconds",
        }),
      ],
      words: [{ at: [10, 48, 5, 1], phone: [0, 72, 8, 2], tags: ["Film", "VFX"], text: "Kareena Kapoor Khan, filmed for real in a palace made with AI." }],
    },
    {
      id: "coke-zero-zero",
      title: "Coke Zero Zero",
      name: { at: [2.7, 54.45, 8, 1], phone: [0.3, 75.45, 7.9, 1] },
      pieces: [
        campaign("coke", "A black and gold can of Coca-Cola in a splash of cola", [1, 55, 5, 9], [0, 76, 5, 9], {
          title: "Coke Zero Zero",
          length: "0:25",
          spoken: "25 seconds",
          tall: true,
        }),
      ],
      words: [
        {
          at: [6, 56, 7, 1],
          phone: [0, 85, 8, 2],
          tags: ["3D films", "AI video", "Stills"],
          text: "We made the launch for social. One film passed *7.2 million views*, another 4.7 million.",
          tone: "yellow",
        },
      ],
    },
    {
      id: "peter-england",
      title: "Peter England",
      name: { at: [8.9, 66.4, 7.7, 1], phone: [0.3, 88.3, 7.7, 1] },
      pieces: [
        campaign("peter-england", "A man in a white T-shirt choosing between five colours of it, laid out on a bed", [6, 67, 9, 5], [0, 89, 8, 5], {
          title: "Peter England",
          length: "0:40",
          spoken: "40 seconds",
        }),
      ],
      words: [{ at: [6, 72, 7, 1], phone: [0, 94, 8, 2], tags: ["Launch films"], text: "Ten films to launch ARQ, their new brand, *delivered in 24 hours*.", tone: "green" }],
    },
  ] satisfies readonly Project[] as readonly Project[],
};

/**
 * Brand Memory, flown through by the scroll (memory.tsx): the brain, the five things it does, and all of it at once. The
 * brand it learns about is made up, and so is everything on its papers.
 */
export const memory = {
  id: "your-brand",
  steps: [
    { title: "Intelligence that *never starts from zero.*", text: "Every brief, every insight, every campaign, every learning. Brand Memory™ keeps it all, and the next brief starts with it." },
    { title: "It learns who you are.", text: "Your fonts, your colours, your style, the way you talk and what you’d never say. It’s all in *one brand file*." },
    { title: "It understands your brief.", text: "What you’re launching, who it’s for and what has to change, read against everything it already knows." },
    { title: "It sees what’s growing.", text: "How your audience reacts to every piece, what works and what doesn’t. Then we run *A/B tests* on all of it." },
    { title: "We run evals.", text: "Every piece is scored against your own rules before anyone outside sees it." },
    { title: "It keeps every decision.", text: "What you said yes to, what you turned down, and the reason. Nobody has to ask twice." },
    { title: "The next idea knows more.", text: "Your whole brand is in one place: every brief, every campaign, every decision, and what each one taught you." },
  ],
  /** Under the first of them, and the last. */
  more: { label: "Meet Brand Memory", href: `${home}/brand-memory` },
  brain: { print: `${IMG}/cluster/brain.webp`, ground: BLUE },
  /** The file it keeps on a brand, and two pictures in that brand's style. */
  brand: {
    file: "brand.md",
    type: "Outfit",
    colours: [ORANGE, PINK, GREEN, BLUE, "#000000"],
    rows: [
      ["Style", "One thing, very big"],
      ["Tone", "Warm, short, a bit cheeky"],
      ["Never", "Countdowns and shouting"],
    ],
    thing: { print: print("bag"), ground: ORANGE },
    voice: { print: print("mouth"), ground: PINK },
  },
  brief: {
    title: "Launch the winter bag",
    rows: [
      ["Who", "People with full days"],
      ["Say", "Room for all of it"],
      ["Not", "Another sale"],
    ],
    notes: [
      { print: print("camera"), ground: PINK, text: "Last winter’s film did this well" },
      { print: print("shopping"), ground: ORANGE, text: "They buy on Sundays" },
    ],
  },
  /** Each with the line it draws, on a field of 100 by 40. */
  running: [
    { print: print("leaping"), ground: GREEN, state: "Growing", line: "M2 36C22 34 34 30 48 21S76 6 98 3" },
    { print: print("phone-flowers"), ground: WHITE, state: "Steady", line: "M2 21C16 14 28 26 44 20S72 24 98 18" },
    { print: print("tag-hug"), ground: ORANGE, state: "Slowing", line: "M2 5C20 7 34 10 50 19S78 34 98 36" },
  ],
  /** The same thing said in two ways, and how far each of them got. */
  versions: [
    { letter: "A", line: "Fits everything.", print: print("bag"), ground: PINK, far: 0.36 },
    { letter: "B", line: "Room for all of it.", print: print("bag"), ground: BLUE, far: 0.88, best: true },
  ],
  evals: {
    picture: { print: print("shouting"), ground: BLUE },
    line: "Buy it now!!!",
    checks: [
      { text: "Right colours", ok: true },
      { text: "Three exclamation marks", ok: false },
      { text: "Real product", ok: true },
      { text: "“Last chance”, again", ok: false },
      { text: "Easy to read", ok: true },
      { text: "Fake countdown", ok: false },
      { text: "Shouting at people", ok: false },
      { text: "One clear idea", ok: true },
      { text: "Sounds like every other ad", ok: false },
    ],
    verdict: "Sent back, with the reason",
  },
  decisions: [
    { yes: true, text: "Real people only", why: "They trust it more", print: print("laughing"), ground: PINK },
    { yes: false, text: "No countdowns", why: "It feels desperate", print: print("falling"), ground: ORANGE },
    { yes: true, text: "Short lines win", why: "Tested in three films", print: print("snap"), ground: BLUE },
  ],
} as const;

/** One of two ways to work with us: a sheet of paper, and a card under it that leads on (ways.tsx). */
export interface Way {
  title: string;
  /** The pencil note at its top. */
  drawn: string;
  picture: { print: string; ground: string };
  text: string;
  tone: Tone;
  points: readonly string[];
  link: { label: string; href: string };
}
/** For brands, and for agencies whether they join us or not: one page, with a switch between the two (work-with-us.tsx). */
export const sides: readonly { id: "brands" | "agencies"; label: string; title: string; text: string; tone: Tone; ways: readonly [Way, Way] }[] = [
  {
    id: "brands",
    label: "For brands",
    title: "Your marketing could be doing more.",
    text: "Your brand doesn’t have to live five different lives across five different partners. We bring the specialists together, and *they share what they learn*.",
    tone: "green",
    ways: [
      {
        title: "The whole brief",
        drawn: "join",
        picture: { print: print("bulb-head"), ground: "#4da3ff" },
        text: "Bring us all of it, and *one connected team* takes it on.",
        tone: "pink",
        points: ["Specialists who know their craft", "Technology that does more", "Brand Memory™ across all of it"],
        link: { label: "Tell us what you’re working on", href: `${contact.href}?about=brand` },
      },
      {
        title: "Or just one part",
        drawn: "best",
        picture: { print: print("target"), ground: GREEN },
        text: "*Start wherever you need us.* We’ll find the right people for it.",
        tone: "yellow",
        points: ["A campaign, or a year of content", "Better ads, and people to run them", "A store that’s easier to buy from"],
        link: { label: "Meet the companies", href: `${home}#companies` },
      },
    ],
  },
  {
    id: "agencies",
    label: "For agencies",
    title: "What if your agency had an AI lab behind it?",
    text: "You’ve got the client relationships, the ideas and the people who make them happen. What if you had *more ways to make those ideas real*?",
    tone: "orange",
    ways: [
      {
        title: "If we acquire you",
        drawn: "join",
        picture: { print: print("leaping"), ground: ORANGE },
        text: "You bring the people and the ambition. We bring *an AI lab dedicated to marketing*.",
        tone: "blue",
        points: ["Keep your name and your leaders", "Get our technology and AI expertise", "Work with the rest of the group"],
        link: { label: "Start a founder conversation", href: `${contact.href}?about=agency` },
      },
      {
        title: "If we don’t",
        drawn: "beside",
        picture: { print: print("snap"), ground: PINK },
        text: "*Your agency. Your identity.* We help you grow on your own.",
        tone: "yellow",
        points: ["Explore new formats together", "Bring in our specialists", "Find out where AI could help"],
        link: { label: "Explore a collaboration", href: `${contact.href}?about=agency` },
      },
    ],
  },
];

/** What we believe, in the content master's words; the photographs are the team's own, from shopos.ai/about-us. The rest of it is on a page of its own (pages.ts). */
export const about: { title: string; text: string; pieces: readonly Piece[]; link: Onwards & { at: Place; phone: Place } } = {
  title: "Marketing is still marketing. *Thank goodness.*",
  text: "People still need reasons to care. Brands still need to be remembered. Businesses still need to grow. AI doesn’t change any of that. *It changes how much we can do about it.*",
  pieces: [
    { ...still("about/team", "The whole ShopOS team in the office"), at: [1, 0, 8, 6], phone: [0, 0, 8, 6] },
    { ...still("about/lunch", "The team at lunch around the counter"), at: [12, 0, 3, 4], phone: [5, 8, 3, 4] },
    { ...still("about/signs", "Two of us holding up ShopOS signs"), at: [10, 5, 4, 3], phone: [0, 9, 4, 3] },
  ],
  link: { label: "More about us", href: `${home}/about`, at: [1, 6, 8, 1], phone: [0, 6, 8, 1] },
};

/** The invitation, before the photograph everything ends on. */
export const closing = {
  title: "What could we *make possible* together?",
  text: "For brands: bring your marketing together. For agencies: bring more possibilities to your clients.",
};

/** What we tried: Katalog's mannequins, and pieces from Content Factory's own page (/v2). The brands in those are made up, and the text says so. */
export const experiments: { title: string; text: string; pieces: readonly Piece[]; link: { label: string; href: string; at: Place; phone: Place } } = {
  title: "*We run a bunch of experiments.*",
  text: "Content Factory is our lab bench: always at the edge of AI for marketing, always trying things nobody asked for yet. The mannequins are Katalog’s. The brands are made up.",
  pieces: [
    { ...still("plays/mannequin", "A mannequin in a blue jacket, then a bomber, then a suit"), film: `${IMG}/plays/mannequin.mp4`, at: [0, 0, 4, 7], phone: [0, 0, 4, 7] },
    { src: "/v2/blipo-powder.jpg", alt: "A purple speaker in a tray of pink powder", at: [5, 0, 7, 4], phone: [0, 7, 8, 4] },
    { src: "/v2/zubbo-toast.jpg", alt: "A fried egg on toast, smiling in chilli sauce", at: [13, 0, 3, 3], phone: [4, 4, 4, 3] },
    { src: "/v2/blipo-loud.jpg", alt: "A small purple speaker on a clay court: How is it this loud?", at: [5, 5, 5, 3] },
    { ...still("plays/jacket", "A cream puffer jacket with an orange lining, turning with nobody in it"), film: `${IMG}/plays/jacket.mp4`, at: [12, 4, 4, 4], phone: [4, 0, 4, 4] },
  ],
  /** Until the experiments have a page of their own, Content Factory's. */
  link: { label: "See all the experiments", href: "/v2", at: [5, 4, 7, 1], phone: [0, 11, 8, 1] },
};

export const ending = {
  /** The one from /shopos-ai-labs, with more sky, and the words standing in it (tools/ending). */
  photo: {
    wide: `${IMG}/end/wide.webp`,
    tall: `${IMG}/end/tall.webp`,
    alt: "Ideas, art & technology: the words stand in a meadow and its sky, behind an escalator that climbs into a cloud",
  },
  empty: { wide: `${IMG}/end/wide-empty.webp`, tall: `${IMG}/end/tall-empty.webp` },
  /** The same, moving: made in Sloosh from those two pictures, and ending on what it starts with. */
  film: { wide: `${IMG}/end/wide.mp4`, tall: `${IMG}/end/tall.mp4` },
  copyright: "© 2026 ShopOS AI Labs",
};

/** In the order of the content master, for as much of it as the page has; the postcard comes last. */
export const menu = {
  links: [
    { label: "Home", id: "top" },
    { label: "Companies", id: "companies" },
    { label: "Brand Memory", id: "your-brand" },
    { label: "Work", id: "work" },
    { label: "Experiments", id: "experiments" },
  ],
  social: [
    { label: "Instagram", href: "https://www.instagram.com/shop.os.ai/" },
    { label: "X", href: "https://x.com/shoposai" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/shopos-ai/" },
  ],
} as const;
