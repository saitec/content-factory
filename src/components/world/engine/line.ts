import posts from "./posts.json";

/** The line's arithmetic. Everything on the belt is worked out from one number, the belt's travel, so it can never drift apart. */
export const STEP = 31.5 / 13; // metres between places; puts one place under the press and one at the pusher
export const PRESS = 22, READER = 44, SORTER = 53.5, COPIER = 62.5, LEAVE = 76.6;
export const BELT_TOP = 0.965;
export const BRANDS = ["hushel", "blipo", "zubbo", "ovvie"] as const;
export const NAMES = { hushel: "Hushel", blipo: "Blipo", zubbo: "Zubbo", ovvie: "Ovvie" } as const;
export const PRODUCT = { hushel: "lamp", blipo: "speaker", zubbo: "sauce", ovvie: "serum" } as const;

type Rect = number[];
const stills = posts.stills as Record<string, { r: string; uv: Rect }>;
const films = posts.films as Record<string, Rect>;
/** Four pieces from every product; the first and third are the ones people stop for. */
const SETS: Record<(typeof BRANDS)[number], [string, string][]> = {
  hushel: [["hushel-cat", "Reel"], ["hushel-post", "Post"], ["hushel-ad", "Ad"], ["hushel-ugc", "UGC"]],
  blipo: [["blipo-story", "Ad"], ["blipo-loud", "Thumbnail"], ["blipo-ugc", "UGC"], ["blipo-powder", "Product film"]],
  zubbo: [["zubbo-pour", "Reel"], ["zubbo-carousel", "Carousel"], ["zubbo-fries", "Post"], ["zubbo-thumb", "Thumbnail"]],
  ovvie: [["ovvie-drop", "Reel"], ["ovvie-carousel", "Carousel"], ["ovvie-ugc", "UGC"], ["ovvie-ad", "Ad"]],
};
const SIZE: Record<string, [number, number]> = { "9:16": [1, 1.78], "4:5": [1.22, 1.525], "1:1": [1.3, 1.3], "16:9": [1.56, 0.8775] };

export type Post = { id: string; brand: (typeof BRANDS)[number]; format: string; w: number; h: number; still: Rect; film: Rect | null; good: boolean; bars: number[] };

const mod = (a: number, b: number) => ((a % b) + b) % b;
const rnd = (n: number) => mod(Math.sin(n * 127.1 + 11.7) * 43758.5453, 1);
export const brandOf = (n: number) => BRANDS[mod(Math.floor(n / 4), 4)];
const cache = new Map<number, Post>();

export function postOf(n: number): Post {
  const key = mod(n, 16);
  const hit = cache.get(key);
  if (hit) return hit;
  const brand = brandOf(key), [id, format] = SETS[brand][key % 4];
  const { r, uv } = stills[id], good = key % 2 === 0;
  const bars = Array.from({ length: 6 }, (_, i) => (good ? 0.56 + 0.4 * rnd(key * 7 + i) : 0.1 + 0.42 * rnd(key * 5 + i)));
  bars[0] = good ? 0.9 : 0.22;
  const p = { id, brand, format, w: SIZE[r][0], h: SIZE[r][1], still: uv, film: films[id] ?? null, good, bars };
  cache.set(key, p);
  return p;
}

/** The belt steps: it moves for three fifths of a beat, then holds while the machines work. */
export function travel(beats: number) {
  const n = Math.floor(beats), c = beats - n, t = Math.min(1, c / 0.6);
  return n + t * t * t * (t * (t * 6 - 15) + 10);
}
/** 0..1 through the hold, or -1 while the belt runs. */
export const hold = (beats: number) => {
  const c = beats - Math.floor(beats);
  return c < 0.6 ? -1 : (c - 0.6) / 0.4;
};
/** Where thing n is along x when the belt has gone `d` places. */
export const placeOf = (n: number, d: number) => PRESS + (d - n) * STEP;
