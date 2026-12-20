/**
 * Everything the ShopOS site says and shows, in the order it is seen:
 * the hero, which opens on “shopos”, says one statement over the studios' logos and, one scroll on,
 * a second over the brands'; the black with case studies; the manifesto; Memory; and the foot, with
 * where to write and the way to who we are. Then the About page.
 */

/** Where the home lives. The one place to change when the site moves to another address. */
export const HOME = "/shopos-website";

const IMG = "/images/shopos-grid";

/** A studio: its name, the line the hero says for it, and its site if it has one. */
export interface Studio {
  id: string;
  name: string;
  line: string;
  link?: string;
}

export const studios: Studio[] = [
  {
    id: "herdunherd",
    name: "Herd Unherd",
    line: "Makes the one thing nobody in your feed is making.",
    link: "https://content-factory-liard.vercel.app/herdunherd",
  },
  {
    id: "content-factory",
    name: "Content Factory",
    line: "Turns ideas into posts, every day.",
    link: "https://content-factory-liard.vercel.app/",
  },
  {
    id: "crafeed",
    name: "Crafeed",
    line: "Runs the ads, the creative in them, and the store they land on.",
    link: "https://content-factory-liard.vercel.app/crafeed",
  },
  {
    id: "4lunches",
    name: "4Lunches",
    line: "Answers every call in your brand’s voice.",
  },
  {
    id: "ktlg",
    name: "KTLG",
    line: "Tests your product pictures and keeps the one that sells.",
    link: "https://katalog-virid.vercel.app/",
  },
  {
    id: "sloosh",
    name: "Sloosh",
    line: "Puts every image and video model in one place.",
    link: "https://sloosh.ai",
  },
];

/**
 * The studios' logos as soft, puffy felt patches (made in Sloosh). As the page opens they pop up
 * between the two halves of our wordmark, then fly out to a ring round the statement, none over another. Each has
 * its shape (width over height), its place on a wide screen and on a phone, how far it is turned,
 * and the one flat colour the whole screen turns when it is pointed at. A place is across, down
 * and width, from the middle of the screen, in units of a 1440 wide screen (a 390 wide phone).
 *
 * No two studios share a colour: coral, pale neon lime, blue, rose, green (KTLG's) and yellow.
 */
export interface Patch {
  id: string;
  name: string;
  src: string;
  ratio: number;
  /** What the screen turns when it is pointed at. */
  tone: string;
  at: [x: number, y: number, w: number];
  phone: [x: number, y: number, w: number];
  /** Where it heads as the page scrolls on: across and down, in hundredths of the screen, on a wide screen and then on a phone. */
  out: [x: number, y: number, phoneX: number, phoneY: number];
  turn: number;
  wide?: boolean;
  /** Its dark parts in cream, laid over it once the black is behind it. */
  light?: string;
}

const PATCH = `${IMG}/patches`;

export const patches: Patch[] = [
  {
    id: "herdunherd",
    name: "Herd Unherd",
    src: `${PATCH}/herdunherd.webp`,
    ratio: 868 / 855,
    tone: "#ff8176",
    at: [-548, -84, 158],
    phone: [-124, -142, 82],
    out: [-16, 6, -64, 4],
    turn: -8,
  },
  {
    id: "content-factory",
    name: "Content Factory",
    src: `${PATCH}/content-factory.webp`,
    ratio: 1000 / 620,
    tone: "#eaff9a",
    at: [-215, -262, 290],
    phone: [18, -272, 190],
    out: [-34, -22, -30, -56],
    turn: 4,
    wide: true,
  },
  {
    id: "crafeed",
    name: "Crafeed",
    src: `${PATCH}/crafeed.webp`,
    ratio: 838 / 855,
    tone: "#52a9fe",
    at: [566, 4, 178],
    phone: [126, 122, 94],
    out: [42, -40, 64, -34],
    turn: 7,
  },
  {
    id: "4lunches",
    name: "4Lunches",
    src: `${PATCH}/4lunches.webp`,
    ratio: 1000 / 290,
    tone: "#ffb1c8",
    at: [-338, 236, 372],
    phone: [-82, 134, 196],
    out: [-44, 12, -78, 6],
    turn: -4,
    wide: true,
  },
  {
    id: "ktlg",
    name: "KTLG",
    src: `${PATCH}/ktlg.webp`,
    light: `${PATCH}/ktlg-light.webp`,
    ratio: 1000 / 373,
    tone: "#7fe39b",
    at: [288, -240, 320],
    phone: [94, -150, 170],
    out: [30, -10, 84, -22],
    turn: 4,
    wide: true,
  },
  {
    id: "sloosh",
    name: "Sloosh",
    src: `${PATCH}/sloosh.webp`,
    ratio: 910 / 424,
    tone: "#ffdc4f",
    at: [332, 224, 320],
    phone: [26, 242, 180],
    out: [34, 16, 96, 8],
    turn: -5,
    wide: true,
  },
];

