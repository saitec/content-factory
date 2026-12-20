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

/** The four numbers. They are on the page from the start, and count up once when they come into view. */
export function Stats() {
  const ref = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const faces = [...el.querySelectorAll<HTMLElement>("[data-count]")];
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          let busy = false;
          faces.forEach((f, i) => {
            const t = Math.min(1, Math.max(0, (now - start - i * 120) / 1600));
            if (t < 1) busy = true;
            f.textContent = fmt.format(Math.round(STATS[i].value * (1 - (1 - t) ** 4)));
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
