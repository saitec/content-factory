import type { CSSProperties } from "react";

import type { Piece as PieceContent, Place, Play } from "./content";
import { Film } from "./film";
import { PlayButton } from "./player";
import css from "./squares.module.css";

/** Puts something with the style `spot` on its squares of the page, wide and narrow. */
export const placed = ({ at, mid = at, phone = [0, 0, 0, 0] }: { at: Place; mid?: Place; phone?: Place }) =>
  Object.fromEntries(["x", "y", "c", "r"].flatMap((name, i) => [[`--w${name}`, at[i]], [`--m${name}`, mid[i]], [`--p${name}`, phone[i]]])) as CSSProperties;

/** A picture or a silent film on whole squares; if there is a film to it, that opens on a click. */
export function Piece({ piece, moving, onPlay }: { piece: PieceContent; moving: boolean; onPlay?: (play: Play) => void }) {
  const { play } = piece;
  const picture = piece.film ? (
    <Film picture={piece} playing={moving} className={css.media} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img className={css.media} style={{ objectPosition: piece.focus }} src={piece.src} alt={piece.alt} loading="lazy" decoding="async" />
  );
  return (
    <div className={`${css.spot} ${css.shown}`} style={placed(piece)} data-wide={piece.phone ? undefined : ""}>
      {play && onPlay ? (
        <PlayButton play={play} className={css.picture} onPlay={onPlay}>
          {picture}
        </PlayButton>
      ) : (
        <div className={css.picture} data-squish="">
          {picture}
        </div>
      )}
    </div>
  );
}
