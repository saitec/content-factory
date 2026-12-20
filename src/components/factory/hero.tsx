"use client";

import { useRef } from "react";
import { Clip } from "./clip";
import { clamp, lerp, ramp, useFrame } from "./frame";
import { byId, RATIO } from "./pieces";
import s from "./factory.module.css";

/** What rides the line, in order. Films are spread out so only a few play at once. */
const LINE = [
  "ovvie-drop", "zubbo-ad", "hushel-post", "norrow-walk", "blipo-powder", "ovvie-ad", "zubbo-pour",
  "norrow-detail", "ovvie-ugc", "blipo-thumb", "hushel-cat", "norrow-ad", "ovvie-carousel", "blipo-story",
  "ovvie-fall", "zubbo-ugc", "hushel-ad", "zubbo-carousel", "norrow-ugc", "zubbo-thumb",
];

/**
 * The line the posts ride, as points across the hero (x, y both 0..1) with a size at each. It
 * comes in far away at the top right, passes behind CONTENT, turns at the left edge, comes out in
 * front of FACTORY and swings down to the next headline.
 */
type Stop = [x: number, y: number, size: number];
const WIDE: Stop[] = [
  [1.1, -0.04, 0.34], [0.86, 0.04, 0.4], [0.6, 0.1, 0.48], [0.34, 0.145, 0.56], [0.13, 0.235, 0.68],
  [0.3, 0.335, 0.82], [0.58, 0.375, 0.94], [0.85, 0.455, 1.04], [0.8, 0.59, 1.06], [0.54, 0.665, 1.0],
  [0.27, 0.73, 0.94], [0.2, 0.84, 0.86], [0.4, 0.92, 0.76], [0.62, 0.975, 0.62], [0.82, 1.04, 0.5],
];
const TALL: Stop[] = [
  [1.15, 0.0, 0.44], [0.84, 0.065, 0.5], [0.48, 0.105, 0.58], [0.1, 0.13, 0.66], [-0.24, 0.2, 0.74],
  [-0.2, 0.325, 0.82], [0.3, 0.36, 0.94], [0.72, 0.395, 1.0], [0.86, 0.48, 1.04], [0.56, 0.585, 1.04], [0.2, 0.67, 0.98], [0.24, 0.79, 0.88],
  [0.6, 0.86, 0.76], [0.88, 0.95, 0.6], [1.1, 1.03, 0.5],
];

/** The stop where the line turns between the two words: posts are finished there, and pass to the front. */
const TURN = { wide: 4, tall: 4.5 };
const SAMPLES = 400;

type Table = { x: Float32Array; y: Float32Array; k: Float32Array; turn: number };

/** Evenly spaced samples along a smooth curve through the stops. Even in post widths, not pixels, so the gaps look equal near and far. */
function trace(stops: Stop[], turnAt: number, w: number, h: number): Table {
  const at = (t: number, axis: 0 | 1 | 2) => {
    const n = stops.length - 1;
    const i = Math.min(n - 1, Math.floor(t * n));
    const f = t * n - i;
    const p = (j: number) => stops[clamp(j, 0, n)][axis];
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  };
  const fine = SAMPLES * 4;
  const run = new Float32Array(fine + 1);
  for (let i = 1; i <= fine; i++) {
    const a = (i - 1) / fine;
    const b = i / fine;
    run[i] = run[i - 1] + Math.hypot((at(b, 0) - at(a, 0)) * w, (at(b, 1) - at(a, 1)) * h) / at(b, 2);
  }
  const out: Table = {
    x: new Float32Array(SAMPLES + 1),
    y: new Float32Array(SAMPLES + 1),
    k: new Float32Array(SAMPLES + 1),
    turn: run[Math.round((turnAt / (stops.length - 1)) * fine)] / run[fine],
  };
  let j = 0;
  for (let i = 0; i <= SAMPLES; i++) {
    const want = (run[fine] * i) / SAMPLES;
    while (j < fine && run[j] < want) j++;
    out.x[i] = at(j / fine, 0) * w;
    out.y[i] = at(j / fine, 1) * h;
    out.k[i] = at(j / fine, 2);
  }
  return out;
}

/** Seconds one post takes from one end to the other. */
const TRIP = 75;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const table = useRef<{ key: string; at: Table } | null>(null);

  useFrame(ref, ({ progress, time, width, height }) => {
    const key = `${width}x${height}`;
    if (table.current?.key !== key) {
      const tall = width < 768;
      table.current = { key, at: trace(tall ? TALL : WIDE, tall ? TURN.tall : TURN.wide, width, height) };
    }
    const { x, y, k, turn } = table.current.at;
    const read = (a: Float32Array, u: number) => {
      const f = u * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      return lerp(a[i], a[i + 1], f - i);
    };
    cards.current.forEach((el, i) => {
      if (!el) return;
      const u = (i / LINE.length + time / TRIP + progress * 0.16) % 1;
      const lean = clamp((read(x, Math.min(1, u + 0.01)) - read(x, Math.max(0, u - 0.01))) / (width * 0.03), -1, 1);
      el.style.transform = `translate3d(${read(x, u)}px,${read(y, u)}px,0) translate(-50%,-50%) rotate(${lean * 5}deg) scale(${read(k, u)})`;
      el.style.opacity = String(ramp(u, 0, 0.03) * (1 - ramp(u, 0.91, 0.99)));
      const front = u > turn ? "2" : "0";
      if (el.style.zIndex !== front) el.style.zIndex = front;
      // The finished post is printed into its frame from the foot up.
      const made = ramp(u, turn - 0.045, turn + 0.04);
      const mask = el.firstElementChild?.lastElementChild as HTMLElement | null;
      if (!mask) return;
      mask.style.transform = `translate3d(0,${(1 - made) * 101}%,0)`;
      (mask.firstElementChild as HTMLElement).style.transform = `translate3d(0,${(made - 1) * 101}%,0)`;
    });
    const drift = [[-22, -6], [40, 0], [0, 16]];
    frames.current.forEach((el, i) => {
      if (el) el.style.transform = `translate3d(0,${lerp(drift[i][0], drift[i][1], progress)}%,0)`;
    });
  });

  return (
    <section ref={ref} className={s.hero} aria-labelledby="name">
      <div className={s.heroShapes} aria-hidden="true">
        {["a", "b", "c"].map((n, i) => (
          <div key={n} className={s.bigFrame} data-n={n} ref={(el) => void (frames.current[i] = el)} />
        ))}
      </div>

      <div className={s.heroType}>
        <h1 id="name" className={s.poster} aria-label="Content Factory">
          <span aria-hidden="true">Content</span>
          <span aria-hidden="true">Factory</span>
        </h1>
        <p className={s.heroLine}>The AI-native studio that dials up your content.</p>
      </div>

      <div className={s.line} aria-hidden="true">
        {LINE.map((id, i) => {
          const piece = byId[id];
          return (
            <div key={id} ref={(el) => void (cards.current[i] = el)} className={s.rider} data-ratio={piece.ratio} style={{ aspectRatio: RATIO[piece.ratio] }}>
              <div className={s.riderBox}>
                <span className={s.blank} data-hue={i % 3}>
                  <i />
                  <i />
                </span>
                <div className={s.mask}>
                  <div className={s.maskInner}>
                    <Clip piece={piece} sizes="(max-width: 767px) 30vw, 14vw" decorative />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
