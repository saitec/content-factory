import { film, home, still, type Piece, type Place } from "./content";
import { COLOURS, type Sheet } from "./pages";

const { ORANGE, PINK, BLUE, GREEN, YELLOW } = COLOURS;
const shot = (name: string, alt: string, at: Place, phone?: Place, focus?: string): Piece => ({ ...still(`cases/${name}`, alt, focus), at, phone });

/** The case studies on shopos.ai, told again in the order of the content master. Every number is from there, or from Crafeed's own. */
const ALL = {
  "van-heusen": {
    name: { text: "Van Heusen", at: [0.4, 0.45, 7, 1], phone: [0.2, 0.45, 7, 1] },
    title: "Ten thousand shops. *Each with its own ad.*",
    text: "Van Heusen Innerwear sells through thousands of small shops that can’t make ads of their own. So we made one for every shop, in its own name, for three festivals.",
    tone: "pink",
    board: {
      high: 8,
      tall: 12,
      pieces: [
        shot("van-heusen", "Underwear made of film, pegged on a line against a blue sky over flowers", [1, 1, 9, 6], [0, 1, 8, 5]),
        {
          ...film("plays/pujo-loop", "A family at Durga Puja, among lights and flowers"),
          src: "/images/shopos-squares/plays/pujo.webp",
          at: [11, 0, 4, 7],
          phone: [4, 6, 4, 5],
          play: { src: "/images/shopos-squares/plays/pujo.mp4", title: "Van Heusen, Durga Puja", length: "1:14", spoken: "1 minute 14 seconds", tall: true },
        },
      ],
    },
    parts: [
      { middle: true, title: "It isn’t an ad. *It’s a recommendation.*", text: "That’s what a festive greeting is when it comes from a shop you know. These shopkeepers know their customers by name. So the shop goes first, and the brand second.", tone: "yellow" },
      {
        title: "What we made.",
        text: "Five things for every shop: a film, a WhatsApp status, a digital ad, a phone call and a poster for the counter. For Onam in Malayalam, Durga Puja in Bengali and Diwali in Hindi.",
        board: {
          high: 6,
          tall: 5,
          pieces: [
            {
              ...film("plays/party-loop", "Guests at a grand house on a festive night"),
              src: "/images/shopos-squares/plays/party.webp",
              at: [3, 0, 10, 6],
              phone: [0, 0, 8, 5],
              play: { src: "/images/shopos-squares/plays/party.mp4", title: "Van Heusen", length: "0:56", spoken: "56 seconds" },
            },
          ],
        },
        notes: [{ name: "takes", at: [13.3, 5, 2.4, 3.2] }],
      },
      { title: "What AI made possible.", text: "We filmed each festival once. After that only the shop’s name, its town and the owner’s name change. *Every name sits where the actor naturally pauses,* so it never sounds stuck on.", tone: "green" },
      {
        title: "What happened.",
        text: "We planned for 2.9 to 7.9 million views across the three festivals. That’s an estimate, not a count.",
        figures: [
          { big: "10,000", text: "shops, each with ads in its own name", colour: ORANGE },
          { big: "50,000", text: "different pieces, five for every shop", colour: PINK },
          { big: "3", text: "shoot days for all of it", colour: BLUE },
        ],
      },
      { middle: true, title: "What we learnt: *personal doesn’t have to mean small.*", tone: "blue" },
    ],
  },
  shein: {
    name: { text: "SHEIN", at: [0.4, 0.45, 4, 1], phone: [0.2, 0.45, 5, 1] },
    title: "Five thousand products a month. *No templates.*",
    text: "SHEIN adds new clothes all the time, not once a season. Every one of them needs pictures of its own before it can sell.",
    tone: "green",
    board: {
      high: 8,
      tall: 7,
      pieces: [
        shot("shein-mannequin", "Cream trousers on a mannequin in a plain studio", [1, 1, 4, 5], [0, 1, 4, 5]),
        shot("shein-walk", "A woman walking past a stone wall in the same trousers", [6, 1, 4, 5], [4, 1, 4, 5]),
        shot("shein-terrace", "The same woman and trousers on a sunny terrace", [11, 2, 4, 5]),
      ],
    },
    parts: [
      { middle: true, title: "Better pictures *help people decide.*", text: "When you can see clothes on someone, somewhere real, it’s easier to picture them on yourself.", tone: "yellow" },
      {
        title: "What we made.",
        text: "One plain studio photo goes in. Five new pictures come out, for every product, and no two products share a shot. The clothes stay exactly as they are.",
        board: {
          high: 13,
          tall: 14,
          pieces: [
            shot("shein-red-mannequin", "A dark red hooded top on a mannequin", [1, 0, 4, 5], [0, 0, 4, 5]),
            shot("shein-red", "A woman in the red top in a dim, old bar", [6, 1, 4, 5], [4, 0, 4, 5]),
            shot("shein-red-back", "The red top from the back", [11, 0, 4, 5]),
            shot("shein-green-mannequin", "A green top on a mannequin", [1, 7, 4, 5], [0, 5, 4, 5]),
            shot("shein-green", "A woman in the green top in a courtyard", [6, 8, 4, 5], [4, 5, 4, 5]),
            shot("shein-green-close", "The green top up close", [11, 7, 4, 5], [2, 10, 4, 4]),
          ],
        },
      },
      { title: "What AI made possible.", text: "All of it without one more day in a studio. And it keeps getting better at it: a picture good enough to use now takes *88% fewer tries than a year ago.*", tone: "pink" },
      {
        title: "What happened.",
        figures: [
          { big: "5,000+", text: "products photographed every month", colour: GREEN },
          { big: "5", text: "new pictures for each one", colour: YELLOW },
          { big: "50%", text: "less time before new clothes go on sale", colour: PINK },
        ],
      },
      { middle: true, title: "What we learnt: *fast doesn’t have to look the same.*", tone: "blue" },
    ],
  },
  celio: {
    name: { text: "Celio", at: [0.4, 0.45, 4, 1], phone: [0.2, 0.45, 4, 1] },
    title: "The shop, the posts, Diwali. *All one team.*",
    text: "Celio is a French menswear brand that’s big in India. Its shoots went to several vendors, took weeks and cost a lot.",
    tone: "yellow",
    board: {
      high: 8,
      tall: 10,
      pieces: [
        shot("celio", "A man in a black shirt standing still under the Eiffel Tower while people rush past", [1, 1, 10, 6], [0, 1, 8, 4]),
        shot("celio-beach", "Two friends in Celio shirts laughing by the sea", [12, 3, 3, 4], [5, 5, 3, 4]),
      ],
    },
    parts: [
      { middle: true, title: "It had to feel French. *And at home in India.*", text: "The same shirt had to work in Celio’s own shop, on Amazon, on Instagram and in a Diwali greeting.", tone: "pink" },
      {
        title: "What we made.",
        text: "Pictures for the shop, for Amazon and Flipkart and for social. 3D films. And festive greetings that people could make their own.",
        board: {
          high: 12,
          tall: 15,
          pieces: [
            shot("celio-shirt", "A plain photo of a white T-shirt", [1, 0, 3, 4], [0, 0, 4, 5]),
            shot("celio-run", "A man running in the same T-shirt", [5, 1, 3, 4], [4, 0, 4, 5]),
            shot("celio-snow", "A man in a dark blue padded jacket in the mountains", [9, 0, 3, 4], [0, 5, 4, 5]),
            shot("celio-pier", "A man in a striped shirt on a pier", [13, 1, 3, 4], [4, 5, 4, 5]),
            shot("celio-scooter", "A man in a white T-shirt leaning on a scooter by the sea", [3, 7, 3, 4], [0, 10, 4, 5]),
            shot("celio-car", "A man leaning out of an old green car", [7, 8, 3, 4], [4, 10, 4, 5]),
            shot("celio-town", "A man in cream in an old town square", [11, 7, 3, 4]),
          ],
        },
      },
      { title: "What AI made possible.", text: "One way of making everything, with the same light and framing each time. *A plain photo of a T-shirt is enough to start.*", tone: "green" },
      { title: "What happened.", text: "Pictures get made sooner, the shop looks like one shop, and the feed looks like one brand. We don’t have numbers to share yet." },
      { middle: true, title: "What we learnt: *make it well once, use it anywhere.*", tone: "blue" },
    ],
  },
  derby: {
    name: { text: "Derby", at: [0.4, 0.45, 4, 1], phone: [0.2, 0.45, 4, 1] },
    title: "No more waiting. *114% more back from ads.*",
    text: "Derby Jeans Community was running two shoots a month with two vendors, and still falling behind. By the time an ad was ready, it was already old.",
    tone: "blue",
    board: {
      high: 8,
      tall: 10,
      pieces: [
        shot("derby", "Three men in Derby shirts laughing on the steps of a house", [1, 1, 9, 6], [0, 1, 8, 5]),
        { ...film("plays/derby-loop", "Two friends driving an open cream car past fields"), at: [11, 0, 4, 7], phone: [4, 6, 3, 3] },
      ],
    },
    parts: [
      { middle: true, title: "Good clothes. *Not enough to show.*", text: "Every idea had to wait for the next shoot. One that came a day too late waited two more weeks.", tone: "yellow" },
      {
        title: "What we made.",
        text: "Over 2,000 pictures and 30 films, without a studio. The website changes every month, and there are two new posts a day.",
        board: {
          high: 13,
          tall: 15,
          pieces: [
            shot("derby-tennis", "A man in a palm tree T-shirt on a tennis court", [1, 0, 4, 6], [0, 0, 4, 5]),
            shot("derby-bench", "The same man on a green bench", [6, 1, 4, 6], [4, 0, 4, 5]),
            shot("derby-back", "The T-shirt from the back", [11, 0, 4, 6], [0, 5, 4, 5]),
            shot("derby-car", "A man leaning on a cream vintage car by the sea", [1, 8, 7, 5], [0, 10, 8, 5]),
            shot("derby-window", "A man in a dark denim shirt by an old window", [10, 7, 4, 5], [4, 5, 4, 5]),
          ],
        },
      },
      { title: "What AI made possible.", text: "Booking and shooting used to be two of the six steps, and the two Derby couldn’t control. *Now there are four.* From the brief to live went from 14 days to 10.", tone: "pink" },
      {
        title: "What happened.",
        text: "And when people ask AI where to buy jeans, Derby came up more than any of the nine brands we compared it with, in July 2026.",
        figures: [
          { big: "+114%", text: "back for every rupee spent on ads", colour: BLUE },
          { big: "−53%", text: "cost of each sale", colour: YELLOW },
          { big: "−40%", text: "spent on making it all", colour: ORANGE },
        ],
      },
      { middle: true, title: "What we learnt: *good ideas don’t like waiting.*", tone: "green" },
    ],
  },
  cosmix: {
    name: { text: "Cosmix", at: [0.4, 0.45, 4, 1], phone: [0.2, 0.45, 4, 1] },
    title: "Seven times the sales. *43% less per customer.*",
    text: "Cosmix makes plant protein that people like. But its ads had stopped growing. Crafeed, one of our companies, took them on.",
    tone: "yellow",
    board: {
      high: 8,
      tall: 13,
      pieces: [
        shot("cosmix", "A green Cosmix pouch of plant protein between a wooden scoop and a glass of chocolate shake", [1, 1, 8, 6], [0, 1, 8, 6], "50% 86%"),
        shot("cosmix-woman", "A smiling woman holding up a green pouch of Cosmix protein", [10, 1, 5, 5], [3, 7, 5, 5]),
      ],
    },
    parts: [
      { middle: true, title: "Let people meet you first. *Then make them an offer.*", text: "When we looked, there was a gap between hearing about Cosmix and trusting it. That’s what we worked on.", tone: "pink" },
      { title: "What we made.", text: "First, films and posts by real customers that explain the product to as many new people as possible. Then an offer, *only for the ones who came to look.*", tone: "blue" },
      {
        title: "What happened.",
        text: "Seven times the sales on Shopify, within months.",
        figures: [
          { big: "7×", text: "sales on Shopify", colour: GREEN },
          { big: "−43%", text: "cost of each new customer", colour: ORANGE },
        ],
      },
      { middle: true, title: "What we learnt: *trust first, and the sale costs less.*", tone: "green" },
      {
        title: "More from Crafeed.",
        text: "Crafeed has worked with over 120 brands. Here’s what happened for three more of them.",
        cards: [
          { name: "Perfora", title: "37% more back from ads.", text: "The new flosser was shown first to people who already had the toothbrush.", picture: still("cases/perfora", "An ad for the Perfora flosser: You’re right. Flossing is not necessary.", "50% 22%") },
          { name: "Sleepy Owl", title: "41% bigger orders.", text: "And 23% more of them, with a kit that’s easy to give.", picture: still("cases/sleepy-owl", "A purple box with a Sleepy Owl instant coffee kit") },
          { name: "Dekor", title: "Twice the business.", text: "In wall décor, with 26% more orders.", picture: still("cases/dekor", "Metal flowers on the wall over a grey sofa") },
        ],
      },
    ],
  },
} satisfies Record<string, Sheet>;

/** What each is called where another leads to it. */
const NAMES: Record<keyof typeof ALL, string> = { "van-heusen": "Van Heusen", shein: "SHEIN", celio: "Celio", derby: "Derby", cosmix: "Cosmix" };
export const slugs = Object.keys(ALL) as (keyof typeof ALL)[];

/** One of them, and which comes after it. */
export function caseStudy(slug: string): (Sheet & { called: string }) | undefined {
  const i = slugs.indexOf(slug as keyof typeof ALL);
  if (i < 0) return;
  const next = slugs[(i + 1) % slugs.length];
  return { ...(ALL[slugs[i]] as Sheet), called: NAMES[slugs[i]], next: { label: `Next: ${NAMES[next]}`, href: `${home}/work/${next}` } };
}
