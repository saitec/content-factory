import { snapAmong } from './timeline.ts';

/** Past the first paragraph's rest and the last's, how far the story still settles. */
const BEFORE = 0.5;
const AFTER = 0.35;

/**
 * Where the story should come to rest once the scroll stops at `raw` (screens
 * into the story, as Story.tsx counts them), having last rested at `from`:
 * one paragraph a screen from `first`, each settled on like the cards. Before
 * the words come up and past the last paragraph the scroll is left alone
 * (null), so the white can rest empty and the contact scrolls freely.
 */
export function storyRest(raw: number, from: number, first: number, count: number): number | null {
  const last = first + count - 1;
  if (raw < first - BEFORE || raw > last + AFTER) return null;
  const stops = Array.from({ length: count }, (_, i) => first + i);
  return snapAmong(stops, raw, from);
}

/** A word of a paragraph, numbered in reading order; the spaces between are unnumbered. */
export interface Word {
  text: string;
  index: number | null;
}

/**
 * A paragraph's words, before its key words, the key words and after them,
 * numbered through the whole paragraph so they light up one after another.
 * The words split on spaces only, so a comma straight after the key words
 * lights with the word it follows.
 */
export function wordsOf(part: { before: string; key: string; after: string }) {
  let n = 0;
  // Whether the last piece was a space (or nothing yet): a piece straight after
  // a word with no space between (the comma after the key words) is that word's.
  let spaced = true;
  const split = (text: string): Word[] =>
    text
      .split(/(\s+)/)
      .filter((t) => t !== '')
      .map((t) => {
        if (/^\s+$/.test(t)) {
          spaced = true;
          return { text: t, index: null };
        }
        const index = spaced ? n++ : Math.max(0, n - 1);
        spaced = false;
        return { text: t, index };
      });
  const before = split(part.before);
  const key = split(part.key);
  const after = split(part.after);
  return { before, key, after, count: n };
}
