"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Clip } from "./clip";
import { byId, RATIO } from "./pieces";
import s from "./factory.module.css";

const ITEMS = [
  { id: "ovvie-fall", title: "The serum takes a swim", brand: "Ovvie, beauty" },
  { id: "hushel-ad", title: "Turn the big light off", brand: "Hushel, home" },
  { id: "norrow-walk", title: "Not going in yet", brand: "Norrow, fashion" },
  { id: "zubbo-ad", title: "Dinner just woke up", brand: "Zubbo, food" },
  { id: "blipo-story", title: "Small. Not quiet.", brand: "Blipo, tech" },
  { id: "hushel-cat", title: "The cat found the warm spot", brand: "Hushel, home" },
  { id: "zubbo-ugc", title: "One slice, too much sauce", brand: "Zubbo, food" },
];

/** Finished posts in a row that runs off the right edge, each at its own shape. Drag it, or use the arrows. */
export function Rail() {
  const ref = useRef<HTMLUListElement>(null);
  const [[page, pages], setPage] = useState<[number, number]>([0, 1]);
  /** Where the arrows last sent the row, until it gets there: quick presses add up. */
  const goal = useRef<number | null>(null);
  /** When the row last moved. Once it rests, for whatever reason, the goal no longer counts. */
  const moved = useRef(0);

  /** Where the row can stop: at the start of each post, and at its end. A last stop too small to see is left out. */
  const stops = (el: HTMLElement) => {
    const end = el.scrollWidth - el.clientWidth;
    const starts = [...el.children].map((li) => (li as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft);
    return [...starts.filter((x) => x < end - 80), end];
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const at = stops(el);
      const near = at.reduce((best, x, i) => (Math.abs(x - el.scrollLeft) < Math.abs(at[best] - el.scrollLeft) ? i : best), 0);
      if (near === goal.current) goal.current = null;
      setPage(([p, n]) => (p === near && n === at.length ? [p, n] : [near, at.length]));
    };
    read();
    const scrolled = () => {
      moved.current = performance.now();
      read();
    };
    const free = () => (goal.current = null);
    el.addEventListener("scroll", scrolled, { passive: true });
    el.addEventListener("keydown", free);
    el.addEventListener("pointerdown", free, { passive: true });
    el.addEventListener("wheel", free, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", scrolled);
      el.removeEventListener("keydown", free);
      el.removeEventListener("pointerdown", free);
      el.removeEventListener("wheel", free);
      ro.disconnect();
    };
  }, []);

  const go = (by: number) => {
    const el = ref.current;
    const now = performance.now();
    if (now - moved.current > 250) goal.current = null;
    const to = (goal.current ?? page) + by;
    if (!el || to < 0 || to >= pages) return;
    goal.current = to;
    moved.current = now;
    el.scrollTo({ left: stops(el)[to], behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <>
      <ul ref={ref} className={s.rail} tabIndex={0} aria-label="Posts up close">
        {ITEMS.map((x) => (
          <li key={x.id} style={{ "--ratio": RATIO[byId[x.id].ratio] } as CSSProperties}>
            <div className={s.railPicture}>
              <Clip piece={byId[x.id]} sizes={byId[x.id].ratio === "16:9" ? "(max-width: 767px) 84vw, 760px" : "(max-width: 767px) 68vw, 350px"} />
            </div>
            <span className={s.chip}>{byId[x.id].format}</span>
            <h3>{x.title}</h3>
            <p>{x.brand}</p>
          </li>
        ))}
      </ul>
      <div className={s.railBar}>
        <p className={s.railNote}>Sample brands, made up to show the range.</p>
        {/* Not `disabled` at the ends: that would throw away the keyboard's place. */}
        <button type="button" className={s.arrow} aria-label="Earlier posts" aria-disabled={page === 0} onClick={() => go(-1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3 5 8l5 5" />
          </svg>
        </button>
        <div className={s.railDots} aria-hidden="true">
          {Array.from({ length: pages }, (_, i) => (
            <i key={i} data-on={i === page} />
          ))}
        </div>
        <button type="button" className={s.arrow} aria-label="More posts" aria-disabled={page >= pages - 1} onClick={() => go(1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m6 3 5 5-5 5" />
          </svg>
        </button>
      </div>
    </>
  );
}
