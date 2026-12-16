/**
 * The page's doodles, drawn by hand as strokes. Most lines are black; a few
 * take a plain, natural colour where a child would reach for one (the sun,
 * a leaf, a heart, a flag). Doodle.tsx draws them in, line after line, in
 * the order they are listed.
 */

export type Crayon = 'sun' | 'leaf' | 'sky' | 'brick';

export interface Stroke {
  d: string;
  /** Black if left out. */
  c?: Crayon;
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

/** A small sun with its rays. */
const sun = (cx: number, cy: number, r: number): Stroke[] => [
  { d: ring(cx, cy, r), c: 'sun' },
  {
    d: [0, 45, 90, 135, 180, 225, 270, 315]
      .map((a) => {
        const t = (a * Math.PI) / 180;
        const x1 = cx + Math.cos(t) * (r + 5);
        const y1 = cy + Math.sin(t) * (r + 5);
        const x2 = cx + Math.cos(t) * (r + 11);
        const y2 = cy + Math.sin(t) * (r + 11);
        return `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`;
      })
      .join(' '),
    c: 'sun',
    w: 2.2,
  },
];

/** Two birds far off. */
const birds = (x: number, y: number): Stroke => ({
  d: `M${x} ${y} q6 -7 12 0 q6 -7 12 0 M${x + 32} ${y - 14} q5 -6 10 0 q5 -6 10 0`,
  w: 1.8,
});

export const DOODLES = {
  /** Someone lying on the grass, drawing: the page's human start. */
  person: {
    box: '0 0 340 180',
    strokes: [
      { d: 'M8 150 C70 142 150 154 220 146 S310 150 332 148', c: 'leaf' },
      { d: 'M40 150 l-3 -9 M46 150 l1 -11 M52 150 l4 -8 M262 148 l-3 -9 M268 148 l1 -10 M274 148 l4 -8', c: 'leaf', w: 2 },
      // Head, hair and face.
      { d: ring(112, 104, 14) },
      { d: 'M99 99 C100 84 122 82 127 97 C120 92 110 92 99 99', w: 2.5 },
      { d: 'M107 108 q4 3 8 0', w: 2 },
      // Body along the grass.
      { d: 'M124 112 C150 104 196 106 222 118 C214 130 160 132 126 126' },
      // Legs up behind, crossed at the ankle.
      { d: 'M220 116 C232 104 238 92 246 78 M222 124 C240 116 250 104 262 90' },
      { d: 'M244 80 l9 -5 M260 92 l9 -4', w: 2.5 },
      // Arm to the page, and the page.
      { d: 'M128 120 C124 132 132 140 146 140' },
      { d: 'M140 136 L190 138 L188 150 L138 148 Z' },
      { d: 'M150 143 q6 -5 12 0 q6 5 12 0', c: 'sky', w: 2 },
      { d: 'M146 140 l-9 -12', c: 'brick', w: 2.5 },
      ...sun(288, 40, 13),
      birds(40, 46),
      { d: `${ring(78, 142, 3.5)} M78 146 v4`, c: 'brick', w: 2 },
    ],
  },

  /** Two little robots, chattering at each other. */
  bots: {
    box: '0 0 240 170',
    strokes: [
      { d: 'M24 96 C24 92 26 90 30 90 H80 C84 90 86 92 86 96 V142 C86 146 84 148 80 148 H30 C26 148 24 146 24 142 Z' },
      { d: 'M55 90 V76', w: 2.5 },
      { d: ring(55, 71, 5), c: 'brick', w: 2.5 },
      { d: `${ring(42, 112, 6)} ${ring(68, 112, 6)}`, w: 2.5 },
      { d: 'M40 132 l6 4 l6 -4 l6 4 l6 -4 l6 4', w: 2 },
      { d: 'M154 96 C154 92 156 90 160 90 H210 C214 90 216 92 216 96 V142 C216 146 214 148 210 148 H160 C156 148 154 146 154 142 Z' },
      { d: 'M185 90 V76', w: 2.5 },
      { d: ring(185, 71, 5), c: 'sun', w: 2.5 },
      { d: 'M166 112 h12 M192 112 h12', w: 2.5 },
      { d: 'M171 132 h28', w: 2 },
      { d: 'M70 54 C70 28 120 20 132 38 C142 54 120 68 96 64 L82 78 L86 61 C76 60 70 58 70 54z', c: 'sky' },
      { d: 'M88 44 h8 M102 44 h8 M116 44 h4', w: 2.5 },
      { d: 'M140 28 C140 8 190 4 200 20 C208 34 190 44 172 42 L162 54 L164 40 C150 38 140 34 140 28z', c: 'sky' },
      { d: 'M156 24 h6 M168 24 h10 M184 24 h4', w: 2.5 },
    ],
  },

  /** A bowl of slop: it overflows, drips, and is not happy about it. */
  slop: {
    box: '0 0 220 180',
    strokes: [
      { d: 'M30 96 C36 150 70 166 110 166 C150 166 184 150 190 96 Z' },
      { d: 'M70 166 L64 176 H156 L150 166', w: 2.5 },
      { d: 'M34 96 C40 70 70 80 80 64 C92 46 112 66 126 58 C146 48 150 78 172 74 C186 72 190 86 186 96', c: 'leaf' },
      { d: 'M52 100 C52 114 46 120 48 128 M150 100 C152 112 160 116 158 126 M106 100 C106 110 110 112 108 120', c: 'leaf', w: 2.5 },
      { d: `${ring(96, 80, 3)} ${ring(124, 78, 3)}`, w: 2 },
      { d: 'M100 94 Q110 86 120 94', w: 2 },
      { d: 'M80 40 q-8 -10 0 -18 q8 -8 0 -16 M110 34 q-8 -10 0 -18 q8 -8 0 -16 M140 40 q-8 -10 0 -18 q8 -8 0 -16', w: 1.8 },
      { d: 'M184 36 l3 -3 l3 3 l3 -3 M194 54 q6 -2 8 4 M178 58 l4 4', w: 1.6 },
    ],
  },

  /** A little studio taking off on a rocket: supercharged. */
  lift: {
    box: '0 0 220 220',
    strokes: [
      { d: 'M80 120 V78 L110 52 L140 78 V120 Z' },
      { d: 'M124 66 V50 H132 V73', w: 2.5 },
      { d: 'M100 120 V98 H120 V120 M88 86 h10 v10 h-10z', w: 2.5 },
      { d: 'M72 120 H148 L140 138 H80 Z', c: 'brick' },
      { d: 'M84 138 L76 156 M136 138 L144 156', w: 2.5 },
      { d: 'M92 140 C88 166 100 178 110 196 C120 178 132 166 128 140', c: 'sun' },
      { d: 'M102 142 C100 158 106 166 110 176 C114 166 120 158 118 142', c: 'brick', w: 2.5 },
      { d: 'M128 44 q-6 -8 0 -14 q6 -6 0 -12', w: 1.8 },
      { d: 'M36 60 l6 -16 l6 16 l-16 -6 l20 0z M170 46 l4 -10 l4 10 l-10 -4 l12 0z', c: 'sun', w: 2 },
      { d: 'M40 150 q10 -8 20 0 M160 170 q10 -8 20 0', w: 1.8 },
    ],
  },

  /** A shopping bag with a happy heart on it. */
  heart: {
    box: '0 0 220 200',
    strokes: [
      { d: 'M50 70 L44 180 H176 L170 70 Z' },
      { d: 'M80 70 C80 30 140 30 140 70', w: 2.5 },
      { d: 'M110 160 C70 132 66 108 82 98 C96 90 106 100 110 108 C114 100 124 90 138 98 C154 108 150 132 110 160 Z', c: 'brick' },
      { d: `${ring(100, 118, 2.5)} ${ring(120, 118, 2.5)}`, w: 2 },
      { d: 'M100 130 Q110 138 120 130', w: 2 },
      { d: 'M28 44 l4 -10 l4 10 l-10 -4 l12 0z M186 40 l5 -12 l5 12 l-12 -4 l14 0z', c: 'sun', w: 2 },
      { d: 'M192 132 q6 -6 12 0 M18 120 q6 -6 12 0', w: 1.8 },
    ],
  },

  /** A loopy arrow, pointing on. */
  arrow: {
    box: '0 0 170 70',
    strokes: [
      { d: 'M6 40 C30 14 58 14 62 34 C66 54 40 58 44 40 C50 18 100 46 150 34', w: 3.4 },
      { d: 'M134 20 L152 33 L134 48', w: 3.4 },
    ],
  },

  /** A crayon swoosh to underline a word. */
  swoosh: {
    box: '0 0 240 20',
    strokes: [{ d: 'M4 12 C50 4 100 6 140 10 S210 14 236 6', c: 'sun', w: 6 }],
  },

  /** Where we work: a low Bengaluru building, a rain tree and an auto-rickshaw. */
  bengaluru: {
    box: '0 0 520 230',
    strokes: [
      { d: 'M10 206 C120 200 260 210 400 203 S500 206 510 205', w: 2.5 },
      { d: 'M70 206 V158 M70 176 L54 160 M70 168 L88 154', w: 2.5 },
      { d: 'M20 146 C12 118 40 110 50 112 C56 90 86 90 94 100 C112 88 136 104 128 122 C146 130 132 152 112 150 C96 160 50 160 20 146 Z', c: 'leaf' },
      { d: 'M150 206 V112 H334 V206' },
      { d: 'M140 112 H344', w: 4 },
      { d: 'M222 112 Q242 80 262 112' },
      { d: 'M242 88 V66', w: 2.5 },
      { d: 'M242 66 l16 5 l-16 5', c: 'brick', w: 2.5 },
      { d: 'M168 206 V166 Q181 150 194 166 V206 M229 206 V166 Q242 150 255 166 V206 M290 206 V166 Q303 150 316 166 V206', w: 2.5 },
      { d: 'M170 128 h20 v18 h-20z M232 128 h20 v18 h-20z M294 128 h20 v18 h-20z', w: 2 },
      { d: 'M384 186 V160 Q388 128 424 128 H456 Q470 128 472 150 V186 Z', c: 'sun' },
      { d: 'M384 172 H472 M424 128 V186', c: 'leaf', w: 2.5 },
      { d: `${ring(402, 194, 10)} ${ring(458, 194, 10)}`, w: 2.5 },
      { d: 'M472 154 L486 164', w: 2.5 },
      ...sun(470, 48, 15),
      birds(330, 50),
    ],
  },

  /** A loose crayon loop drawn round a heading, its ends crossing. */
  loop: {
    box: '0 0 300 90',
    strokes: [
      { d: 'M150 6 C240 2 296 22 292 46 C288 72 220 86 146 84 C70 82 6 70 8 44 C10 20 70 8 150 6 C190 5 236 10 262 20', c: 'sun', w: 3.4 },
    ],
  },

  /** A short curly arrow, for a note beside a picture. */
  curl: {
    box: '0 0 90 60',
    strokes: [
      { d: 'M6 10 C30 4 50 14 46 28 C42 40 26 34 34 24 C44 14 66 30 80 48', w: 2.2 },
      { d: 'M70 46 L81 49 L79 37', w: 2.2 },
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