/**
 * The brands whose logos take the studios' places one scroll in, in the same felt. Places and
 * sizes are as for the studios; `dark` ones turn light once the black is behind them.
 */
export interface Client {
  name: string;
  src: string;
  ratio: number;
  at: [x: number, y: number, w: number];
  phone: [x: number, y: number, w: number];
  out: [x: number, y: number, phoneX: number, phoneY: number];
  turn: number;
  dark?: boolean;
}

export const clients: Client[] = [
  {
    name: "Hamleys",
    src: `${PATCH}/hamleys.webp`,
    ratio: 900 / 542,
    at: [-560, -70, 230],
    phone: [-118, -158, 116],
    out: [-16, 6, -64, 4],
    turn: -6,
  },
  {
    name: "Calvin Klein",
    src: `${PATCH}/calvin-klein.webp`,
    ratio: 900 / 181,
    at: [-225, -256, 350],
    phone: [8, -272, 220],
    out: [-34, -22, -30, -56],
    turn: 3,
    dark: true,
  },
  {
    name: "Lee Cooper",
    src: `${PATCH}/lee-cooper.webp`,
    ratio: 900 / 603,
    at: [568, 10, 220],
    phone: [122, 138, 116],
    out: [42, -40, 64, -34],
    turn: 6,
  },
  {
    name: "Wakefit",
    src: `${PATCH}/wakefit.webp`,
    ratio: 900 / 333,
    at: [-334, 232, 300],
    phone: [-84, 152, 164],
    out: [-44, 12, -78, 6],
    turn: -4,
    dark: true,
  },
  {
    name: "Myntra",
    src: `${PATCH}/myntra.webp`,
    ratio: 900 / 278,
    at: [286, -240, 310],
    phone: [92, -176, 166],
    out: [30, -10, 84, -22],
    turn: 4,
  },
  {
    name: "Gap",
    src: `${PATCH}/gap.webp`,
    ratio: 900 / 752,
    at: [318, 226, 170],
    phone: [26, 254, 104],
    out: [34, 16, 96, 8],
    turn: -5,
    dark: true,
  },
];

/** One case study card. Without a logo file, the brand's name is set in type. */
export interface Case {
  client: string;
  logo?: { src: string; ratio: number };
  result: string;
  photo: string;
  href: string;
}

