import { camera } from "./iso";
import type { Piece } from "./pieces";

/**
 * The hero line, in the drawing kit's units: belt A comes down from the top, B carries on to the
 * right under it, C turns down again, and the posts drop on a stack. One set of numbers for wide
 * screens and one for phones; the drawing and the moving posts both read them.
 */
export type Line = {
  /** The picture's own size. Everything scales with the page width. */
  w: number;
  h: number;
  scale: number;
  /** Where the end of belt A is in the picture. */
  end: [number, number];
  a: number;
  press: number;
  b: number;
  c: number;
  /** How many posts are on the line at once. */
  count: number;
};

export const WIDTH = 320;
export const DROP = 90;

export const WIDE: Line = { w: 1440, h: 1880, scale: 1, end: [652, 872], a: 1240, press: 400, b: 640, c: 430, count: 7 };
export const TALL: Line = { w: 390, h: 1010, scale: 0.53, end: [96, 478], a: 1120, press: 440, b: 560, c: 400, count: 7 };

export const lineCamera = (l: Line) => {
  const flat = camera(28, 60, l.scale);
  const [x, y] = flat.at(WIDTH, 0, 0);
  return camera(28, 60, l.scale, [l.end[0] - x / 2, l.end[1] - y / 2]);
};

/** Where C starts, so that it catches what falls off B. */
export const turn = (l: Line) => ({ bx: -30, by: 34, cx: l.b + 4, cy: 24 });

type Spot = { x: number; y: number; z: number; printed: boolean };
const fall = (t: number) => t * t;

/** Where a post is after travelling `s` units. Past the end it stays on top of the stack. */
export function spot(l: Line, s: number): Spot {
  const { by, cx, cy } = turn(l);
  const mid = WIDTH / 2;
  const onB = by + mid;
  const onC = cx + mid;
  const printed = s - l.a > -l.press;
  const step = (from: number, to: number, at: number) => Math.min(1, Math.max(0, (at - from) / (to - from)));
  // Belt A: from the top down to the edge, then off it onto B.
  if (s < l.a + onB) {
    const y = s - l.a;
    return { x: mid, y, z: -DROP * fall(step(40, onB, y)), printed };
  }
  s -= l.a + onB;
  if (s < onC - mid) {
    const x = mid + s;
    return { x, y: onB, z: -DROP - DROP * fall(step(l.b - 20, onC, x)), printed };
  }
  s -= onC - mid;
  const last = cy + l.c + 150;
  const y = Math.min(last, onB + s);
  return { x: onC, y, z: -2 * DROP - 64 * fall(step(cy + l.c - 10, last, y)), printed };
}

export function runLength(l: Line) {
  const { by, cx, cy } = turn(l);
  return l.a + by + WIDTH / 2 + cx + (cy + l.c + 150 - (by + WIDTH / 2));
}

/** A post's size on the belt, for each shape. */
export const ON_BELT: Record<Piece["ratio"], [number, number]> = { "9:16": [196, 348], "4:5": [248, 310], "1:1": [256, 256], "16:9": [272, 153] };
