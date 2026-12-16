/**
 * The page's doodles, drawn by hand as strokes: each is a viewBox and a list
 * of lines, each line one crayon colour. Doodle.tsx draws them in, one line
 * after another, in the order they are listed here.
 */

export type Crayon = 'blue' | 'sun' | 'pink' | 'green' | 'red' | 'lilac' | 'ink';

export interface Stroke {
  d: string;
  c: Crayon;
  /** Width in viewBox units; 3 if left out. */
  w?: number;
}

export interface DoodleArt {
  box: string;
  strokes: Stroke[];
}

/** A closed circle as a path, so it can be drawn in like any line. */
const ring = (cx: number, cy: number, r: number) =>
  `M${cx + r} ${cy} a${r} ${r} 0 1 0 -${(2 * r).toFixed(2)} 0.4 a${r} ${r} 0 1 0 ${(2 * r).toFixed(2)} -0.4`;

export const DOODLES = {
  /** Under one roof: four little studios, all different, beneath one big roof. */
  studios: {
    box: '0 0 320 200',
    strokes: [
      { d: 'M14 112 C60 86 110 52 160 28 C206 52 254 82 306 110', c: 'red', w: 4 },
      { d: 'M26 172 C90 164 160 176 222 168 S290 170 300 172', c: 'green' },
      { d: 'M50 170 V131 L72 112 L95 131 V170', c: 'blue' },
      { d: 'M66 170 V152 H79 V170', c: 'blue', w: 2.5 },
      { d: 'M110 170 V104 H146 V170', c: 'pink' },
      { d: 'M118 116 h9 v9 h-9z M133 116 h9 v9 h-9z M118 134 h9 v9 h-9z M133 134 h9 v9 h-9z', c: 'pink', w: 2 },
      { d: 'M160 170 V136 L181 118 L202 136 V170', c: 'green' },
      { d: ring(181, 144, 6), c: 'green', w: 2.5 },
      { d: 'M216 170 V130 Q241 104 266 130 V170', c: 'lilac' },
      { d: 'M234 170 V150 Q241 142 248 150 V170', c: 'lilac', w: 2.5 },
      { d: ring(280, 40, 13), c: 'sun' },
      { d: 'M280 14 v-8 M302 24 l6 -5 M306 44 h8 M258 24 l-6 -5', c: 'sun', w: 2.5 },
      { d: 'M34 52 q6 -7 12 0 q6 -7 12 0 M66 38 q5 -6 10 0 q5 -6 10 0', c: 'blue', w: 2 },
    ],
  },

  /** Two little robots, chattering at each other. */
  bots: {
    box: '0 0 240 170',
    strokes: [
      { d: 'M24 96 h62 v52 h-62z', c: 'blue' },
      { d: 'M55 96 V80', c: 'blue', w: 2.5 },
      { d: ring(55, 75, 5), c: 'red', w: 2.5 },
      { d: `${ring(42, 116, 5)} ${ring(68, 116, 5)}`, c: 'blue', w: 2.5 },
      { d: 'M40 134 l6 4 l6 -4 l6 4 l6 -4 l6 4', c: 'blue', w: 2 },
      { d: 'M154 96 h62 v52 h-62z', c: 'lilac' },
      { d: 'M185 96 V80', c: 'lilac', w: 2.5 },
      { d: ring(185, 75, 5), c: 'sun', w: 2.5 },
      { d: `${ring(172, 116, 5)} ${ring(198, 116, 5)}`, c: 'lilac', w: 2.5 },
      { d: 'M171 134 h28', c: 'lilac', w: 2 },
      { d: 'M70 56 C70 30 120 22 132 40 C142 56 120 70 96 66 L82 80 L86 63 C76 62 70 60 70 56z', c: 'pink' },
      { d: 'M88 46 q5 -6 10 0 q5 6 10 0 q5 -6 10 0', c: 'pink', w: 2 },
      { d: 'M140 30 C140 10 190 6 200 22 C208 36 190 46 172 44 L162 56 L164 42 C150 40 140 36 140 30z', c: 'green' },
      { d: 'M156 26 h4 M166 26 h4 M176 26 h4 M186 26 h4', c: 'green', w: 2.5 },
    ],
  },

  /** A bowl of slop: it overflows, drips, and is not happy about it. */
  slop: {
    box: '0 0 220 180',
    strokes: [
      { d: 'M30 96 C36 150 70 166 110 166 C150 166 184 150 190 96 Z', c: 'green' },
      { d: 'M34 96 C40 70 70 80 80 64 C92 46 112 66 126 58 C146 48 150 78 172 74 C186 72 190 86 186 96', c: 'pink' },
      { d: 'M52 100 C52 114 46 120 48 128 M150 100 C152 112 160 116 158 126 M106 100 C106 110 110 112 108 120', c: 'pink', w: 2.5 },
      { d: `${ring(96, 80, 3)} ${ring(124, 78, 3)}`, c: 'ink', w: 2 },
      { d: 'M100 94 Q110 86 120 94', c: 'ink', w: 2 },
      { d: 'M80 40 q-8 -10 0 -18 q8 -8 0 -16 M110 34 q-8 -10 0 -18 q8 -8 0 -16 M140 40 q-8 -10 0 -18 q8 -8 0 -16', c: 'lilac', w: 2 },
      { d: 'M182 34 l4 -4 l4 4 l4 -4 M190 52 q6 -2 8 4', c: 'ink', w: 1.8 },
    ],
  },

  /** A little studio taking off on a rocket: supercharged. */
  lift: {
    box: '0 0 220 220',
    strokes: [
      { d: 'M80 120 V78 L110 52 L140 78 V120 Z', c: 'blue' },
      { d: 'M100 120 V98 H120 V120', c: 'blue', w: 2.5 },
      { d: 'M72 120 H148 L140 138 H80 Z', c: 'red' },
      { d: 'M84 138 L76 156 M136 138 L144 156', c: 'red', w: 2.5 },
      { d: 'M92 140 C88 166 100 178 110 196 C120 178 132 166 128 140', c: 'sun' },
      { d: 'M102 142 C100 158 106 166 110 176 C114 166 120 158 118 142', c: 'red', w: 2.5 },
      { d: 'M36 60 l6 -16 l6 16 l-16 -6 l20 0z', c: 'sun', w: 2 },
      { d: 'M170 46 l4 -10 l4 10 l-10 -4 l12 0z', c: 'pink', w: 2 },
      { d: 'M178 116 l3 -8 l3 8 l-8 -3 l10 0z', c: 'lilac', w: 2 },
      { d: 'M40 150 q10 -8 20 0 M160 170 q10 -8 20 0', c: 'green', w: 2 },
    ],
  },

  /** A shopping bag with a happy heart on it. */
  heart: {
    box: '0 0 220 200',
    strokes: [
      { d: 'M50 70 L44 180 H176 L170 70 Z', c: 'blue' },
      { d: 'M80 70 C80 30 140 30 140 70', c: 'blue', w: 2.5 },
      { d: 'M110 160 C70 132 66 108 82 98 C96 90 106 100 110 108 C114 100 124 90 138 98 C154 108 150 132 110 160 Z', c: 'red' },
      { d: `${ring(100, 118, 2.5)} ${ring(120, 118, 2.5)}`, c: 'ink', w: 2 },
      { d: 'M100 130 Q110 138 120 130', c: 'ink', w: 2 },
      { d: 'M28 44 l4 -10 l4 10 l-10 -4 l12 0z', c: 'sun', w: 2 },
      { d: 'M186 40 l5 -12 l5 12 l-12 -4 l14 0z', c: 'pink', w: 2 },
      { d: 'M192 132 q6 -6 12 0', c: 'green', w: 2 },
    ],
  },

  /** A loopy arrow, pointing on. */
  arrow: {
    box: '0 0 170 70',
    strokes: [
      { d: 'M6 40 C30 14 58 14 62 34 C66 54 40 58 44 40 C50 18 100 46 150 34', c: 'sun', w: 4 },
      { d: 'M134 20 L152 33 L134 48', c: 'sun', w: 4 },
    ],
  },

  /** A crayon swoosh to underline a word. */
  swoosh: {
    box: '0 0 240 20',
    strokes: [{ d: 'M4 12 C50 4 100 6 140 10 S210 14 236 6', c: 'sun', w: 5 }],
  },

  /** Where we work: a low Bengaluru building, a rain tree and an auto-rickshaw. */
  bengaluru: {
    box: '0 0 520 230',
    strokes: [
      { d: 'M10 206 C120 200 260 210 400 203 S500 206 510 205', c: 'blue', w: 2.5 },
      { d: 'M70 206 V158 M70 176 L54 160 M70 168 L88 154', c: 'ink', w: 2.5 },
      { d: 'M20 146 C12 118 40 110 50 112 C56 90 86 90 94 100 C112 88 136 104 128 122 C146 130 132 152 112 150 C96 160 50 160 20 146 Z', c: 'green' },
      { d: 'M150 206 V112 H334 V206', c: 'sun' },
      { d: 'M140 112 H344', c: 'sun', w: 4 },
      { d: 'M222 112 Q242 80 262 112', c: 'sun' },
      { d: 'M242 88 V66 M242 66 l16 5 l-16 5', c: 'red', w: 2.5 },
      { d: 'M168 206 V166 Q181 150 194 166 V206 M229 206 V166 Q242 150 255 166 V206 M290 206 V166 Q303 150 316 166 V206', c: 'sun', w: 2.5 },
      { d: 'M170 128 h20 v18 h-20z M232 128 h20 v18 h-20z M294 128 h20 v18 h-20z', c: 'sun', w: 2 },
      { d: 'M384 186 V160 Q388 128 424 128 H456 Q470 128 472 150 V186 Z', c: 'sun' },
      { d: 'M384 172 H472 M424 128 V186', c: 'green', w: 2.5 },
      { d: `${ring(402, 194, 10)} ${ring(458, 194, 10)}`, c: 'ink', w: 2.5 },
      { d: 'M472 154 L486 164', c: 'ink', w: 2.5 },
      { d: ring(470, 48, 16), c: 'sun' },
      { d: 'M470 18 v-8 M496 30 l6 -6 M500 52 h8 M444 30 l-6 -6', c: 'sun', w: 2.5 },
      { d: 'M340 46 q6 -7 12 0 q6 -7 12 0 M380 30 q5 -6 10 0 q5 -6 10 0', c: 'blue', w: 2 },
    ],
  },

  /** A short curly arrow, for the notes beside the Warehouse. */
  curl: {
    box: '0 0 90 60',
    strokes: [
      { d: 'M6 10 C30 4 50 14 46 28 C42 40 26 34 34 24 C44 14 66 30 80 48', c: 'ink', w: 2.2 },
      { d: 'M70 46 L81 49 L79 37', c: 'ink', w: 2.2 },
    ],
  },
} satisfies Record<string, DoodleArt>;

export type DoodleName = keyof typeof DOODLES;

/** The socials, doodled. */
export const SOCIAL_ICONS: Record<string, string> = {
  linkedin: 'M5 5 h22 v22 h-22z M10 14 v8 M10 10 v0.5 M15 22 v-8 M15 17 C15 12 22 12 22 17 V22',
  instagram: 'M6 9 C6 6 8 5 10 5 H22 C25 5 27 7 27 10 V22 C27 25 25 27 22 27 H10 C7 27 5 25 5 22 Z M22 16 a6 6 0 1 0 -12 0.3 a6 6 0 1 0 12 -0.3 M23 9.5 v0.5',
  x: 'M7 6 L25 26 M25 6 L7 26',
};
