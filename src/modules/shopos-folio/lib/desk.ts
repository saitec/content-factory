/** Small pure helpers for the folio: the time in Bengaluru and where the studio stamps lie. */

/** The time in Bengaluru as 24-hour "HH:MM". */
export function bengaluruTime(d: Date): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
}

/** Where a stamp lies on the grid page: left and top in %, and its tilt in degrees. */
export interface Lie {
  x: number;
  y: number;
  r: number;
}

/** A small seeded random, so a shuffle can be replayed. */
function rand(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let v = Math.imul(t ^ (t >>> 15), 1 | t);
    v ^= v + Math.imul(v ^ (v >>> 7), 61 | v);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stamps tossed onto the page: one to each cell of a three-by-two grid, jostled about it and tilted. */
export function scatter(seed: number, n: number): Lie[] {
  const next = rand(seed);
  const cells = Array.from({ length: n }, (_, i) => i).sort(() => next() - 0.5);
  return cells.map((c) => {
    const col = c % 3;
    const row = Math.floor(c / 3) % 2;
    return {
      x: +(3 + col * 30 + next() * 7).toFixed(1),
      y: +(6 + row * 46 + next() * 10).toFixed(1),
      r: +((next() - 0.5) * 26).toFixed(1),
    };
  });
}

/** Stamps put away neatly in rows of three. */
export function organized(n: number): Lie[] {
  return Array.from({ length: n }, (_, i) => ({ x: 6 + (i % 3) * 31, y: 8 + Math.floor(i / 3) * 46, r: 0 }));
}
