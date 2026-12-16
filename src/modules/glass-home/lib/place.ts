import { edgePad } from './paper.ts';

/** What a piece placed by hand needs to be put down (lib/story.ts, Placed). */
interface Where {
  aspect: number;
  x: number;
  y: number;
  h: number;
  phone: [number, number];
}

/** Kept clear between a piece and the text column. */
const GAP = 16;
/** Less room than this beside the text, and the pieces go above and below it, as on a phone. */
const MIN_ROOM = 240;
/** How big the pieces are drawn above and below the text. */
const STACKED = 0.62;

/**
 * Where a piece goes, from the middle of the screen in px, and the scale it
 * is drawn at. Beside the text it keeps the place it was given, moved out
 * if it would reach the text and shrunk to the room there is; with too
 * little room beside the text (a tablet held upright, a narrow window, a
 * phone) it takes its phone place, above or below the text.
 */
export function placePiece(
  piece: Where,
  vw: number,
  vh: number,
  colHW: number,
  narrow: boolean
): { x: number; y: number; s: number } {
  const room = vw / 2 - colHW - GAP - edgePad(vw);
  if (narrow || room < MIN_ROOM) {
    return { x: (piece.phone[0] * vw) / 2, y: (piece.phone[1] * vh) / 2, s: STACKED };
  }
  const width = piece.h * vh * piece.aspect;
  const s = Math.min(1, room / width);
  const side = Math.sign(piece.x) || 1;
  // Its own place, unless that would reach the text.
  const x = side * Math.max((Math.abs(piece.x) * vw) / 2, colHW + GAP + (width * s) / 2);
  return { x, y: (piece.y * vh) / 2, s };
}
