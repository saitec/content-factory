"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { clamp, lerp, ramp, useFrame } from "./frame";
import { Headline } from "./headline";
import { byId } from "./pieces";
import s from "./factory.module.css";

const STEPS = [
  { title: "Posted", body: "Every piece goes live, on every channel, at the hour people are there." },
  { title: "Measured", body: "We watch what the algorithm pushes, and which posts it leaves behind." },
  { title: "Learned", body: "Hooks, formats, lengths, sounds and posting times are scored against each other." },
  { title: "Made again", body: "The winner goes back to the start, and comes out as ten new posts." },
];

/** The floor is a flat 1800 unit square seen from above at an angle. One stop per corner, in loop order. */
const SIZE = 1800;
const STOPS: [number, number][] = [[460, 1340], [460, 460], [1340, 460], [1340, 1340]];
const TILT = 54;
/**
 * The camera never turns, so "up" is always the same direction across the floor: LIFT along x and
 * -LIFT along y for each unit of height. Everything that stands or jumps uses that instead of real
 * depth, which draws the same picture with flat layers and does not rely on nested 3D in Safari.
 */
const LIFT = Math.tan((TILT * Math.PI) / 180) / Math.SQRT2;
const up = (h: number) => `translate3d(${LIFT * h}px,${-LIFT * h}px,0)`;

/** The loop the posts ride between the stops. */
const LOOP = { lo: 460, hi: 1340 };
const RIDERS = 12;

const GRID = ["ovvie-drop", "zubbo-ad", "hushel-post", "norrow-ad", "zubbo-pour", "blipo-story", "ovvie-ad", "norrow-detail", "hushel-cat"];
const BARS = [0.22, 0.5, 0.16, 0.3, 1, 0.24, 0.66, 0.14, 0.4];
const barHeight = (v: number) => Math.round(v * 420);
const SCORES = [
  { name: "Hook", v: 0.94 },
  { name: "Format", v: 0.78 },
  { name: "Length", v: 0.6 },
  { name: "Sound", v: 0.5 },
  { name: "Time", v: 0.34 },
  { name: "Trend", v: 0.22 },
];
/** Where the ten copies land, in tile steps from the winner. */
const COPIES: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1], [2, 0], [2, 1]];

/** The winner is the sauce reel, so what comes out of it is more of the sauce. */
const COPY_IDS = ["zubbo-ugc", "zubbo-ad", "zubbo-carousel", "zubbo-thumb", "zubbo-lead"];

/** A point on the square loop, 0..1 around from the first stop. */
const along = (u: number): [number, number] => {
  const { lo, hi } = LOOP;
  const t = (((u % 1) + 1) % 1) * 4;
  const f = t % 1;
  if (t < 1) return [lo, lerp(hi, lo, f)];
  if (t < 2) return [lerp(lo, hi, f), lo];
  if (t < 3) return [hi, lerp(lo, hi, f)];
  return [lerp(hi, lo, f), hi];
};

