"use client";

import { useEffect, useRef } from "react";
import s from "./factory.module.css";

const STATS = [
  { value: 1200, suffix: "+", label: "Videos out the door" },
  { value: 480, suffix: "M", label: "Views so far" },
  { value: 40, suffix: "+", label: "Channels live" },
  { value: 6000, suffix: "+", label: "Founder hours given back" },
];
const fmt = new Intl.NumberFormat("en-US");

/** Counting starts here and never below: the same number of digits all the way, so nothing shifts. */
const first = (n: number) => Math.max(10 ** (String(n).length - 1), Math.round(n * 0.2));

/** The four numbers. They are in the page from the start, and count up once when they come into view. */
export function Stats() {
  const ref = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const faces = [...el.querySelectorAll<HTMLElement>("[data-count]")];
    let raf = 0;
    // Wound back before they are seen. Already on screen, they stay as they are.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    faces.forEach((f, i) => (f.textContent = fmt.format(first(STATS[i].value))));
    const io = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          let busy = false;
          faces.forEach((f, i) => {
            const t = Math.min(1, Math.max(0, (now - start - i * 120) / 1600));
            if (t < 1) busy = true;
            f.textContent = fmt.format(Math.round(STATS[i].value - (STATS[i].value - first(STATS[i].value)) * (1 - t) ** 4));
          });
          if (busy) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <dl ref={ref} className={s.stats}>
      {STATS.map((x) => (
        <div key={x.label} className={s.stat}>
          <dt>{x.label}</dt>
          <dd>
            <span className={s.srOnly}>
              {fmt.format(x.value)}
              {x.suffix}
            </span>
            {/* The full number holds the width, so nothing moves while it counts. */}
            <span aria-hidden="true" className={s.count}>
              <span className={s.countHold}>{fmt.format(x.value)}</span>
              <span data-count className={s.countFace}>
                {fmt.format(x.value)}
              </span>
            </span>
            <span aria-hidden="true">{x.suffix}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
