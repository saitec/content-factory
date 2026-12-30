import { contact, film, home, logos, still, type Note, type Piece, type Place, type Play, type Words } from "./content";
import { COLOURS } from "./pages";

/**
 * The page with all of the work: the case studies (cases.ts), and the films and ads that have none. Every number is from
 * there, or was on the landing page. Where each piece lies is counted from the top left of its own work.
 */
const KINDS = ["Brand & creative", "Content & production", "Performance", "Commerce"] as const;
export type Kind = (typeof KINDS)[number];

/** A number as large as its block. */
export interface Count {
  big: string;
  text: string;
  colour: string;
  at: Place;
  phone: Place;
}
export interface Work {
  id: string;
  title: string;
  kinds: readonly Kind[];
  /** How many squares high it is, and on a phone. */
  high: number;
  tall: number;
  /** How many squares under the one before it; fewer than none, and it reaches up into what that leaves free. */
  gap?: number;
  href?: string;
  pieces: readonly Piece[];
  words: readonly Words[];
  count?: Count;
  notes?: readonly Note[];
  /** Its film goes from one side of the window to the other. */
  across?: boolean;
}

const { ORANGE, BLUE, GREEN } = COLOURS;
const story = (name: string) => `${home}/work/${name}`;
const shot = (name: string, alt: string, at: Place, phone?: Place, focus?: string): Piece => ({ ...still(`cases/${name}`, alt, focus), at, phone });
/** A few silent seconds, and the whole film on a click. */
const reel = (name: string, alt: string, at: Place, phone: Place, play: Omit<Play, "src">): Piece => {
  const loop = film(`plays/${name}-loop`, alt);
  const whole = `/images/shopos-squares/plays/${name}`;
  return { ...loop, src: `${whole}.webp`, at, phone, play: { src: `${whole}.mp4`, ...play } };
};

