import { contact, IMG } from "./content";
import type { Tone } from "./marked";
import { COLOURS } from "./pages";

/** The page on Brand Memory (memory-page.tsx): the content master's words, shortened. It says what it is meant to do, never that it is on sale. The brand that shows it is made up, and the page says so. */

const own = (name: string) => `${IMG}/brand-memory/${name}.webp`;
const print = (name: string) => `${IMG}/tiles/${name}.webp`;
const INK = { orange: COLOURS.ORANGE, pink: COLOURS.PINK, sky: COLOURS.BLUE, green: COLOURS.GREEN, yellow: COLOURS.YELLOW, blue: "#2a4bff" };

interface Says {
  title: string;
  text: string;
  tone: Tone;
}
/** Columns from the left, rows from the top, how many wide and how many high. */
type At = readonly [number, number, number, number];
export interface Print {
  src: string;
  ground: string;
  at: At;
  phone: At;
}

export const talk = { label: "Talk to us about Brand Memory", href: contact.href };

/** A nought on whole squares, that fills up. */
export const start = {
  title: "Intelligence that *never starts from zero.*",
  text: "Years of research. Campaigns that worked, and some that didn’t. Where does it all go when the next brief arrives?",
  tone: "green",
  link: { label: "See a brief get smarter", href: "#brief" },
  inside: [
    { src: own("newspaper"), ground: INK.yellow },
    { src: print("megaphone"), ground: INK.pink },
    { src: print("whispering"), ground: INK.sky },
    { src: own("clapper"), ground: INK.orange },
    { src: print("shopping"), ground: INK.green },
    { src: print("phone"), ground: INK.yellow },
  ],
} as const satisfies Says & Record<string, unknown>;

/** A face put together from prints. What it is for is written round it, one part of it at a time. */
export const meet = {
  title: "Meet Brand Memory™.",
  text: "It’s how we keep what a brand knows, *and make it useful in the work.*",
  tone: "yellow",
  face: [
    { src: `${IMG}/cluster/brain.webp`, ground: INK.blue, at: [5, 0, 6, 4], phone: [1, 0, 6, 4], says: "What it knows." },
    { src: print("eye"), ground: INK.pink, at: [5, 4, 3, 3], phone: [1, 4, 3, 3], says: "Not just what a brand looks like." },
    { src: own("polaroid"), ground: INK.yellow, at: [8, 4, 3, 3], phone: [4, 4, 3, 3] },
    { src: own("ear"), ground: INK.orange, at: [11, 5, 3, 3], phone: [5, 7, 3, 3], says: "What it learns." },
    { src: print("mouth"), ground: INK.green, at: [6, 7, 4, 3], phone: [1, 7, 4, 3], says: "Why it decides things." },
  ] as readonly (Print & { says?: string })[],
} as const satisfies Says & Record<string, unknown>;

/** Five papers taped to the wall, each of them one of the things it keeps. */
export const keeps = {
  title: "What it is designed to remember.",
  text: "Five things. *We made up a running shoe brand* to show them.",
  tone: "pink",
  who: { title: "What makes you, you.", colours: [INK.orange, INK.pink, "#fff", "#000"], voice: ["Kind", "A bit slow", "Never sporty"] },
  people: { title: "What you know about people.", said: "“I run so I can eat cake.”", print: print("headphones"), ground: INK.sky },
  tried: {
    title: "What you’ve tried, and why.",
    lines: [
      { text: "Born to win.", why: "Everyone says that" },
      { text: "Sweat is gold.", why: "Yuck" },
      { text: "Slower is fine.", why: "People laughed", kept: true },
    ],
  },
  happened: {
    title: "What happened next.",
    bars: [
      { text: "Race day", far: 0.3, colour: "#000" },
      { text: "Real mornings", far: 0.94, colour: INK.green },
    ],
  },
  meeting: { title: "What should outlive a meeting.", day: "Monday, 10 am", notes: ["No stopwatches. Too scary.", "Ask the Sunday runners first."] },
} as const satisfies Says & Record<string, unknown>;

