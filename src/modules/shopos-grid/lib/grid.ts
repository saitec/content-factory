/** The small rules behind the page, kept apart from React so they can be tested. */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export interface Findable {
  id: string;
  name: string;
  category: string;
  meta: string;
  line: string;
}

/** The studios panel: a category ('all' for every one) and a search over name, meta and line. */
export function filterStudios<T extends Findable>(
  list: T[],
  category: string,
  query: string,
): T[] {
  const q = query.trim().toLowerCase();
  return list.filter(
    (s) =>
      (category === "all" || s.category === category) &&
      (!q || `${s.name} ${s.meta} ${s.line}`.toLowerCase().includes(q)),
  );
}

/**
 * How far a story painting has turned from blue dither to colour: 0 while its top is
 * at or below the bottom of the screen, 1 once its top reaches the upper 30%.
 */
export function resolveProgress(top: number, viewportHeight: number): number {
  if (viewportHeight <= 0) return 1;
  return clamp01((viewportHeight - top) / (0.7 * viewportHeight));
}

const NUMERALS: [number, string][] = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export function roman(n: number): string {
  let out = "";
  for (const [v, s] of NUMERALS) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}

/** A small seeded random (mulberry32), so a mosaic looks the same on the server and in the browser. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A pastel pixel-tile mosaic, row by row: a palette colour per cell, or null for a gap. */
export function mosaic(
  seed: number,
  cols: number,
  rows: number,
  palette: string[],
  density: number,
): (string | null)[] {
  const next = random(seed);
  return Array.from({ length: cols * rows }, () => {
    const keep = next() < density;
    const colour = palette[Math.floor(next() * palette.length)];
    return keep ? colour : null;
  });
}

/**
 * What the CSS `hue-rotate(deg)` filter makes of a colour, as an upper-case hex. The bloom's
 * colour readout uses it to name the colour the flower has turned to.
 */
export function hueRotate(
  [r, g, b]: readonly [number, number, number],
  deg: number,
): string {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const out = [
    r * (0.213 + c * 0.787 - s * 0.213) +
      g * (0.715 - c * 0.715 - s * 0.715) +
      b * (0.072 - c * 0.072 + s * 0.928),
    r * (0.213 - c * 0.213 + s * 0.143) +
      g * (0.715 + c * 0.285 + s * 0.14) +
      b * (0.072 - c * 0.072 - s * 0.283),
    r * (0.213 - c * 0.213 - s * 0.787) +
      g * (0.715 - c * 0.715 + s * 0.715) +
      b * (0.072 + c * 0.928 + s * 0.072),
  ];
  return `#${out
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase()}`;
}