export const allWork = {
  /** Two lines on every screen. */
  title: ["Interesting is good.", "*Effective is better.*"],
  text: "See how our teams put ideas and technology to work on real business challenges.",
  all: "All work",
  kinds: KINDS,
  /** In the opening where the first film is not there. */
  notes: [{ name: "steps", at: [11.4, 2, 3.6, 3.6] }] as readonly Note[],
  first: [
    {
      id: "van-heusen",
      title: "Van Heusen",
      kinds: ["Brand & creative", "Content & production"],
      high: 16,
      tall: 27,
      href: story("van-heusen"),
      pieces: [
        reel("pujo", "A family at Durga Puja, among lights and flowers", [11, 0, 4, 7], [3, 8, 5, 9], { title: "Van Heusen, Durga Puja", length: "1:14", spoken: "1 minute 14 seconds", tall: true }),
        { ...shot("van-heusen", "Underwear made of film, pegged on a line against a blue sky over flowers", [1, 8, 9, 6], [0, 0, 8, 5]), logo: logos.vanHeusen, read: true },
        reel("party", "Guests at a grand house on a festive night", [11, 12, 5, 3], [0, 20, 8, 5], { title: "Van Heusen", length: "0:56", spoken: "56 seconds" }),
      ],
      words: [
        { at: [1, 14, 7, 1], phone: [0, 5, 8, 2], text: "We filmed each festival once. After that, *only the names change.*", tone: "pink" },
        { at: [11, 15, 5, 1], phone: [0, 25, 8, 2], text: "A party and a pair of trunks. All made with AI." },
      ],
      count: { big: "10,000", text: "shops, each with ads in its own name", colour: ORANGE, at: [11, 8, 4, 3], phone: [0, 17, 8, 3] },
      notes: [{ name: "takes", at: [8.4, 14.6, 2.1, 2.8], phone: [0.1, 9, 2.6, 3.5] }],
    },
    {
      id: "shein",
      title: "SHEIN",
      kinds: ["Content & production", "Commerce"],
      high: 12,
      tall: 19,
      gap: 1,
      href: story("shein"),
      pieces: [
        { ...shot("shein", "A SHEIN campaign: a woman in a black blazer, hands offering her yellow phones and a keyboard", [1, 0, 7, 7], [0, 0, 8, 8]), read: true },
        shot("shein-terrace", "A woman in cream trousers on a sunny terrace", [9, 1, 4, 5]),
        // One strip, from the plain studio photo to the pictures made of it
        shot("shein-green-mannequin", "A green top on a mannequin", [0, 8, 3, 4], [0, 11, 3, 4]),
        shot("shein-green", "A woman in the green top in a courtyard", [3, 8, 2, 4], [3, 11, 2, 4]),
        shot("shein-green-close", "The green top up close", [5, 8, 3, 4], [5, 11, 3, 4]),
        shot("shein-red-mannequin", "A dark red hooded top on a mannequin", [8, 8, 3, 4], [0, 15, 3, 4]),
        shot("shein-red", "A woman in the red top in a dim, old bar", [11, 8, 2, 4], [3, 15, 2, 4]),
        shot("shein-red-back", "The red top from the back", [13, 8, 3, 4], [5, 15, 3, 4]),
      ],
      words: [{ at: [9, 6, 7, 1], phone: [0, 8, 8, 2], text: "*Five new pictures for every product,* and no two products share a shot.", tone: "green" }],
      notes: [{ name: "five", at: [13.1, 2.4, 2.9, 2.32] }],
    },
    {
      id: "celio",
      title: "Celio",
      kinds: ["Content & production", "Commerce"],
      high: 13,
      tall: 20,
      href: story("celio"),
      pieces: [
        // Without the dark line down its right side
        { ...still("work/celio", "A man in a black shirt standing still under the Eiffel Tower while people rush past"), at: [5, 0, 11, 6], phone: [0, 0, 8, 5], logo: logos.celio, read: true },
        { ...shot("celio-beach", "Two friends in Celio shirts laughing by the sea", [1, 1, 3, 4], [0, 8, 4, 5]), taped: true },
        shot("celio-car", "A man leaning out of an old green car", [0, 6, 4, 6], [4, 9, 4, 5]),
        shot("celio-snow", "A man in a dark blue padded jacket in the mountains", [5, 8, 3, 4], [0, 14, 4, 5]),
        shot("celio-run", "A man running in a white T-shirt", [9, 9, 3, 4], [4, 15, 4, 5]),
        shot("celio-pier", "A man in a striped shirt on a pier", [13, 7, 3, 4]),
      ],
      words: [{ at: [5, 6, 7, 1], phone: [0, 5, 8, 2], text: "The shop, the posts, the films and Diwali, *all from one team.*", tone: "yellow" }],
    },
    {
      id: "derby",
      title: "Derby",
      kinds: ["Content & production", "Performance"],
      high: 13,
      tall: 26,
      gap: 1,
      href: story("derby"),
      pieces: [
        { ...film("plays/derby-loop", "Two friends driving an open cream car past fields"), at: [11, 0, 4, 7], phone: [0, 8, 5, 8] },
        { ...shot("derby", "Three men in Derby shirts laughing on the steps of a house", [1, 1, 9, 7], [0, 0, 8, 6]), logo: logos.derby, read: true },
        shot("derby-bench", "A man in a palm tree T-shirt on a green bench", [7, 10, 3, 4], [5, 12, 3, 4]),
        shot("derby-car", "A man leaning on a cream vintage car by the sea", [11, 8, 5, 4], [0, 21, 8, 5]),
      ],
      words: [{ at: [1, 8, 8, 1], phone: [0, 6, 8, 2], text: "Over 2,000 pictures and 30 films, *without a studio.*", tone: "blue" }],
      count: { big: "+114%", text: "back for every rupee spent on ads", colour: BLUE, at: [1, 10, 5, 3], phone: [0, 17, 8, 3] },
      notes: [{ name: "past", at: [12.4, 12.1, 3, 2], phone: [5.1, 9.4, 2.8, 1.87] }],
    },
  ] as readonly Work[],
  /** On black. */
  films: {
    title: "A film that gets watched.",
    works: [
      {
        id: "fizzy-goblet",
        title: "Fizzy Goblet",
        kinds: ["Brand & creative"],
        high: 11,
        tall: 6,
        across: true,
        pieces: [
          {
            ...reel("fizzy", "Kareena Kapoor Khan on a chaise longue in a palace, with attendants around", [0, 0, 16, 10], [0, 0, 8, 4], { title: "Fizzy Goblet", length: "1:32", spoken: "1 minute 32 seconds" }),
            logo: logos.fizzyGoblet,
          },
        ],
        words: [{ at: [1, 10, 9, 1], phone: [0, 4, 8, 2], text: "Kareena Kapoor Khan, filmed for real in a palace made with AI." }],
        notes: [{ name: "real-white", at: [10, 10.2, 5.6, 1.87] }],
      },
      {
        id: "coke-zero-zero",
        title: "Coke Zero Zero",
        kinds: ["Brand & creative", "Content & production"],
        high: 10,
        tall: 11,
        gap: 1,
        pieces: [
          { ...reel("coke", "A black and gold can of Coca-Cola in a splash of cola", [1, 0, 5, 9], [0, 0, 5, 9], { title: "Coke Zero Zero", length: "0:25", spoken: "25 seconds", tall: true }), logo: logos.cocaCola },
        ],
        words: [{ at: [1, 9, 6, 1], phone: [0, 9, 8, 2], text: "We made the launch for social. One film passed *7.2 million views.*", tone: "yellow" }],
        notes: [{ name: "cold-white", at: [6.8, 0.2, 2.4, 3], phone: [5.2, 1, 2.7, 3.4] }],
      },
      {
        id: "peter-england",
        title: "ARQ by Peter England",
        kinds: ["Brand & creative", "Content & production"],
        high: 6,
        tall: 7,
        // Beside the one before it
        gap: -7,
        pieces: [
          {
            ...reel("peter-england", "A man in a white T-shirt choosing between five colours of it, laid out on a bed", [7, 0, 9, 5], [0, 0, 8, 5], { title: "ARQ by Peter England", length: "0:40", spoken: "40 seconds" }),
            logo: logos.peterEngland,
          },
        ],
        words: [{ at: [7, 5, 9, 1], phone: [0, 5, 8, 2], text: "Ten films to launch their new brand, *delivered in 24 hours.*", tone: "green" }],
        notes: [{ name: "clock-white", at: [12.6, -2.9, 2.8, 2.8] }],
      },
    ] as readonly Work[],
  },
  last: [
    {
      id: "cosmix",
      title: "Cosmix",
      kinds: ["Performance"],
      high: 11,
      tall: 17,
      href: story("cosmix"),
      pieces: [
        { ...shot("cosmix", "A green Cosmix pouch of plant protein between a wooden scoop and a glass of chocolate shake", [8, 0, 7, 9], [0, 0, 8, 8], "50% 86%"), logo: logos.cosmix, read: true },
        shot("cosmix-woman", "A smiling woman holding up a green pouch of Cosmix protein", [1, 1, 6, 6], [3, 11, 5, 5]),
      ],
      words: [{ at: [8, 9, 7, 1], phone: [0, 8, 8, 2], text: "Crafeed, one of our companies, won each new customer for *43% less.*", tone: "pink" }],
      count: { big: "7×", text: "sales on Shopify", colour: GREEN, at: [3, 8, 4, 3], phone: [0, 12, 3, 3] },
      notes: [{ name: "works", at: [0.3, 8, 2.5, 0.94] }],
    },
    {
      id: "crafeed",
      title: "More from Crafeed",
      kinds: ["Performance"],
      high: 8,
      tall: 24,
      gap: 1,
      pieces: [
        shot("sleepy-owl", "A purple box with a Sleepy Owl instant coffee kit", [0, 1, 5, 5], [1, 9, 7, 6]),
        shot("perfora", "An ad for the Perfora flosser: You’re right. Flossing is not necessary.", [6, 0, 4, 7], [0, 0, 4, 7], "50% 100%"),
        shot("dekor", "Metal flowers on the wall over a grey sofa", [11, 2, 5, 5], [0, 18, 7, 5]),
      ],
      words: [
        { at: [0, 6, 5, 1], phone: [1, 15, 7, 2], text: "*41% bigger orders* for Sleepy Owl, and 23% more of them.", tone: "yellow" },
        { at: [6, 7, 4, 1], phone: [4, 0, 4, 3], text: "Perfora got 37% more back from its ads." },
        { at: [11, 7, 5, 1], phone: [0, 23, 7, 1], text: "Dekor did twice the business." },
      ],
      notes: [{ name: "best", at: [10.3, 0.4, 2.9, 1.61], phone: [4.2, 3.4, 3, 1.67] }],
    },
  ] as readonly Work[],
  ask: { title: "Have a challenge of your own?", link: { label: "Let’s talk", href: contact.href } },
};
