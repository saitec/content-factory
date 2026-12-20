"use client";

import { useEffect, useRef, useState } from "react";
import { Clip } from "./clip";
import { byId } from "./pieces";
import s from "./factory.module.css";

const ITEMS = [
  { id: "ovvie-fall", title: "The serum takes a swim", brand: "Ovvie, beauty" },
  { id: "zubbo-ad", title: "Dinner just woke up", brand: "Zubbo, food" },
  { id: "norrow-walk", title: "Nobody else is out in this", brand: "Norrow, fashion" },
  { id: "blipo-thumb", title: "How is it this loud?", brand: "Blipo, tech" },
  { id: "hushel-cat", title: "The cat found the warm spot", brand: "Hushel, home" },
  { id: "ovvie-carousel", title: "The two minute routine", brand: "Ovvie, beauty" },
  { id: "zubbo-ugc", title: "One slice, too much sauce", brand: "Zubbo, food" },
  { id: "blipo-story", title: "Small. Not quiet.", brand: "Blipo, tech" },
];

/** Finished posts in a row that runs off the right edge. Drag it, or use the arrows. */
export function Rail() {
  const ref = useRef<HTMLUListElement>(null);
  const [[page, pages], setPage] = useState<[number, number]>([0, 1]);
  const step = (el: HTMLElement) => (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const size = step(el);
      setPage([Math.round(el.scrollLeft / size), Math.max(1, Math.ceil((el.scrollWidth - el.clientWidth) / size) + 1)]);
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, []);

  const go = (to: number) => {
    const el = ref.current;
    if (el) el.scrollTo({ left: to * step(el), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <>
      <ul ref={ref} className={s.rail} tabIndex={0} aria-label="Posts fresh off the line">
        {ITEMS.map((x) => (
          <li key={x.id}>
            <div className={s.railPicture}>
              <Clip piece={byId[x.id]} sizes="(max-width: 767px) 80vw, 30vw" />
            </div>
            <span className={s.chip}>{byId[x.id].format}</span>
            <h3>{x.title}</h3>
            <p>{x.brand}</p>
          </li>
        ))}
      </ul>
      <div className={s.railBar}>
        <button type="button" className={s.arrow} aria-label="Earlier posts" disabled={page === 0} onClick={() => go(page - 1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3 5 8l5 5" />
          </svg>
        </button>
        <div className={s.railDots} aria-hidden="true">
          {Array.from({ length: pages }, (_, i) => (
            <i key={i} data-on={i === page} />
          ))}
        </div>
        <button type="button" className={s.arrow} aria-label="More posts" disabled={page >= pages - 1} onClick={() => go(page + 1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m6 3 5 5-5 5" />
          </svg>
        </button>
      </div>
    </>
  );
}
