/**
 * Everything the ShopOS site says and shows, in the order it is seen:
 * the hero, which opens on “shopos” and grows into one statement over the studios' logos; the
 * black that rises over it with the outcomes line; case studies and every brand; the manifesto; Memory; and where to say hi.
 */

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
 * between “shop” and “os”, then fly out to a ring round the statement, none over another. Each has
 * its shape (width over height), its place on a wide screen and on a phone, how far it is turned,
 * and the one flat colour the whole screen turns when it is pointed at. A place is across, down
 * and width, from the middle of the screen, in units of a 1440 wide screen (a 390 wide phone).
 *
 * No two studios share a colour: coral, fluorescent lime, blue, rose, orange (KTLG's own) and
 * yellow. Green is kept for Shopify work, as on the Cosmix card.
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
    at: [-555, -92, 205],
    phone: [-124, -142, 100],
    out: [-16, 6, -64, 4],
    turn: -8,
  },
  {
    id: "content-factory",
    name: "Content Factory",
    src: `${PATCH}/content-factory.webp`,
    ratio: 1000 / 578,
    tone: "#d0fe0d",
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
    at: [568, 4, 195],
    phone: [126, 122, 100],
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
    ratio: 1000 / 371,
    tone: "#ff9a3c",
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

/** One case study card. Without a logo file, the brand's name is set in type. */
export interface Case {
  client: string;
  logo?: { src: string; ratio: number };
  result: string;
  how: string[];
  photo: string;
  bg: string;
  href: string;
}

export const content = {
  meta: { title: "ShopOS · Studios with taste" },
  hero: {
    /** What the page opens on, in the two halves the logos pop up between. */
    word: ["shop", "os"],
    /** The one line of the first screen, in the words from the call. */
    title: "We roll up taste.",
    /** The small line along the foot; pointing at a logo rewrites it for that studio. */
    line: "ShopOS acquires creative agencies and accelerates them with context and the best of AI.",
  },
  /** On the black that rises over the hero: one line that fills in a letter at a time. */
  outcomes: {
    line: "So your brand gets outcomes never possible before.",
  },
  /**
   * Case studies as Bending Spoons' product cards: the brand's logo, what it moved, how, and a
   * picture running off the card. All six are Crafeed's, in its own words. Each card's colour is
   * drawn from its picture (NeceSera's and My Avni's are their backdrops, so picture and card are
   * one), warm down the left and cool down the right. Under them, every brand we've worked with,
   * in KTLG's grid.
   */
  cases: {
    title: "Case studies",
    more: "See the work",
    roster: "Brands we’ve worked with",
    items: [
      {
        client: "Cosmix",
        result: "7× growth in Shopify revenue",
        how: ["Rebuilt paid ads across Meta and Google", "Paired customer videos with ads that teach", "Sharply cut the cost of a new customer"],
        photo: "cosmix",
        bg: "#a9e6a0",
        href: "/crafeed/work/paid-ads",
      },
      {
        client: "Dressfolk",
        logo: { src: "dressfolk.png", ratio: 510 / 48 },
        result: "3× return on festive ads",
        how: ["Restructured the funnel across Meta and Google", "Launched limited sarees for Diwali and Karwa Chauth", "Brought in more first-time customers"],
        photo: "dressfolk",
        bg: "#8fb4ff",
        href: "/crafeed/work/dressfolk",
      },
      {
        client: "Odd Giraffe",
        logo: { src: "giraffe.png", ratio: 280 / 69 },
        result: "120% growth in revenue",
        how: ["Made a fresh bank of unboxings, flatlays and jokes", "Scaled the winners into new audiences", "Brought more customers back"],
        photo: "oddgiraffe",
        bg: "#ffe14d",
        href: "/crafeed/work/odd-giraffe",
      },
      {
        client: "NeceSera",
        logo: { src: "necesera.png", ratio: 390 / 89 },
        result: "2× revenue, at a lower cost per order",
        how: ["Reworked the ad account and its audiences", "Tested editorial, founder-led and customer videos", "Made landing pages more personal"],
        photo: "necesera",
        bg: "#cbb8ef",
        href: "/crafeed/work/necesera",
      },
      {
        client: "Petsy",
        logo: { src: "petsy.png", ratio: 423 / 163 },
        result: "A lower cost for every new customer",
        how: ["Moved from broad audiences to new pet parents", "Ran campaigns for supplements, grooming and treats", "Won more repeat orders"],
        photo: "petsy",
        bg: "#ff8674",
        href: "/crafeed/work/petsy",
      },
      {
        client: "My Avni",
        result: "40% more customers coming back",
        how: ["Made ads that answer real questions", "Sent emails made for each kind of customer", "Raised what each customer is worth over time"],
        photo: "myavni",
        bg: "#f6b3cf",
        href: "/crafeed/work/my-avni",
      },
    ] as Case[],
    /** The brands shopos.ai shows, in its order: file, name, and the logo's size. */
    brands: [
      ["shein", "SHEIN", 424, 89],
      ["celio", "Celio", 444, 96],
      ["van-heusen", "Van Heusen", 515, 96],
      ["derby-jeans", "Derby Jeans", 312, 116],
      ["calvin-klein", "Calvin Klein", 521, 82],
      ["tommy-hilfiger", "Tommy Hilfiger", 792, 44],
      ["gap", "Gap", 191, 142],
      ["armani-exchange", "Armani Exchange", 360, 166],
      ["myntra", "Myntra", 356, 116],
      ["ajio", "AJIO", 348, 101],
      ["lifestyle", "Lifestyle", 528, 75],
      ["max", "Max", 350, 89],
      ["splash", "Splash", 302, 118],
      ["lee-cooper", "Lee Cooper", 205, 118],
      ["nautica", "Nautica", 526, 75],
      ["french-connection", "French Connection", 178, 33],
      ["libas", "Libas", 181, 135],
      ["blackberrys", "Blackberrys", 524, 65],
      ["campus-sutra", "Campus Sutra", 181, 120],
      ["john-player-special", "John Player Special", 92, 106],
      ["raid-london", "Raid London", 443, 94],
      ["r-and-b", "R&B", 265, 108],
      ["6th-street", "AIVI (6thStreet)", 220, 130],
      ["the-bear-house", "The Bear House", 363, 101],
      ["one8", "One8", 152, 183],
      ["agilitas", "Agilitas", 303, 113],
      ["giva", "Giva", 348, 101],
      ["mothercare", "Mothercare", 525, 80],
      ["babyshop", "Babyshop", 457, 99],
      ["hamleys", "Hamleys", 261, 140],
      ["gerber", "Gerber", 212, 183],
      ["r-for-rabbit", "R for Rabbit", 272, 183],
      ["wakefit", "Wakefit", 340, 108],
      ["amazon-basics", "Amazon Basics", 199, 130],
      ["nothing-phone", "Nothing", 513, 68],
      ["cred", "CRED", 154, 183],
      ["sonic-lamb", "Sonic Lamb", 391, 106],
      ["story-tv", "Story TV", 278, 77],
      ["narayana-health", "Narayana Health", 341, 135],
      ["apparel-group", "Apparel Group", 472, 89],
      ["landmark-group", "Landmark Group", 449, 99],
      ["aditya-birla-lifestyle-brands", "Aditya Birla Lifestyle Brands", 156, 152],
    ] as [file: string, name: string, w: number, h: number][],
  },
  /**
   * The manifesto, read in the middle of the screen as the page scrolls (after atulkhola.com): the
   * line being read is dark, the rest faint, and things pop up round it. The page turns white as it
   * starts. The last line holds a role ({role}) that never stops turning over, each with its own
   * colour and two felt objects. *Starred* words get the pen.
   */
  manifesto: {
    label: "Manifesto",
    lines: [
      "ShopOS is an AI lab.",
      "We acquire creative studios, and accelerate them with AI.",
      "With AI making everything, standing out takes *meaning, craft and people.*",
      "It takes {role} together to make something *magical.*",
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
   * Memory (the Warehouse), after Legora's stack: plates of glass drop onto each other as the page
   * scrolls, one for each layer, then what comes out of them, and a clear cover marked Memory
   * closes over it all. Each layer says its line while it lands. The names are also set on the
   * plates in the film (scripts/memory-stack.py), so change both together.
   */
  memory: {
    title: "And it gets better each time.",
    film: `${IMG}/memory/stack`,
    layers: [
      { name: "Your brand", text: "Your look, your products, and what you stand for." },
      { name: "Brand language", text: "How you sound, in every line we write." },
      { name: "Brand context", text: "Who buys, and why. Who else is on the shelf." },
      { name: "Everything made", text: "Every campaign so far, and what worked." },
      { name: "Better work", text: "Films, ads, posts and stores that start from all of it." },
      { name: "Memory", text: "It all stays in one place, so the next thing we make is better." },
    ],
  },
  /** How the page ends: the building, one line, where to write, then a last screen of film. */
  contact: {
    /** A tall warehouse in coloured lines that draws itself (scripts/warehouse-drawing.py). */
    picture: { src: `${IMG}/foot/warehouse.svg`, width: 740, height: 950 },
    line: "Stop by and say hi.",
    mail: "hi@shopos.ai",
    mailFor: "for brands and agencies",
    copy: "Copy the address",
    copied: "Copied",
    link: {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/shopos-ai/",
      text: "for what we’re making",
    },
    place: "ShopOS AI Labs, 2026",
    /** Where the studio is, and the time there, on the last screen. */
    city: "Bengaluru, India",
    zone: { name: "Asia/Kolkata", short: "IST", label: "Local time" },
    /**
     * The last screen, after littleplains.com: a calm film that fills it, with the hero's line
     * over it once more. The film is Content Factory's closing field (public/closer).
     */
    scene: {
      film: "/closer/field-loop.mp4",
      still: `${IMG}/foot/field.jpg`,
      line: "We roll up taste.",
    },
  },
};
