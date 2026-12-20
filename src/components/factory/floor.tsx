"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Clip } from "./clip";
import { BAR, BARS, BELT, BIN, BOARD, cam, COPIER, PUSHER, SCORES, SHELF, STOPS, STOPS_TALL, WORLD } from "./floor-plan";
import { clamp, lerp, ramp, useFrame } from "./frame";
import { Headline } from "./headline";
import { boxPaths, INK } from "./iso";
import { byId, RATIO } from "./pieces";
import s from "./factory.module.css";

const STEPS = [
  { name: "Posted", text: "Every piece goes live, on every channel, at the hour people are there." },
  { name: "Measured", text: "We watch what the algorithm pushes, and which posts it leaves behind." },
  { name: "Learned", text: "Hooks, formats, lengths, sounds and posting times are scored against each other." },
  { name: "Made again", text: "The winner goes back to the start, and comes out as ten new posts." },
];

/** Posts stand upright on the belt, this tall. */
const TALL = 236;
const sized = (id: string, h = TALL): [number, number] => [Math.round(Math.min(300, h * RATIO[byId[id].ratio])), Math.round(Math.min(300, h * RATIO[byId[id].ratio]) / RATIO[byId[id].ratio])];

/** Along the first stretch, in order. Only the one marked goes on; the rest leave at the pusher. */
const FIRST = ["hushel-post", "zubbo-pour", "norrow-ad", "ovvie-drop", "blipo-story", "zubbo-ad", "ovvie-carousel", "norrow-ugc", "hushel-cat", "ovvie-ad", "blipo-thumb", "zubbo-carousel", "hushel-ugc", "norrow-detail", "ovvie-ugc", "blipo-ugc"];
const WINNERS = new Set(["zubbo-pour", "zubbo-ad", "zubbo-carousel"]);
/** What the winner comes back as. */
const AGAIN = ["zubbo-pour", "zubbo-ad", "zubbo-carousel", "zubbo-ugc", "zubbo-thumb", "zubbo-ad", "zubbo-pour", "zubbo-carousel"];
const ON_SHELF = [
  ["ovvie-ugc", "norrow-detail", "hushel-ad", "zubbo-ugc"],
  ["blipo-ugc", "hushel-post", "norrow-walk", "hushel-ugc"],
];

/** Units a second along the belt. */
const SPEED = 70;
const A = { from: BELT.from + 100, to: COPIER.x + 150, gap: 0 };
A.gap = (A.to - A.from) / FIRST.length;
const B = { from: COPIER.x + 130, to: BELT.to - 60, gap: 0 };
B.gap = (B.to - B.from) / AGAIN.length;
const FACE = cam.basis("front");
const DEEP = BELT.y + BELT.width / 2 + 10;

const place = (el: HTMLElement, x: number, y: number, z: number) => {
  const [px, py] = cam.at(x, y, z);
  el.style.transform = `translate3d(${px}px,${py}px,0) matrix(${FACE},0,0)`;
};

