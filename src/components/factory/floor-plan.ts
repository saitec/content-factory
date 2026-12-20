import { camera } from "./iso";

/** The floor is one long line seen from a fixed height. The camera only slides along it. */
export const WORLD = { w: 5800, h: 3700 };
export const cam = camera(45, 36, 1, [1250, 620]);

/** The belt all four stations share. */
export const BELT = { y: 0, width: 200, z: 128, from: -900, to: 6300 };

/** Where the camera looks at each stop, on the floor. */
export const STOPS: [x: number, y: number, z: number][] = [
  [560, 40, 150],
  [2160, 40, 150],
  [3680, -90, 250],
  [5160, 60, 150],
];

/** A phone sees a narrower strip, so each stop is centred on the one thing that matters there. */
export const STOPS_TALL: typeof STOPS = [
  [480, -40, 210],
  [1900, -40, 230],
  [3420, -190, 330],
  [4960, -40, 200],
];

export const SCANNER = { x: 1560, w: 250 };
export const PUSHER = { x: 3420 };
export const COPIER = { x: 4520, w: 330 };
export const BIN = { x: 3300, y: 330, w: 330, d: 250, h: 170 };

/** The nine bars behind the scanner: reach per post. The tall ones are the winners. */
export const BARS = [0.5, 0.2, 0.34, 0.16, 1, 0.24, 0.28, 0.74, 0.18].map((v, i) => ({
  x: 1900 + (i % 5) * 168 + (i > 4 ? 84 : 0),
  y: i > 4 ? -330 : -600,
  h: Math.round(90 + v * 430),
  tone: v > 0.45 ? ("lime" as const) : ("paper" as const),
}));
export const BAR = 120;

/** How each thing we read scored, 0 to 1. Bars only: no numbers are claimed. */
export const SCORES: [string, number][] = [
  ["Hook", 0.92],
  ["Format", 0.7],
  ["Length", 0.46],
  ["Sound", 0.82],
  ["Posting time", 0.58],
  ["Trend", 0.34],
];
export const BOARD = { x: 2980, y: -330, z: 640, w: 860, h: 470 };

/** The shelf of channels at the first stop: where its posts stand. */
export const SHELF = { x: 60, y: -420, d: 130, w: 940, rows: [90, 400], h: 720 };