/** Files in a heap: those of the brand book go left and those of the library right, and between two of them stands the reason for both. `heap`: where one lies at first, and how far it is turned. */
export const files = {
  title: "Not another folder called FINAL_final_v7.",
  text: "A brand book says what the brand is. An asset library stores the work. *Brand Memory™ connects the two.*",
  tone: "blue",
  pairs: [
    { left: "tone_of_voice (2).doc", why: "Sunday runners liked the joke", right: "film_FINAL_final_v7.mp4", colour: INK.orange, heap: [[4.4, 5.2, -14], [6.7, 7.9, 9]], phone: [[0.3, 6.4, -12], [1.6, 9.6, 8]] },
    { left: "logo_new_new.svg", why: "The shoe comes first", right: "poster_ok_this_one.jpg", colour: INK.pink, heap: [[7.6, 6.2, 12], [3.2, 7.1, 21]], phone: [[2, 7.3, 14], [0.4, 8.4, -7]] },
    { left: "colours_OLD.pdf", why: "Mornings are grey enough", right: "banner_approved (3).png", colour: INK.sky, heap: [[5.4, 8.8, -7], [8.3, 4.7, -17]], phone: [[0.2, 10.7, -16], [1.8, 5.8, 6]] },
    { left: "brand_book_FINAL.pdf", why: "Nobody looks like that at 6 am", right: "photo_DO_NOT_USE.jpg", colour: INK.green, heap: [[2.6, 8.7, 11], [6.1, 6.3, -4]], phone: [[1, 8, 4], [1, 8, 4]] },
  ],
  /** These belong to nothing, and drop. */
  rest: [
    { name: "untitled-12.psd", heap: [8.9, 7.4, 26], phone: [2.2, 9, -21] },
    { name: "copy of copy of logo.ai", heap: [4.9, 7.6, -24], phone: [0.6, 7.6, 19] },
    { name: "final_USE_THIS_ONE.zip", heap: [7, 9.4, 4], phone: [1.5, 11.4, 5] },
  ],
} as const satisfies Says & Record<string, unknown>;

/** Tape on the wall with some cards inside and some outside; whoever is here can carry them over it. */
export const bounds = {
  title: "Intelligence with *boundaries.*",
  text: "Connected doesn’t mean open to everyone. What your brand knows is used only where you’ve agreed.",
  tone: "orange",
  hint: "Go on, move a card over the tape.",
  inside: "What we may use",
  cards: [
    { name: "Research", src: print("thinking"), ground: INK.sky, shared: true },
    { name: "Past campaigns", src: print("tv"), ground: INK.pink, shared: true },
    { name: "Customer calls", src: print("mic"), ground: INK.green, shared: true },
    { name: "Brand rules", src: print("frame"), ground: INK.yellow, shared: true },
    { name: "Sales numbers", src: print("tag"), ground: INK.orange, shared: false },
    { name: "Next year’s plan", src: print("crow"), ground: INK.pink, shared: false },
  ],
} as const satisfies Says & Record<string, unknown>;

/** One brief in four steps. The sheet starts out blank; what fills it is what the five papers said. */
export const brief = {
  id: "brief",
  title: "The brief that gets smarter.",
  text: "An example with our made-up running shoe brand, *not a real project.*",
  tone: "pink",
  steps: [
    { name: "Brief", title: "Launch a new running shoe.", text: "It could start with a blank page. Or with what the brand already knows." },
    { name: "Context", title: "Bring the good stuff back.", text: "Research, feedback and past campaigns *give the team a head start.*" },
    { name: "Work", title: "Make something worth testing.", text: "The creative and ad teams try ideas. *People still make the decisions.*" },
    { name: "Learning", title: "Next time starts here.", text: "New findings and approved feedback *can go into the next brief.*" },
  ],
  sheet: "The new shoe.",
  shoe: { src: own("shoe") },
  rows: [
    { label: "For", text: "People who run for cake", from: "Research" },
    { label: "Say", text: "Slower is fine", from: "Positioning" },
    { label: "Show", text: "Real mornings", from: "Last campaign" },
    { label: "Never", text: "A stopwatch", from: "Feedback" },
  ],
  ideas: [
    { line: "Run now, cake later.", src: print("running"), ground: INK.pink },
    { line: "Slower is fine.", src: print("goldfish"), ground: INK.sky },
  ],
  next: { title: "The next shoe.", learnt: "Goldfish beats running man", label: "New" },
} as const satisfies Says & Record<string, unknown>;

export const ending = {
  title: "The next idea *knows more.*",
  text: "We’re not after perfect recall. *We’re after useful continuity.*",
  tone: "pink",
  head: print("bulb-head"),
  ground: INK.yellow,
} as const satisfies Says & Record<string, unknown>;