export const content = {
  meta: { title: "ShopOS · Studios with taste" },
  hero: {
    /** The one line of the first screen, in the words from the call. */
    title: "We roll up taste.",
    /** The small line along the foot; pointing at a logo rewrites it for that studio. */
    line: "ShopOS acquires creative agencies and accelerates them with context and the best of AI.",
    /** One scroll on: what that means for a brand, in two rows, over the brands' logos. */
    then: {
      title: "So your brand gets outcomes\nnever possible before.",
      line: "Brands we’ve worked with",
    },
  },
  /** The small way to write to us that stays in the corner once the page has been scrolled. */
  hi: "Get in touch",
  /**
   * Case studies as a slow row of tall cards, after Framer's: the brand's logo on black, with what
   * it moved along the foot, and the picture coming up behind when it is pointed at. All six are
   * Crafeed's, in its own words.
   */
  cases: {
    title: "Case studies",
    items: [
      {
        client: "Cosmix",
        result: "7× growth in Shopify revenue",
        photo: "cosmix",
        href: "/crafeed/work/paid-ads",
      },
      {
        client: "Dressfolk",
        logo: { src: "dressfolk.png", ratio: 510 / 48 },
        result: "3× return on festive ads",
        photo: "dressfolk",
        href: "/crafeed/work/dressfolk",
      },
      {
        client: "Odd Giraffe",
        logo: { src: "giraffe.png", ratio: 280 / 69 },
        result: "120% growth in revenue",
        photo: "oddgiraffe",
        href: "/crafeed/work/odd-giraffe",
      },
      {
        client: "NeceSera",
        logo: { src: "necesera.png", ratio: 390 / 89 },
        result: "2× revenue, at a lower cost per order",
        photo: "necesera",
        href: "/crafeed/work/necesera",
      },
      {
        client: "Petsy",
        logo: { src: "petsy.png", ratio: 423 / 163 },
        result: "A lower cost for every new customer",
        photo: "petsy",
        href: "/crafeed/work/petsy",
      },
      {
        client: "My Avni",
        result: "40% more customers coming back",
        photo: "myavni",
        href: "/crafeed/work/my-avni",
      },
    ] as Case[],
  },
  /**
   * The manifesto, read in the middle of the screen as the page scrolls (after atulkhola.com): the
   * line being read is dark, the rest faint, and things pop up round it. The last line holds a role ({role}) that never stops turning over, each with its own
   * colour and two felt objects; its line break is kept. *Starred* words get the pen.
   */
  manifesto: {
    lines: [
      "ShopOS is an AI lab.",
      "We acquire creative studios, and accelerate them with AI.",
      "With AI making everything, standing out takes *meaning, craft and people.*",
      "It takes {role} together\nto make something *magical.*",
    ],
    roles: [
      { word: "storytellers", ink: "#e0262b", art: ["book", "bubble"] },
      { word: "designers", ink: "#2463eb", art: ["pencil", "palette"] },
      { word: "directors", ink: "#f25c05", art: ["clapper", "megaphone"] },
      { word: "technologists", ink: "#7a5af0", art: ["robot", "computer"] },
      { word: "humans", ink: "#f0307e", art: ["hand", "heart"] },
    ],
  },
  /**
   * Memory (the Warehouse), after legora.com: six felt cushions for what we keep drop onto each
   * other as the page scrolls, then a black cover with OS on it comes down over them. The film is
   * made by scripts/memory-stack.py, and these names match what is sewn on the cushions.
   */
  memory: {
    title: "And it gets better each time.",
    film: `${IMG}/memory/stack`,
    layers: [
      { name: "Your brand", text: "Your look, your products, and what you stand for." },
      { name: "Brand language", text: "How you sound, in every line we write." },
      { name: "Brand context", text: "Who buys, and why. Who else is on the shelf." },
      { name: "Everything made", text: "Every campaign so far, and what worked." },
      { name: "Benchmarks", text: "The best work so far, kept as the mark to beat." },
      { name: "Evals", text: "Every new piece is checked against that before you see it." },
      { name: "ShopOS", text: "It all runs as one system, so the next thing we make is better." },
    ],
  },
  /**
   * How the page ends: on the black, one line, a sentence to fill in that becomes a mail to us, and
   * our name with the way to the About page; then a last screen of film.
   */
  contact: {
    line: "Stop by and say hi.",
    /** The sentence, in pieces round its blanks: what each is called, and the hint in it. */
    ask: {
      parts: ["Hi, I’m", "from", "and we’d love help with"],
      blanks: [
        { name: "Your name", hint: "your name" },
        { name: "Your brand", hint: "your brand" },
        { name: "What you need", hint: "our next launch" },
      ],
      send: "Get in touch",
      subject: "Hello from",
    },
    mail: "hi@shopos.ai",
    mailFor: "for brands and agencies",
    copy: "Copy the address",
    copied: "Copied",
    link: {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/shopos-ai/",
      text: "for what we’re making",
    },
    /** The other page, beside our name. */
    pages: [{ label: "About", href: `${HOME}/about` }],
    place: "ShopOS AI Labs, 2026",
    /** Where the studio is, and what time it is for whoever is reading. */
    city: "San Francisco",
    time: "Your time",
    /**
     * The last screen, after littleplains.com: a calm film that fills it, with one line
     * over it.
     */
    scene: {
      still: `${IMG}/foot/evening.jpg`,
      film: `${IMG}/foot/evening.mp4`,
      line: "Ideas, Art & Technology.",
    },
  },
  /** The About page: who we are, in the words of the first ShopOS site, then each studio. */
  about: {
    meta: "About · ShopOS",
    title: "About",
    studios: "The studios",
    lines: [
      "Hello, there! We’re ShopOS, the best creative studios in the world under one roof.",
      "The internet is filling up with bots talking to bots, and moving at the speed of AI shouldn’t mean making AI slop.",
      "So we find studios with taste, bring them in and supercharge them, and brands make more, sell more, and still feel human.",
    ],
  },
};
