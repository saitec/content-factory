"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { content } from "../content";

const { brands, roster } = content.cases;
/** How many show at once: six across, four down (three across, eight down on a phone). */
const CELLS = 24;

/**
 * Every brand we've worked with, in KTLG's grid drawn as thin lines on the black: each logo in
 * its own colours (scripts/brand-colours.py lifts what would vanish on black) in its own cell,
 * all about the same weight. Now and then one cell, never the same one twice running, changes to a brand that is
 * not showing, so all of them come round.
 */
export function Brands() {
  const list = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(() => brands.slice(0, CELLS).map((_, i) => i));
  const [leaving, setLeaving] = useState(-1);

  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let seen = false;
    let last = -1;
    const soon = () => {
      clearTimeout(timer);
      if (seen && !document.hidden)
        timer = setTimeout(turn, 900 + Math.random() * 1100);
    };
    const turn = () => {
      let cell = Math.floor(Math.random() * CELLS);
      if (cell === last) cell = (cell + 1) % CELLS;
      last = cell;
      setLeaving(cell);
      timer = setTimeout(() => {
        setOn((was) => {
          const rest = brands.map((_, i) => i).filter((i) => !was.includes(i));
          const next = rest[Math.floor(Math.random() * rest.length)];
          return was.map((b, i) => (i === cell ? next : b));
        });
        setLeaving(-1);
        soon();
      }, 280);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      soon();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", soon);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", soon);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="sgk-roster">
      <h2 className="sgk-title">{roster}</h2>
      <ul ref={list} aria-label={brands.map((b) => b[1]).join(", ")}>
        {on.map((b, i) => {
          const [file, name, w, h] = brands[b];
          return (
            <li key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small logos */}
              <img
                key={file}
                src={`/images/shopos-grid/brands/color/${file}.png`}
                alt={name}
                width={w}
                height={h}
                data-leaving={leaving === i ? "" : undefined}
                style={{ "--s": Math.sqrt(w / h).toFixed(3) } as CSSProperties}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
