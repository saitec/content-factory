"use client";

import { useRef } from "react";
import { Clip } from "./clip";
import { useFrame } from "./frame";
import { pieces, RATIO, type Piece } from "./pieces";
import s from "./factory.module.css";

const mid = Math.ceil(pieces.length / 2);
const ROWS = [pieces.slice(0, mid), pieces.slice(mid)];

/** Two long rows of posts that slide past each other as you scroll, running off both edges. */
export function Wall() {
  const ref = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLUListElement | null)[]>([]);
  const spare = useRef<number[]>([0, 0]);
  const size = useRef(0);

  useFrame(ref, ({ top, width, height }) => {
    // How much longer each row is than the screen; only read again when the width changes.
    if (size.current !== width) {
      size.current = width;
      spare.current = rows.current.map((el) => (el ? el.scrollWidth - width : 0));
    }
    const screens = height / window.innerHeight;
    const through = Math.min(1, Math.max(0, (1 - top) / (1 + screens)));
    rows.current.forEach((el, i) => {
      if (!el) return;
      const t = i === 0 ? through : 1 - through;
      el.style.transform = `translate3d(${-spare.current[i] * t}px,0,0)`;
    });
  });

  return (
    <div ref={ref} className={s.wall}>
      {ROWS.map((row, i) => (
        <ul key={i} ref={(el) => void (rows.current[i] = el)} className={s.row} aria-label={i === 0 ? "Content we make" : "More content we make"}>
          {row.map((p) => (
            <Cell key={p.id} piece={p} />
          ))}
        </ul>
      ))}
    </div>
  );
}

function Cell({ piece }: { piece: Piece }) {
  return (
    <li className={s.cell} style={{ aspectRatio: RATIO[piece.ratio] }}>
      <Clip piece={piece} sizes="(max-width: 767px) 60vw, 30vw" />
      <span className={s.format}>{piece.format}</span>
    </li>
  );
}
