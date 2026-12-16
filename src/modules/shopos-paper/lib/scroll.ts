/** Small pure scroll maths for the paper home, kept apart so it can be tested. */

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Smooth ease in and out of 0..1. */
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/**
 * How far a section with a sticky, screen-tall stage has scrolled through:
 * 0 while its top is still below the top of the screen, 1 once it has
 * scrolled its height less one screen. `top` is its bounding top.
 */
export function progress(top: number, height: number, vh: number): number {
  const run = height - vh;
  if (run <= 0) return top <= 0 ? 1 : 0;
  return clamp01(-top / run);
}

/** Where the studios' ink panel starts and finishes opening, in progress. */
export const WIPE_FROM = 0.1;
export const WIPE_TO = 0.8;

/**
 * The radius of the ink circle that wipes the studios in: closed until
 * WIPE_FROM, then growing until, at WIPE_TO, it reaches past every corner
 * of the screen from wherever it starts on it.
 */
export function wipeRadius(p: number, w: number, h: number): number {
  const t = smooth((p - WIPE_FROM) / (WIPE_TO - WIPE_FROM));
  return t === 0 ? 0 : t * Math.hypot(w, h) * 1.02;
}
