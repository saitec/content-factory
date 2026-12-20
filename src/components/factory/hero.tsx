"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "./frame";
import { lineCamera, MACHINE, runLength, spot, standing, TALL, vanAt, WIDE, WIDTH, type Line } from "./line";
import { byId } from "./pieces";
import { BACK, Slab } from "./slab";
import { titleFont } from "./title-font";
import s from "./factory.module.css";

/** What comes off the line, in order. Films are spread out so only a few play at once. */
const LINE = ["ovvie-drop", "hushel-ad", "zubbo-pour", "blipo-story", "norrow-walk", "ovvie-carousel", "hushel-cat"];

/** Seconds between one post and the next. */
const PACE = 5.5;

/** The line as it is drawn, in layers: blanks pass under the machine, posts over it, and the van over them. */
export type LineArt = { line: Line; back: ReactNode; machine: ReactNode; front: ReactNode };

export function Hero({ wide, tall }: { wide: Omit<LineArt, "line">; tall: Omit<LineArt, "line"> }) {
  return (
    <section className={s.hero} aria-labelledby="name">
      <Run line={WIDE} {...wide} className={s.onlyWide} />
      <Run line={TALL} {...tall} className={s.onlyTall} />
      <h1 id="name" className={`${s.poster} ${titleFont.className}`} aria-label="Content Factory">
        <span aria-hidden="true">Content</span>
        <span aria-hidden="true">Factory</span>
      </h1>
      <p className={s.heroLine}>The <span className={s.keep}>AI-native</span> studio that dials up your content.</p>
    </section>
  );
}

const SIZES = LINE.map((id) => standing(byId[id].ratio));

function Run({ line, back, machine, front, className }: LineArt & { className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const posts = useRef<(HTMLDivElement | null)[]>([]);
  const c = lineCamera(line);
  const total = runLength(line);
  const ids = LINE.slice(0, line.count);
  const gap = total / line.count;
  const face = c.basis("front").split(",").map((n) => +n / line.scale).join(",");

  useFrame(ref, ({ width, time, progress, still }) => {
    if (!width) return;
    const k = width / line.w;
    const px = k * line.scale;
    const moved = still ? 0 : (time / PACE + progress * 1.6) * gap;
    posts.current.forEach((el, i) => {
      if (!el) return;
      const [w, h] = SIZES[i];
      const along = ((i + 0.35) * gap + moved) % total;
      const p = spot(line, along);
      const [x, y] = c.at(p.x - w / 2, p.y, p.z + h);
      el.style.transform = `translate3d(${x * k}px,${y * k}px,0) matrix(${face},0,0)`;
      // Nearer posts are on top, and blanks are under the machine.
      el.style.zIndex = String(p.printed ? 2 + Math.floor(along / 60) : 0);
      el.dataset.state = p.printed ? "post" : "blank";
      // Still inside the machine, a post is only seen through the slot: cut what the slot's frame hides.
      const deep = p.printed ? Math.max(0, -p.y) : 0;
      const right = deep ? Math.max(0, p.x + w / 2 + deep - WIDTH) : 0;
      const top = deep ? Math.max(0, h + BACK * deep - MACHINE.slot) : 0;
      el.style.clipPath = deep ? `inset(${(top || -20) * px}px ${(right || -20) * px}px -4px -4px)` : "";
      el.style.visibility = right >= w || top >= h || p.y > vanAt(line) ? "hidden" : "";
    });
  });

  return (
    <div ref={ref} className={`${s.run} ${className}`} style={{ aspectRatio: `${line.w} / ${line.h}` }} aria-hidden="true">
      {back}
      <div className={s.runPosts}>
        <div className={s.runMachine}>{machine}</div>
        {ids.map((id, i) => {
          const [w, h] = SIZES[i];
          const vw = (n: number) => `${((n * line.scale) / line.w) * 100}vw`;
          return <Slab key={id} piece={byId[id]} size={SIZES[i]} sizes="(max-width: 767px) 30vw, 18vw" innerRef={(el) => void (posts.current[i] = el)} style={{ width: vw(w), height: vw(h) }} />;
        })}
      </div>
      {front}
    </div>
  );
}
