/**
 * The story's paper: its dot grid (glass-home.css, --gh-dots), for the art
 * around the text to sit on, and the small sums the story moves by.
 */

/** The paper's dot pitch (glass-home.css, --gh-dots). */
export const PITCH = 28;
/** The dots repeat in a tile this wide, centred on the window (glass-home.css, the --gh-dots backgrounds). */
const TILE = 392;

/** Under this width the page is a phone's: the art goes above and below the text (glass-home.css, max-width: 767px). */
export const isNarrow = (w: number) => w < 768;
/** The room kept clear at the screen's edge. */
export const edgePad = (w: number) => Math.max(24, w * 0.025);

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * The paper dot nearest a point. The dots sit 14 px into each 28 px cell,
 * the pattern centred on the window across and starting at its top.
 */
export function paperDot(w: number, x: number, y: number): [number, number] {
  const ox = (w - TILE) / 2 + PITCH / 2;
  return [ox + Math.round((x - ox) / PITCH) * PITCH, PITCH / 2 + Math.round((y - PITCH / 2) / PITCH) * PITCH];
}
