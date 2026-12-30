import { contact, home, IMG, still, type Card, type Note, type Onwards, type Piece, type Play, type Place, type Words } from "./content";
import type { Tone } from "./marked";

/** A number as large as its block, and what it counts. */
export interface Figure {
  big: string;
  text: string;
  colour: string;
}
/** One stretch of a page: its words, and under them whatever goes with them. All of it on whole squares (part.tsx). */
export interface Part {
  /** For links to it. */
  id?: string;
  title: string;
  text?: string;
  tone?: Tone;
  /** The title over its text in the middle; if not, the two stand side by side. */
  middle?: boolean;
  /** Pictures on squares of their own, `high` of them, and on a phone `tall`. */
  board?: { high: number; tall: number; pieces: readonly Piece[]; notes?: readonly Note[] };
  figures?: readonly Figure[];
  cards?: readonly Card[];
  /** One under the other: what it is, and what it means. */
  steps?: readonly { name: string; text: string }[];
  notes?: readonly Note[];
  links?: readonly Onwards[];
}
/** A page of its own. With a `name` its pictures come first, and that lies over them; without, its words do. */
export interface Sheet {
  title: string;
  text: string;
  tone?: Tone;
  name?: { text: string; at: Place; phone: Place };
  board?: Part["board"];
  notes?: readonly Note[];
  links?: readonly Onwards[];
  parts: readonly Part[];
  next?: Onwards;
}
export type { Play, Words };

const ORANGE = "#ff5a00";
const PINK = "#ff8fc0";
const BLUE = "#7cbcff";
const GREEN = "#3fc584";
const YELLOW = "#ffc400";
export const COLOURS = { ORANGE, PINK, BLUE, GREEN, YELLOW };
const print = (name: string, alt: string, ground: string): Card["picture"] => ({ src: `${IMG}/tiles/${name}.webp`, alt, ground });

/** About ShopOS: the content master's words; the photographs are the team's own. */
export const aboutPage: Sheet = {
  title: "We love marketing. *We can’t stop inventing things.*",
  text: "ShopOS is an AI lab dedicated to marketing. We bring together people who understand brands, people who make extraordinary things and people who know how to make technology do useful things. Sometimes they’re the same people.",
  tone: "pink",
  board: {
    high: 7,
    tall: 10,
    pieces: [
      { ...still("about/team", "The whole ShopOS team in the office"), at: [1, 0, 9, 6], phone: [0, 0, 8, 5] },
      { ...still("about/lunch", "The team at lunch around the counter"), at: [11, 1, 4, 5], phone: [4, 5, 4, 5] },
    ],
  },
  notes: [{ name: "hi", at: [5.6, 2.1, 1.6, 1.6] }],
  parts: [
    {
      title: "Why we exist.",
      text: "To accelerate the business of marketing. The basics haven’t moved: understand people, build brands, create demand and grow businesses. *What you can do with them is growing fast.* We want to put that to work.",
      tone: "yellow",
      notes: [{ name: "for", at: [3.2, 1.3, 2.1, 2.18], stuck: true }],
    },
    {
      title: "A slightly different kind of company.",
      text: "We acquire and accelerate independent marketing companies, and they stay independent. We build the AI, and the Brand Memory™ that helps what we learn add up. *The lab makes the studios better. The studios make the lab smarter.*",
      tone: "green",
      steps: [
        { name: "Acquire", text: "Good companies, run by people who already see what AI could do for them." },
        { name: "Accelerate", text: "They keep their name, their people and their ambition. We bring the lab." },
        { name: "Scale", text: "What one of them learns, the others can use on the next brief." },
      ],
      links: [{ label: "Meet our companies", href: `${home}#companies` }],
    },
    {
      title: "Curiosity, with a job to do.",
      text: "We work with the best models there are, and build our own parts where that helps. The point isn’t another model. *It’s to make marketing more capable.*",
      tone: "blue",
      steps: [
        { name: "Discover", text: "Try models, tools and methods on real marketing problems." },
        { name: "Develop", text: "Build it ourselves when something useful is missing." },
        { name: "Integrate", text: "Connect it to the way a team works and to what the brand knows." },
        { name: "Deploy", text: "Put it to work with the people who do the marketing." },
        { name: "Evaluate", text: "Learn from what happened, and make the next version better." },
      ],
      links: [{ label: "See our experiments", href: `${home}#experiments` }],
    },
    {
      middle: true,
      title: "Serious about the work. Curious about everything else.",
      text: "We believe in good ideas, good judgement and good business. We like experiments that teach us something, technology that earns its place and people who ask better questions. *We’re not interested in making marketing sound more complicated than it is.*",
      tone: "orange",
      notes: [{ name: "laugh", at: [13.4, 1.5, 2.4, 2.4], stuck: true }],
    },
    {
      title: "Meet the people.",
      text: "The people who understand brands. The people who make extraordinary things. The people who make technology do useful things.",
      board: {
        high: 6,
        tall: 11,
        pieces: [
          { ...still("about/selfie", "Four of us squeezed into one photograph"), at: [1, 0, 4, 5], phone: [0, 0, 5, 6] },
          { ...still("about/signs", "Two of us holding up ShopOS signs"), at: [6, 1, 9, 5], phone: [0, 6, 8, 5] },
        ],
      },
      links: [
        { label: "Work with us", href: contact.href },
        { label: "Build a company with us", href: `${contact.href}?about=agency` },
      ],
    },
  ],
};