/** The learning loop: one floor, four stops, the camera moving on as you scroll. */
export function Floor() {
  const ref = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const riders = useRef<(HTMLDivElement | null)[]>([]);
  const posts = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(HTMLDivElement | null)[]>([]);
  const scores = useRef<(HTMLSpanElement | null)[]>([]);
  const copies = useRef<(HTMLDivElement | null)[]>([]);
  const [step, setStep] = useState(0);

  useFrame(
    ref,
    ({ top, progress, time, width, still }) => {
      const at = progress * STEPS.length;
      const now = Math.min(STEPS.length - 1, Math.floor(at));
      setStep(now);

      const small = width < 768;
      const zoom = small ? 0.62 : clamp((width / 1440) * 1.14, 0.78, 1.4);
      if (plane.current) {
        // Hold on a stop, then travel to the next over the last third of its stretch.
        const go = still ? 0 : ramp(at - now, 0.66, 1);
        const a = STOPS[now];
        const b = STOPS[Math.min(STOPS.length - 1, now + 1)];
        const x = lerp(a[0], b[0], go);
        const y = lerp(a[1], b[1], go);
        const pull = 1 - 0.16 * Math.sin(go * Math.PI);
        plane.current.style.transform = `scale(${zoom * pull}) rotateX(${TILT}deg) rotateZ(-45deg) translate3d(${-x}px,${-y}px,0)`;
      }

      riders.current.forEach((el, i) => {
        if (!el) return;
        const [x, y] = along(i / RIDERS + time / 60 + progress * 0.35);
        el.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      });

      // Each stop plays as the camera reaches it. The first starts while the floor is still arriving.
      const enter = (i: number) => (still ? 1 : i === 0 ? 1 - ramp(top, -0.02, 0.6) : ramp(at, i - 0.22, i + 0.42));
      const one = enter(0);
      posts.current.forEach((el, i) => {
        if (!el) return;
        const t = ramp(one, i * 0.07, i * 0.07 + 0.42);
        el.style.transform = up((1 - t) * 260);
        el.style.opacity = String(t);
      });
      const two = enter(1);
      bars.current.forEach((el, i) => {
        if (!el) return;
        const g = LIFT * (0.04 + 0.96 * ramp(two, i * 0.05, i * 0.05 + 0.6));
        const h = barHeight(BARS[i]);
        const [front, side, cap] = el.children as unknown as HTMLElement[];
        front.style.transform = `matrix(1,0,${-g},${g},0,0)`;
        side.style.transform = `matrix(${g},${-g},0,1,0,0)`;
        cap.style.transform = `translate3d(${g * h}px,${-g * h}px,0)`;
      });
      const three = enter(2);
      scores.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${SCORES[i].v * ramp(three, i * 0.08, i * 0.08 + 0.55)})`;
      });
      const four = enter(3);
      copies.current.forEach((el, i) => {
        if (!el) return;
        const t = ramp(four, 0.1 + i * 0.05, 0.5 + i * 0.05);
        const [x, y] = COPIES[i];
        el.style.transform = `translate3d(${x * 118 * t}px,${y * 138 * t}px,0) ${up(Math.sin(t * Math.PI) * 120)}`;
        el.style.opacity = String(ramp(t, 0, 0.2));
      });
    },
    { pinned: true },
  );

  return (
    <div ref={ref} className={s.floor}>
      <div className={s.floorPin}>
        <div className={s.floorHead}>
          <Headline id="learns-title" parts={["It", "learns", "what", "the", { tag: "algorithm", tone: "pink" }, "rewards."]} />
        </div>

        <div className={s.scene} aria-hidden="true">
          <div ref={plane} className={s.plane} style={{ width: SIZE, height: SIZE }}>
            <div className={s.track} />
            {Array.from({ length: RIDERS }, (_, i) => (
              <div key={i} ref={(el) => void (riders.current[i] = el)} className={s.rideTile} data-hue={i % 3} />
            ))}

            <div className={s.stop} style={{ left: STOPS[0][0], top: STOPS[0][1] }}>
              {GRID.map((id, i) => (
                <div key={id} ref={(el) => void (posts.current[i] = el)} className={s.tile} style={{ left: (i % 3) * 150, top: Math.floor(i / 3) * 172 }}>
                  <Image src={byId[id].src} alt="" fill sizes="180px" className={s.cover} />
                </div>
              ))}
            </div>

            <div className={s.stop} style={{ left: STOPS[1][0], top: STOPS[1][1] }}>
              {BARS.map((v, i) => (
                <div
                  key={i}
                  ref={(el) => void (bars.current[i] = el)}
                  className={s.bar}
                  data-hue={v > 0.6 ? "yellow" : v > 0.35 ? "coral" : "dim"}
                  // Nearer the viewer is lower on the screen: down a row, or back a column.
                  style={{ left: (i % 3) * 160 + 16, top: Math.floor(i / 3) * 172 + 16, zIndex: Math.floor(i / 3) - (i % 3) + 3, "--h": `${barHeight(v)}px` } as CSSProperties}
                >
                  <i />
                  <i />
                  <i />
                </div>
              ))}
            </div>

            <div className={s.stop} style={{ left: STOPS[2][0], top: STOPS[2][1] }}>
              {SCORES.map((x, i) => (
                <div key={x.name} className={s.score} style={{ top: i * 86 }}>
                  <b>{x.name}</b>
                  <span>
                    <span ref={(el) => void (scores.current[i] = el)} data-win={i === 0} />
                  </span>
                </div>
              ))}
            </div>

            <div className={s.stop} style={{ left: STOPS[3][0], top: STOPS[3][1] }}>
              {COPIES.map((_, i) => (
                <div key={i} ref={(el) => void (copies.current[i] = el)} className={s.copy}>
                  <Image src={byId[COPY_IDS[i % COPY_IDS.length]].src} alt="" fill sizes="140px" className={s.cover} />
                </div>
              ))}
              <div className={s.copy} data-win>
                <Image src={byId["zubbo-pour"].src} alt="" fill sizes="140px" className={s.cover} />
              </div>
            </div>
          </div>
        </div>

        <div className={s.scrim} aria-hidden="true" />

        <div className={s.stepCard}>
          <ol className={s.steps}>
            {STEPS.map((x, i) => (
              <li key={x.title} data-on={i === step}>
                <h3>{x.title}</h3>
                <p>{x.body}</p>
              </li>
            ))}
          </ol>
          <div className={s.stepDots} aria-hidden="true">
            {STEPS.map((x, i) => (
              <i key={x.title} data-on={i <= step} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
