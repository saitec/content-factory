"use client";

import { useRef, type ReactNode } from "react";
import { Clip } from "./clip";
import { Dots } from "./dots";
import { lerp, useFrame } from "./frame";
import { lineCamera, ON_BELT, runLength, spot, TALL, WIDE, type Line } from "./line";
import { byId } from "./pieces";
import s from "./factory.module.css";

/** What comes off the line, in order. Films are spread out so only a few play at once. */
const LINE = ["ovvie-drop", "zubbo-carousel", "norrow-walk", "hushel-ad", "zubbo-pour", "ovvie-ad", "blipo-story"];

/** Seconds between one post and the next. */
const PACE = 5.5;

export function Hero({ wideBack, wideFront, tallBack, tallFront }: { wideBack: ReactNode; wideFront: ReactNode; tallBack: ReactNode; tallFront: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const shapes = useRef<(HTMLDivElement | null)[]>([]);

  useFrame(ref, ({ progress, still }) => {
    // Three frames behind the line, each at its own speed.
    [[-14, 10], [34, 0], [0, 26]].forEach(([a, b], i) => {
      const el = shapes.current[i];
      if (el) el.style.transform = still ? "" : `translate3d(0,${lerp(a, b, progress)}%,0)`;
    });
  });

  return (
    <section ref={ref} className={s.hero} aria-labelledby="name">
      {["a", "b", "c"].map((n, i) => (
        <div key={n} ref={(el) => void (shapes.current[i] = el)} className={s.heroFrame} data-n={n} aria-hidden="true" />
      ))}
      <Dots cols={9} rows={6} seed={5} className={s.heroDots} />
      <Run line={WIDE} back={wideBack} front={wideFront} className={s.onlyWide} />
      <Run line={TALL} back={tallBack} front={tallFront} className={s.onlyTall} />
      <h1 id="name" className={s.poster} aria-label="Content Factory">
        <span aria-hidden="true">Content</span>
        <span aria-hidden="true">Factory</span>
      </h1>
      <p className={s.heroLine}>The AI-native studio that dials up your content.</p>
    </section>
  );
}

function Run({ line, back, front, className }: { line: Line; back: ReactNode; front: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const posts = useRef<(HTMLDivElement | null)[]>([]);
  const c = lineCamera(line);
  const total = runLength(line);
  // One spare gap at the end: a post rests on the stack until the next one has landed on it.
  const gap = total / (line.count - 1);

  useFrame(ref, ({ width, time, progress }) => {
    if (!width) return;
    const k = width / line.w;
    const moved = (time / PACE + progress * 1.6) * gap;
    posts.current.forEach((el, i) => {
      if (!el) return;
      const raw = (i + 0.35) * gap + moved;
      const along = raw % (gap * line.count);
      const p = spot(line, along);
      const [x, y] = c.at(p.x, p.y, p.z);
      el.style.transform = `translate3d(${x * k}px,${y * k}px,0) matrix(${c.basis("top")},0,0) translate(-50%,-50%)`;
      // The one that landed last is on top of the stack.
      el.style.zIndex = along > total ? "1" : "2";
      el.dataset.state = p.printed ? "post" : "blank";
    });
  });

  return (
    <div ref={ref} className={`${s.run} ${className}`} style={{ aspectRatio: `${line.w} / ${line.h}` }} aria-hidden="true">
      {back}
      <div className={s.runPosts}>
        {LINE.map((id, i) => {
          const [w, h] = ON_BELT[byId[id].ratio];
          return (
            <div key={id} ref={(el) => void (posts.current[i] = el)} className={s.runPost} style={{ width: `${(w / line.w) * 100}vw`, height: `${(h / line.w) * 100}vw` }}>
              <Clip piece={byId[id]} sizes="(max-width: 767px) 30vw, 18vw" decorative />
            </div>
          );
        })}
      </div>
      {front}
    </div>
  );
}
