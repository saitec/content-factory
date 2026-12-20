import { camera } from "./iso";
import { RATIO, type Piece } from "./pieces";

/**
 * The hero line, in the floor's own units and seen from the floor's own angle: belt A comes down
 * from the back through the machine, B carries on to the right, C turns down again, and the van
 * takes what comes off it. One set of numbers for wide screens and one for phones; the drawing
 * and the moving posts both read them.
 */
export type Line = {
  /** The picture's own size. Everything scales with the page width. */
  w: number;
  h: number;
  scale: number;
  /** Where the middle of the machine's slot is in the picture, at belt height. */
  mouth: [number, number];
  /** How far belt A runs behind the machine's face, and in front of it. */
  back: number;
  a: number;
  b: number;
  c: number;
  /** How long the van's box is. */
  tail: number;
  /** How many posts are on the line at once. */
  count: number;
};

/** The belt is as wide as on the floor, and no post is wider than what is between its rails. */
export const WIDTH = 220;
const TALLEST = 236;
const WIDEST = 188;
/** The belts are this high, each a step below the one before. */
export const HIGH = [240, 160, 84] as const;
/** The machine stands astride belt A, its face at y = 0. */
export const MACHINE = { side: 64, deep: 320, h: HIGH[0] + 340, slot: 270 };

export const WIDE: Line = { w: 1440, h: 1960, scale: 1.2, mouth: [724, 806], back: 1250, a: 150, b: 680, c: 470, tail: 300, count: 7 };
export const TALL: Line = { w: 390, h: 840, scale: 0.6, mouth: [196, 392], back: 900, a: 100, b: 390, c: 350, tail: 190, count: 6 };

export const lineCamera = (l: Line) => {
  const [x, y] = camera(45, 36, l.scale).at(WIDTH / 2, 0, HIGH[0]);
  return camera(45, 36, l.scale, [l.mouth[0] - x, l.mouth[1] - y]);
};

/** Where B and C start. Each is just past the end of the belt before it. */
export const turn = (l: Line) => ({ bx: -20, by: l.a + 14, cx: l.b + 14, cy: l.a + 4 });
/** Where the back of the van is. */
export const vanAt = (l: Line) => turn(l).cy + l.c - 30;

export type Spot = { x: number; y: number; z: number; printed: boolean };
const step = (from: number, to: number, at: number) => Math.min(1, Math.max(0, (at - from) / (to - from)));

/** Where the middle of a post's foot is after travelling `s` units from the far end of belt A. */
export function spot(l: Line, s: number): Spot {
  const { by, cx } = turn(l);
  const mid = WIDTH / 2;
  const onB = by + mid;
  const onC = cx + mid;
  const [za, zb, zc] = HIGH;
  const y = s - l.back;
  const printed = y > -MACHINE.deep / 2;
  // Standing across belt A it is thin, so it drops as soon as it is over the edge.
  if (y < onB) return { x: mid, y, z: za - (za - zb) * step(l.a + 8, l.a + 64, y) ** 2, printed };
  const x = mid + y - onB;
  // Along B it is wide: its back end has to clear the belt before it drops.
  if (x < onC) return { x, y: onB, z: zb - (zb - zc) * step(onC - 46, onC, x) ** 2, printed };
  return { x: onC, y: onB + x - onC, z: zc, printed };
}

/** The whole way, from the far end of belt A to inside the van. */
export function runLength(l: Line) {
  const { by, cx } = turn(l);
  return l.back + by + WIDTH / 2 + cx + (vanAt(l) + 40 - (by + WIDTH / 2));
}

/** A post's size standing on the belt. It always fits between the rails. */
export const standing = (ratio: Piece["ratio"]): [number, number] => {
  const w = Math.min(WIDEST, TALLEST * RATIO[ratio]);
  return [Math.round(w), Math.round(w / RATIO[ratio])];
};
