/** Where the camera stands through the page. x along the line, y away from you, z up, as in the Blender scene. */
export type Key = {
  at: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  /** For a phone held upright. */
  tall?: { pos?: [number, number, number]; look?: [number, number, number]; fov?: number };
  day: number;
  /** Colour of the daylight. */
  tint: [number, number, number];
  sun: number;
  exposure: number;
  aperture: number;
  focus: number;
  /** Slides the picture sideways like a shift lens, so the subject stands clear of the words. */
  shift?: number;
};
const noon: [number, number, number] = [0.98, 1, 1.04], gold: [number, number, number] = [1.08, 0.95, 0.83], dusk: [number, number, number] = [0.98, 0.7, 0.62];

/** `at` counts sections: 2.5 is halfway through the third. */
export const PATH: Key[] = [
  { at: 0.0, pos: [-7.4, -1.7, 1.75], look: [4, -0.35, 3.5], fov: 50, tall: { pos: [-7.7, -0.6, 1.8], look: [4, -0.1, 3.5], fov: 74 }, day: 1, tint: gold, sun: 1.05, exposure: 0.62, aperture: 0.096, focus: 12 },
  { at: 0.7, pos: [0.4, -4.0, 1.75], look: [11, -0.2, 1.75], fov: 46, tall: { fov: 66 }, day: 1, tint: gold, sun: 1.05, exposure: 0.62, aperture: 0.09, focus: 10 },
  { at: 1.05, pos: [6.0, -4.7, 1.9], look: [11.3, 0.7, 1.55], fov: 42, tall: { pos: [6.2, -5.4, 2], look: [10.6, 0.6, 2.1], fov: 62 }, day: 1, tint: gold, sun: 1.05, exposure: 0.62, aperture: 0.18, focus: 6.5, shift: 0.24 },
  { at: 1.75, pos: [9.2, -4.4, 1.8], look: [12.2, 0.6, 1.65], fov: 42, tall: { pos: [9, -5.6, 2], look: [11.2, 0.6, 2.2], fov: 60 }, day: 1, tint: noon, sun: 1, exposure: 0.62, aperture: 0.18, focus: 5.4, shift: 0.24 },
  { at: 2.05, pos: [19.2, -5.9, 2.05], look: [22.9, 0, 2.3], fov: 44, tall: { pos: [20.6, -7.2, 2.1], look: [22.2, 0, 2.9], fov: 62 }, day: 0.95, tint: noon, sun: 1, exposure: 0.64, aperture: 0.126, focus: 6, shift: 0.2 },
  { at: 2.45, pos: [21.2, -4.6, 2.1], look: [22.0, 0, 2.05], fov: 42, tall: { pos: [22, -6.2, 2.1], look: [21.8, 0, 2.7], fov: 60 }, day: 0.9, tint: noon, sun: 0.95, exposure: 0.66, aperture: 0.144, focus: 4.6, shift: 0.26 },
  { at: 2.85, pos: [33.4, -4.9, 1.7], look: [28.6, 0.2, 1.95], fov: 44, tall: { pos: [32, -6.0, 1.9], look: [28.8, 0, 2.5], fov: 62 }, day: 0.85, tint: noon, sun: 0.95, exposure: 0.66, aperture: 0.18, focus: 6.2, shift: 0.26 },
  { at: 3.08, pos: [40.6, -6.6, 2.0], look: [45.0, 0.6, 2.2], fov: 44, tall: { pos: [40.4, -5.8, 1.8], look: [45.4, 0.9, 3.1], fov: 66 }, day: 0.7, tint: gold, sun: 0.9, exposure: 0.7, aperture: 0.135, focus: 6.6, shift: 0.2 },
  { at: 3.4, pos: [46.6, -6.3, 2.5], look: [46.9, 1.6, 2.75], fov: 46, tall: { pos: [47.7, -6.2, 2.0], look: [47.4, 1.0, 3.0], fov: 66 }, day: 0.6, tint: gold, sun: 0.85, exposure: 0.74, aperture: 0.064, focus: 5.6, shift: 0.2 },
  { at: 4.05, pos: [50.0, -6.1, 2.6], look: [54.4, -0.4, 1.5], fov: 44, tall: { pos: [51.2, -6.4, 2.9], look: [54.2, -0.6, 1.9], fov: 64 }, day: 0.4, tint: dusk, sun: 0.7, exposure: 0.82, aperture: 0.126, focus: 6.6, shift: 0.22 },
  { at: 4.5, pos: [58.4, -5.9, 2.0], look: [61.6, 0, 2.0], fov: 46, tall: { pos: [61.5, -6.3, 2.1], look: [61.9, 0, 2.6], fov: 70 }, day: 0.25, tint: dusk, sun: 0.5, exposure: 0.88, aperture: 0.108, focus: 6.4, shift: 0.22 },
  { at: 4.85, pos: [70.6, -4.6, 1.75], look: [66.0, 0.1, 1.9], fov: 44, tall: { pos: [70, -6, 1.9], look: [66.4, 0, 2.5], fov: 62 }, day: 0.12, tint: dusk, sun: 0.3, exposure: 0.92, aperture: 0.18, focus: 6, shift: 0.2 },
  { at: 5.15, pos: [66.6, -3.9, 2.0], look: [84, 0.7, 3.9], fov: 46, tall: { pos: [68, -2.6, 2], look: [84, 0.6, 4.4], fov: 70 }, day: 0, tint: dusk, sun: 0, exposure: 0.95, aperture: 0.063, focus: 16, shift: 0.16 },
  { at: 5.8, pos: [71.8, -2.6, 2.3], look: [84, 0.9, 4.2], fov: 50, tall: { pos: [72.6, -1, 2.2], look: [84, 0.6, 4.6], fov: 72 }, day: 0, tint: dusk, sun: 0, exposure: 0.95, aperture: 0.063, focus: 12, shift: 0.16 },
  { at: 6.1, pos: [73.45, -4.0, 2.02], look: [77, -2.75, 1.1], fov: 54, tall: { pos: [71.6, -4.5, 1.8], look: [76.4, -3.15, 0.0], fov: 62 }, day: 0, tint: dusk, sun: 0, exposure: 0.95, aperture: 0.072, focus: 2.1, shift: 0.3 },
  { at: 6.7, pos: [73.45, -4.0, 2.02], look: [77, -2.75, 1.1], fov: 54, tall: { pos: [71.6, -4.5, 1.8], look: [76.4, -3.15, 0.0], fov: 62 }, day: 0, tint: dusk, sun: 0, exposure: 0.95, aperture: 0.072, focus: 2.1, shift: 0.3 },
  { at: 7.02, pos: [71.5, -2.5, 2.35], look: [77, -1.35, 2.75], fov: 46, tall: { pos: [70.6, -1.2, 2.3], look: [77.4, -0.5, 3.4], fov: 60 }, day: 0, tint: dusk, sun: 0, exposure: 0.95, aperture: 0.07, focus: 5.6, shift: 0.36 },
  { at: 8.0, pos: [71.8, -2.3, 2.45], look: [77, -1.3, 2.8], fov: 46, tall: { pos: [70.9, -1.1, 2.4], look: [77.4, -0.5, 3.4], fov: 60 }, day: 0, tint: dusk, sun: 0, exposure: 0.95, aperture: 0.07, focus: 5.3, shift: 0.36 },
];