/** One post standing up: the picture on its face, and a thin edge that gives it a body. */
function Slab({ id, size, innerRef, style }: { id: string; size: [number, number]; innerRef?: (el: HTMLDivElement | null) => void; style?: CSSProperties }) {
  const [w, h] = size;
  const t = 16;
  return (
    <div ref={innerRef} className={s.slab} style={{ width: w, height: h, ...style }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
        <path d={`M0 0L${t} ${-1.028 * t}L${w + t} ${-1.028 * t}L${w + t} ${h - 1.028 * t}L${w} ${h}L0 ${h}Z`} fill="#fff" />
        <path d={`M${w} 0L${w + t} ${-1.028 * t}`} />
      </svg>
      <div className={s.slabFace}>
        <Clip piece={{ ...byId[id], video: undefined }} sizes="(max-width: 767px) 110px, 200px" decorative />
      </div>
    </div>
  );
}

/** The floor fills the screen while the page scrolls four screens; the camera slides from stop to stop. */
export function Floor({ back, front }: { back: ReactNode; front: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const first = useRef<(HTMLDivElement | null)[]>([]);
  const again = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(SVGGElement | null)[]>([]);
  const scores = useRef<(HTMLElement | null)[]>([]);
  const [step, setStep] = useState(0);

  useFrame(
    ref,
    ({ progress, top, time, width, still }) => {
      const at = progress * STOPS.length - 0.5;
      const i = clamp(Math.floor(at), 0, STOPS.length - 2);
      // Rests a little at each stop, and drifts in between.
      const raw = clamp(at - i);
      const t = lerp(raw, ramp(raw, 0, 1), 0.55);
      const tall = width < 768;
      const stops = tall ? STOPS_TALL : STOPS;
      const look = [0, 1, 2].map((k) => lerp(stops[i][k], stops[i + 1][k], t)) as [number, number, number];
      const k = tall ? 0.56 : clamp(width / 1440, 0.72, 1.35);
      const [x, y] = cam.at(...look);
      const screen = window.innerHeight;
      if (world.current) world.current.style.transform = `translate3d(${width * (tall ? 0.5 : 0.48) - x * k}px,${screen * (tall ? 0.44 : 0.46) - y * k}px,0) scale(${k})`;
      const now = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
      setStep((was) => (was === now ? was : now));

      const moved = time * SPEED + (progress + (1 - top) * 0.02) * 900;
      first.current.forEach((el, n) => {
        if (!el) return;
        const id = FIRST[n];
        const [w, h] = sized(id);
        const bx = A.from + ((n * A.gap + moved) % (A.to - A.from));
        // What did not work is pushed off the belt at the third stop, into the bin.
        const out = WINNERS.has(id) ? 0 : clamp((bx - PUSHER.x + 60) / 190);
        const slide = ramp(out, 0, 0.55) * (BIN.y + BIN.d / 2 - DEEP);
        const drop = ramp(out, 0.45, 1) * (BELT.z + h + 30);
        place(el, (out > 0 ? lerp(bx, PUSHER.x + 40, ramp(out, 0, 0.3)) : bx) - w / 2, DEEP + slide, BELT.z + h - drop);
        el.style.opacity = out >= 1 || bx > COPIER.x + 60 ? "0" : "1";
      });
      again.current.forEach((el, n) => {
        if (!el) return;
        const [w, h] = sized(AGAIN[n]);
        place(el, B.from + ((n * B.gap + moved) % (B.to - B.from)) - w / 2, DEEP, BELT.z + h);
      });

      const two = still ? 1 : ramp(progress, 0.16, 0.42);
      bars.current.forEach((g, n) => {
        if (!g) return;
        const b = BARS[n];
        const h = Math.round(b.h * (0.08 + 0.92 * ramp(two, (n % 5) * 0.07, (n % 5) * 0.07 + 0.6)));
        if (g.dataset.h === String(h)) return;
        g.dataset.h = String(h);
        boxPaths(cam, b.x, b.y, 20, BAR, BAR, h).forEach((d, f) => g.children[f].setAttribute("d", d));
      });
      const three = still ? 1 : ramp(progress, 0.42, 0.6);
      scores.current.forEach((el, n) => {
        if (el) el.style.transform = `scaleX(${SCORES[n][1] * ramp(three, n * 0.08, n * 0.08 + 0.55)})`;
      });
    },
    { pinned: true },
  );

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (span * (i + 0.5)) / STEPS.length });
  };

  return (
    <div ref={ref} className={s.floor}>
      <div className={s.floorPin}>
        <div ref={world} className={s.world} style={{ width: WORLD.w, height: WORLD.h }} aria-hidden="true">
          {back}
          {/* The bars behind the scanner grow as you reach them. */}
          <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} width={WORLD.w} height={WORLD.h} className={s.floorArt}>
            <g stroke={INK} strokeWidth={2} strokeLinejoin="round">
              {BARS.map((b, i) => (
                <g key={i} ref={(el) => void (bars.current[i] = el)}>
                  {boxPaths(cam, b.x, b.y, 20, BAR, BAR, b.h).map((d, f) => (
                    <path key={f} d={d} fill={(b.tone === "lime" ? ["#e7ff07", "#dbf200", "#c4d800"] : ["#ffffff", "#f6f7f1", "#e9ebe1"])[f]} />
                  ))}
                </g>
              ))}
            </g>
          </svg>
          <div className={s.board} style={{ width: BOARD.w, height: BOARD.h, transform: cam.matrix("front", BOARD.x, BOARD.y, BOARD.z) }}>
            {SCORES.map(([name], i) => (
              <div key={name} className={s.score}>
                <b ref={(el) => void (scores.current[i] = el)} />
                <span>{name}</span>
              </div>
            ))}
          </div>
          {ON_SHELF.map((row, r) =>
            row.map((id, i) => {
              const [w, h] = sized(id, 226);
              const x = SHELF.x + 34 + i * 226 + (190 - w) / 2;
              const [px, py] = cam.at(x, SHELF.y + SHELF.d - 34, SHELF.rows[r] + 18 + h);
              return <Slab key={id} id={id} size={[w, h]} style={{ transform: `translate3d(${px}px,${py}px,0) matrix(${FACE},0,0)` }} />;
            }),
          )}
          {FIRST.map((id, i) => (
            <Slab key={id} id={id} size={sized(id)} innerRef={(el) => void (first.current[i] = el)} />
          ))}
          {AGAIN.map((id, i) => (
            <Slab key={i} id={id} size={sized(id)} innerRef={(el) => void (again.current[i] = el)} />
          ))}
          {front}
        </div>

        <div className={s.floorHead}>
          <Headline id="learns-title" parts={[{ tag: "It learns what", tone: "lime" }, { br: true }, { tag: "the algorithm rewards", tone: "white" }]} />
        </div>

        <div className={s.stepCard}>
          <div className={s.stepText}>
            {STEPS.map((x, i) => (
              <div key={x.name} data-on={i === step} aria-hidden={i !== step}>
                <h3>{x.name}</h3>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
          <div className={s.stepDots}>
            {STEPS.map((x, i) => (
              <button key={x.name} type="button" className={s.dot} data-state={i === step ? "on" : i < step ? "done" : "next"} aria-label={`Go to ${x.name}`} aria-current={i === step} onClick={() => jump(i)}>
                <span className={s.dotShape}>{i === step && <span className={s.dotFull} />}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