/** Brand Memory, in the content master's words: what it is meant to do, never a product that is on sale. */
export const memoryPage: Sheet = {
  title: "Intelligence that *never starts from zero.*",
  text: "Years of research. Campaigns that worked. Campaigns that didn’t. And the little things only someone who has worked on your brand for years seems to know. Where does all of that go when the next brief arrives?",
  tone: "green",
  links: [{ label: "See a brief get smarter", href: "#brief" }],
  board: {
    high: 6,
    tall: 6,
    pieces: [{ ...still("cluster/brain", "A brain printed in dots"), ground: YELLOW, at: [5, 0, 7, 6], phone: [0, 0, 8, 6] }],
    notes: [
      { name: "voice", at: [0.7, 0.6, 3.8, 1.6] },
      { name: "works", at: [1, 3.6, 3.7, 1.4] },
      { name: "blue", at: [12.2, 1.2, 3.8, 1.3] },
      { name: "doesnt", at: [12.2, 4, 3.5, 1.3] },
    ],
  },
  parts: [
    {
      title: "Meet Brand Memory™.",
      text: "It’s how we keep what a brand knows, and make it useful in the work. Not just what the brand looks like. *What it knows, why it decides things and what it learns.*",
      tone: "yellow",
      cards: [
        { title: "What makes you, you.", text: "Who the brand is, what it stands for and how it sounds.", picture: print("bulb-head", "A figure with a light bulb for a head", ORANGE) },
        { title: "The people around you.", text: "What you know about your customers and your market.", picture: print("headphones", "Someone listening in large headphones", BLUE) },
        { title: "What you’ve tried.", text: "The ideas you’ve had, and why you went with them.", picture: print("camera", "Hands holding up a camera", PINK) },
        { title: "What happened next.", text: "How the work did once people saw it.", picture: print("clapping", "Clapping hands", GREEN) },
      ],
    },
    {
      title: "Not another folder called FINAL_final_v7.",
      text: "A brand book says what the brand is. An asset library stores the work. *Brand Memory™ connects the two* with the thinking that makes them useful.",
      tone: "pink",
      notes: [{ name: "finals", at: [3, 2.2, 3.2, 2.4] }],
    },
    {
      id: "brief",
      title: "The brief that gets smarter.",
      text: "An example, with a made-up running shoe brand.",
      steps: [
        { name: "The brief", text: "Launch a new running shoe. It could start with a blank page. Or it could start with what the brand already knows." },
        { name: "The context", text: "Research, feedback and what past campaigns taught us come back, so the team starts ahead." },
        { name: "The work", text: "The creative and ad teams make something worth testing. People still make the decisions." },
        { name: "The learning", text: "What we find out goes into the next brief. Next time starts here." },
      ],
    },
    {
      title: "Intelligence with boundaries.",
      text: "Connected doesn’t mean open to everyone. *What your brand knows is used only where you’ve agreed it can be.*",
      tone: "blue",
      links: [{ label: "Talk to us about it", href: contact.href }],
    },
  ],
};
