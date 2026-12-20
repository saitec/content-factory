"use client";

import { useRef } from "react";
import { Clip } from "./clip";
import { clamp, lerp, ramp, useFrame } from "./frame";
import { boxPaths, camera, INK } from "./iso";
import { byId } from "./pieces";
import s from "./factory.module.css";

/** Four piles of posts, far to near. What works grows out of the top of the frame; the rest stays at one. */
const PILES = [
  { id: "zubbo-carousel", n: 9, win: true },
  { id: "zubbo-toast", n: 5, win: true },
  { id: "hushel-post", n: 1, win: false },
  { id: "norrow-detail", n: 1, win: false },
];
const W = 760;
const H = 800;
const SIDE = 186;
const GAP = 34;
const SLAB = 50;
const PHOTO = SIDE - 26;
const c = camera(45, 36, 1, [470, 246]);
const FILL = { lime: ["#e7ff07", "#dbf200", "#c4d800"], paper: ["#ffffff", "#f6f7f1", "#e9ebe1"] };
/** Posts that were stopped, and how far each one drops out of the frame. */
const STOPPED = [
  { id: "blipo-thumb", x: 120, y: 560, w: 190, h: 107, turn: -14, fall: 118 },
  { id: "norrow-ugc", x: 318, y: 540, w: 96, h: 170, turn: 11, fall: 112 },
];

/** Slab `n` of a pile that is `g` slabs high, counted from the top. The pile rises out of the floor, so the lowest one is part height. */
const slab = (pile: number, n: number, g: number) => {
  const top = Math.max(0, g - n) * SLAB;
  return boxPaths(c, 0, pile * (SIDE + GAP), Math.max(0, top - SLAB), SIDE, SIDE, Math.min(SLAB, top));
};

export function Stacks() {
  const ref = useRef<HTMLDivElement>(null);
  const slabs = useRef<(SVGGElement | null)[][]>(PILES.map(() => []));
  const tops = useRef<(HTMLDivElement | null)[]>([]);
  const out = useRef<(HTMLDivElement | null)[]>([]);

  useFrame(ref, ({ top, width, still }) => {
    const t = still ? 1 : 1 - clamp((top + 0.12) / 0.85);
    const k = width / W;
    PILES.forEach((p, i) => {
      const g = Math.round(lerp(1, p.n, ramp(t, 0, 1)) * 100) / 100;
      slabs.current[i].forEach((el, n) => {
        if (!el || el.dataset.g === String(g)) return;
        el.dataset.g = String(g);
        el.style.display = g > n ? "" : "none";
        slab(i, n, g).forEach((d, f) => el.children[f].setAttribute("d", d));
      });
      // The photo lies on the top slab and goes up with it.
      const el = tops.current[i];
      const [x, y] = c.at(13, i * (SIDE + GAP) + 13, g * SLAB);
      if (el) el.style.transform = `translate3d(${x * k}px,${y * k}px,0) matrix(${c.basis("top")},0,0) scale(${k})`;
    });
    STOPPED.forEach((p, i) => {
      const el = out.current[i];
      if (el) el.style.transform = `translate3d(${p.x * k}px,${(p.y + p.fall * ramp(t, 0.3, 1)) * k}px,0) scale(${k}) translate(${p.w / 2}px,${p.h / 2}px) rotate(${p.turn * (0.3 + 0.7 * t)}deg) translate(${-p.w / 2}px,${-p.h / 2}px)`;
    });
  });

  return (
    <div ref={ref} className={s.stacks} style={{ aspectRatio: `${W} / ${H}` }} aria-hidden="true">
      <div className={s.stacksFrame} />
      <div className={s.stacksInner}>
        <svg viewBox={`0 0 ${W} ${H}`}>
          <g stroke={INK} strokeWidth={2} strokeLinejoin="round">
            {PILES.map((p, i) =>
              Array.from({ length: p.n }, (_, k) => p.n - 1 - k).map((n) => (
                <g key={`${i}-${n}`} ref={(el) => void (slabs.current[i][n] = el)}>
                  {slab(i, n, p.n).map((d, f) => (
                    <path key={f} d={d} fill={FILL[p.win ? "lime" : "paper"][f]} />
                  ))}
                </g>
              )),
            )}
          </g>
        </svg>
        {PILES.map((p, i) => (
          <div key={p.id} ref={(el) => void (tops.current[i] = el)} className={s.stackTop} style={{ width: PHOTO, height: PHOTO }}>
            <Clip piece={byId[p.id]} sizes="160px" decorative />
          </div>
        ))}
        {STOPPED.map((p, i) => (
          <div key={p.id} ref={(el) => void (out.current[i] = el)} className={s.stopped} style={{ width: p.w, height: p.h }}>
            <Clip piece={byId[p.id]} sizes="190px" decorative />
          </div>
        ))}
      </div>
    </div>
  );
}
