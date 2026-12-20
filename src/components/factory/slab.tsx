import type { CSSProperties } from "react";
import { Clip } from "./clip";
import type { Piece } from "./pieces";
import s from "./factory.module.css";

/** How thick a post is, and how far up that moves its back edge on screen, in the floor's camera. */
const THICK = 16;
export const BACK = 1.028;

/** One post standing up: the picture on its face, and a thin edge that gives it a body. */
export function Slab({ piece, size: [w, h], sizes, innerRef, style }: { piece: Pick<Piece, "src" | "video" | "alt">; size: [number, number]; sizes: string; innerRef?: (el: HTMLDivElement | null) => void; style?: CSSProperties }) {
  const up = BACK * THICK;
  return (
    <div ref={innerRef} className={s.slab} style={{ width: w, height: h, ...style }}>
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={`M0 0L${THICK} ${-up}L${w + THICK} ${-up}L${w + THICK} ${h - up}L${w} ${h}L0 ${h}Z`} fill="#fff" />
        <path d={`M${w} 0L${w + THICK} ${-up}`} />
      </svg>
      <div className={s.slabFace}>
        <Clip piece={piece} sizes={sizes} decorative />
      </div>
    </div>
  );
}
