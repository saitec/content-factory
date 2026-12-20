"use client";

import { useRef } from "react";
import { Clip } from "./clip";
import { clamp, lerp, ramp, useFrame } from "./frame";
import { boxPaths, camera, INK } from "./iso";
import { byId } from "./pieces";
import s from "./factory.module.css";

/** Five piles of posts, far to near. The best one grows out of the top of the frame. */
const PILES = [
  { id: "zubbo-carousel", n: 9, win: true },
  { id: "ovvie-carousel", n: 5, win: true },
  { id: "hushel-post", n: 3, win: false },
  { id: "norrow-detail", n: 2, win: false },
];
const W = 760;
const H = 800;
const SIDE = 186;
const GAP = 34;
const SLAB = 50;
const c = camera(45, 36, 1, [470, 246]);
const FILL = { lime: ["#e7ff07", "#dbf200", "#c4d800"], paper: ["#ffffff", "#f6f7f1", "#e9ebe1"] };
/** Posts that were stopped, and how far each one drops out of the frame. */
const STOPPED = [
  { id: "blipo-thumb", x: 130, y: 560, turn: -14, fall: 190 },
  { id: "norrow-ugc", x: 300, y: 640, turn: 11, fall: 250 },
];

export function Stacks() {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const slabs = useRef<(SVGGElement | null)[][]>(PILES.map(() => []));
  const tops = useRef<(HTMLDivElement | null)[]>([]);
  const out = useRef<(HTMLDivElement | null)[]>([]);

  useFrame(ref, ({ top, width, still }) => {
    const t = still ? 1 : 1 - clamp((top + 0.12) / 0.85);
    if (inner.current) inner.current.style.transform = `scale(${width / W})`;
    PILES.forEach((p, i) => {
      // Slabs drop on one after another; the post always lies on the newest.
      const grown = lerp(1, p.n, p.win ? ramp(t, 0, 1) : ramp(t, 0, 0.35));
      slabs.current[i].forEach((g, n) => {
        if (!g) return;
        const on = clamp(grown - n);
        g.style.opacity = String(clamp(on * 3));
        g.style.transform = `translate3d(0,${-(1 - on) * 60}px,0)`;
      });
      const el = tops.current[i];
      const [x, y] = c.at(0, i * (SIDE + GAP), grown * SLAB);
      if (el) el.style.transform = `translate3d(${x}px,${y}px,0) matrix(${c.basis("top")},0,0) translate(13px,13px)`;
    });
    STOPPED.forEach((p, i) => {
      const el = out.current[i];
      if (el) el.style.transform = `translate3d(${p.x}px,${p.y + p.fall * ramp(t, 0.3, 1)}px,0) rotate(${p.turn * (0.3 + 0.7 * t)}deg)`;
    });
  });

  return (
    <div ref={ref} className={s.stacks} style={{ aspectRatio: `${W} / ${H}` }} aria-hidden="true">
      <div className={s.stacksFrame} />
      <div ref={inner} className={s.stacksInner} style={{ width: W, height: H }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <g stroke={INK} strokeWidth={2} strokeLinejoin="round">
            {PILES.map((p, i) =>
              Array.from({ length: p.n }, (_, n) => (
                <g key={`${i}-${n}`} ref={(el) => void (slabs.current[i][n] = el)}>
                  {boxPaths(c, 0, i * (SIDE + GAP), n * SLAB, SIDE, SIDE, SLAB).map((d, f) => (
                    <path key={f} d={d} fill={FILL[p.win ? "lime" : "paper"][f]} />
                  ))}
                </g>
              )),
            )}
          </g>
        </svg>
        {PILES.map((p, i) => (
          <div key={p.id} ref={(el) => void (tops.current[i] = el)} className={s.stackTop} style={{ width: SIDE - 26, height: SIDE - 26 }}>
            <Clip piece={byId[p.id]} sizes="160px" decorative />
          </div>
        ))}
        {STOPPED.map((p, i) => (
          <div key={p.id} ref={(el) => void (out.current[i] = el)} className={s.stopped} style={p.id === "blipo-thumb" ? { width: 190, height: 107 } : { width: 96, height: 170 }}>
            <Clip piece={byId[p.id]} sizes="190px" decorative />
          </div>
        ))}
      </div>
    </div>
  );
}