const mono = (a: number, b: number, c: number, d: number, h0: number, h1: number, h2: number, t: number) => {
  // cubic Hermite with tangents that never overshoot a held position
  const tan = (d0: number, d1: number, w0: number, w1: number) => (d0 * d1 <= 0 ? 0 : (3 * (w0 + w1)) / ((2 * w1 + w0) / d0 + (w1 + 2 * w0) / d1));
  const s0 = h0 > 0 ? (b - a) / h0 : 0, s1 = (c - b) / h1, s2 = h2 > 0 ? (d - c) / h2 : 0;
  const m0 = tan(s0, s1, h0, h1), m1 = tan(s1, s2, h1, h2);
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * h1 * m0 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * h1 * m1;
};

const KEYS = PATH.map((k) => {
  const flat = (pos: number[], look: number[], fov: number) => [...pos, ...look, fov, k.day, ...k.tint, k.sun, k.exposure, k.aperture, k.focus, k.shift ?? 0];
  return { at: k.at, wide: flat(k.pos, k.look, k.fov), tall: flat(k.tall?.pos ?? k.pos, k.tall?.look ?? k.look, k.tall?.fov ?? k.fov) };
});

/** Everything about the shot at `s`, blended between the wide and upright framings by `tall` 0..1. */
export function shotAt(s: number, tall: number, out: number[]) {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].at <= s) i++;
  const b = KEYS[i], c = KEYS[i + 1], a = KEYS[i - 1] ?? b, d = KEYS[i + 2] ?? c;
  const h1 = c.at - b.at, t = Math.min(1, Math.max(0, (s - b.at) / h1));
  for (let k = 0; k < b.wide.length; k++) {
    const w = mono(a.wide[k], b.wide[k], c.wide[k], d.wide[k], b.at - a.at, h1, d.at - c.at, t);
    const v = tall ? mono(a.tall[k], b.tall[k], c.tall[k], d.tall[k], b.at - a.at, h1, d.at - c.at, t) : w;
    out[k] = w + (v - w) * tall;
  }
  return out;
}
