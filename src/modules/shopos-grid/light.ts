/**
 * The colour of the light, shared by everything that glows: the glass of the mark and the silk of
 * the night. It walks slowly round six soft tones, none of them green, so no two visits look alike.
 */
const TONES = [
  [0.79, 0.72, 0.94],
  [0.96, 0.71, 0.55],
  [0.95, 0.72, 0.78],
  [0.56, 0.61, 0.94],
  [0.91, 0.81, 0.63],
  [0.83, 0.65, 0.91],
];

export function tone(sec: number, shift = 0): [number, number, number] {
  const x = sec / 14 + shift;
  const i = Math.floor(x);
  const f = x - i;
  const k = f * f * (3 - 2 * f);
  const a = TONES[i % 6];
  const b = TONES[(i + 1) % 6];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
