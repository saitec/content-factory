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
 * The radius of the star that wipes the studios in: closed until
 * WIPE_FROM, then small for a while, so it reads as a star arriving, and
 * gathering speed until, at WIPE_TO, it reaches past every corner of the
 * screen from wherever it starts on it.
 */
export function wipeRadius(p: number, w: number, h: number): number {
  const t = clamp01((p - WIPE_FROM) / (WIPE_TO - WIPE_FROM));
  return t === 0 ? 0 : t ** 2.6 * Math.hypot(w, h) * 1.02;
}

/**
 * How far a paragraph has written itself in, as Little Plains' intro does:
 * nothing while its top is in the lowest fifth of the screen, all of it
 * once its middle has risen to about the middle of the screen.
 */
export function writeProgress(top: number, height: number, vh: number): number {
  const from = vh * 0.8;
  const to = vh * 0.5 - height / 2;
  return clamp01((from - top) / (from - to));
}

/** How far in a wipe star's waist sits, as a share of its tips. */
export const STAR_WAIST = 0.52;

/**
 * The corners of the star that wipes into the studios: `tips` points round
 * (cx, cy), the first straight up, turned by `turn` of a full circle. `r` is
 * the waist, so everything within r of the centre is covered.
 */
export function starPoints(cx: number, cy: number, r: number, tips: number, turn: number): [number, number][] {
  const out: [number, number][] = [];
  const outer = r / STAR_WAIST;
  for (let i = 0; i < tips * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / tips + turn * 2 * Math.PI;
    const len = i % 2 ? r : outer;
    out.push([cx + Math.cos(a) * len, cy + Math.sin(a) * len]);
  }
  return out;
}
