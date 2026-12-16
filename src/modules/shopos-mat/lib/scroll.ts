/** Scroll maths for the mat home, kept pure so they can be tested. */

export const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/** Which of some centres (px from the top of the screen) is nearest `mid`, if within `band`; else -1. */
export function litIndex(centres: number[], mid: number, band: number): number {
  let best = -1;
  let bestD = band;
  centres.forEach((c, i) => {
    const d = Math.abs(c - mid);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

/** How far through a pinned section the page is: 0 as its top meets the screen's, 1 as its bottom meets the screen's. */
const through = (top: number, height: number, vh: number) => clamp01(-top / Math.max(height - vh, 1));

/** Which of `count` studios a pinned section shows, from its top (px from the screen's top) and height. */
export function studioAt(top: number, height: number, vh: number, count: number): number {
  return Math.min(Math.floor(through(top, height, vh) * count), count - 1);
}

/** Where the page scrolls to show studio `i`: the middle of its stretch. `sectionY` is the section's top on the page. */
export function studioTarget(sectionY: number, height: number, vh: number, count: number, i: number): number {
  return sectionY + ((i + 0.5) / count) * (height - vh);
}
