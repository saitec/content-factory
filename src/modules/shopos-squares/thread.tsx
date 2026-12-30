import { useEffect, useRef } from "react";

import { useMediaQuery } from "@/lib/motion";

import css from "./squares.module.css";

/**
 * The way from folder to folder, in squares of the list, under all of them: it leaves one and goes in at the next. On a
 * phone, where they lie under each other, it shows in the gaps.
 */
const WAYS = {
  wide: {
    size: [16, 22],
    d: "M3 5.1C5 4.8 6 5.8 7.5 5.6S10 4.8 12 5.1C13.6 5.4 13.4 6.4 13.1 7.4C12.6 8.9 10.4 7.7 8.8 8S6 9.1 4 8.9C2.6 8.8 2.6 12.9 4 13.1C6.4 13.4 7 14.2 8.8 13.9S11 13.1 13 13.4C14.4 13.6 14.6 14.9 13 15.1C10.6 15.4 11 16.1 9.4 16.4S7.4 17.6 5.6 17.4",
  },
  narrow: {
    size: [8, 68],
    d: "M2 9C2 12 1.6 12.7 3.4 13S6 13.4 6 16V22C6 25.4 6.4 26.7 4.6 27S2 27.4 2 30V36C2 39.4 1.6 40.7 3.4 41S6 41.4 6 44V50C6 53.4 6.4 54.7 4.6 55S2 55.4 2 58",
  },
} as const;
/** From one dot to the next. */
const STEP = 0.24;

/** A dotted line that joins the folders: its head goes on as the page is scrolled, and what it has passed stays. */
export function Thread({ moving }: { moving: boolean }) {
  const box = useRef<SVGSVGElement>(null);
  const way = WAYS[useMediaQuery("(max-width: 768px)") ? "narrow" : "wide"];
  const [width, height] = way.size;

  useEffect(() => {
    const el = box.current!;
    const [line, head] = [el.querySelector("path")!, el.querySelector("circle")!];
    if (!moving) return;
    const long = line.getTotalLength();
    const [first, last] = [line.getPointAtLength(0).y, line.getPointAtLength(long).y];
    let due = 0;
    let shown = -1;
    const look = () => {
      due = 0;
      const box = el.getBoundingClientRect();
      // How far down the list the reader is: a little under the middle of the screen
      const y = ((window.innerHeight * 0.6 - box.top) / box.height) * height;
      const dots = Math.round((Math.max(0, Math.min(1, (y - first) / (last - first))) * long) / STEP);
      if (dots === shown) return;
      shown = dots;
      // As many dots as it has come, and then a gap longer than all that is left
      line.style.strokeDasharray = `${`0 ${STEP} `.repeat(dots)}0 ${long + 1}`;
      const at = line.getPointAtLength(dots * STEP);
      head.style.translate = `${at.x}px ${at.y}px`;
      el.dataset.on = dots ? "yes" : "no";
    };
    const ask = () => (due ||= requestAnimationFrame(look));
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(due);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      line.style.strokeDasharray = "";
    };
  }, [moving, height]);

  return (
    <svg ref={box} className={css.thread} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <path d={way.d} strokeDasharray={`0 ${STEP}`} />
      <circle r="0.13" />
    </svg>
  );
}
