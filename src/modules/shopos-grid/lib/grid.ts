/** The small rules behind the page, kept apart from React so they can be tested. */

/** Dots between two plus marks of the wall behind the white page. */
export const PER = 14;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export interface Findable {
  id: string;
  name: string;
  category: string;
  meta: string;
  line: string;
}

/** The studios panel: a category ('all' for every one) and a search over name, meta and line. */
export function filterStudios<T extends Findable>(
  list: T[],
  category: string,
  query: string,
): T[] {
  const q = query.trim().toLowerCase();
  return list.filter(
    (s) =>
      (category === "all" || s.category === category) &&
      (!q || `${s.name} ${s.meta} ${s.line}`.toLowerCase().includes(q)),
  );
}

/**
 * When a move eased by cubic-bezier(x1, y1, x2, y2) has covered `progress` of its distance, as a
 * share of its time (0 to 1). The loader uses it to bring each logo up as a word's edge passes it.
 */
export function easedTime(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
): number {
  const p = clamp01(progress);
  if (p === 0 || p === 1) return p;
  const at = (a: number, b: number, s: number) =>
    3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (at(y1, y2, mid) < p) lo = mid;
    else hi = mid;
  }
  return at(x1, x2, (lo + hi) / 2);
}
