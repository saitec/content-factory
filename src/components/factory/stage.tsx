"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMediaQuery } from "@/lib/motion";
import { Showing } from "./clip";
import s from "./factory.module.css";

export type Slide = { label: string; node: ReactNode };

/**
 * A full-width picture that changes by itself. The outgoing picture is wiped away from its foot
 * upward while the next one rises into place. The dots show the time left and can be pressed; the
 * pause button stops the changes. It also waits whenever it is off screen.
 */
export function Stage({ slides, name, seconds = 4, className = "" }: { slides: Slide[]; name: string; seconds?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [[now, before], setPair] = useState<[number, number]>([0, -1]);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const calm = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((seen) => setSeen(seen[seen.length - 1].isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => setPair(([n, b]) => (i === n ? [n, b] : [i, n]));

  return (
    <div ref={ref} role="group" aria-roledescription="carousel" aria-label={name} className={`${s.stage} ${className}`}>
      {slides.map((slide, i) => (
        <div
          key={slide.label}
          className={s.slide}
          data-state={i === now ? "on" : i === before ? "leaving" : "idle"}
          role="group"
          aria-roledescription="slide"
          aria-label={slide.label}
          inert={i !== now}
        >
          <div className={s.slideInner}>
            <Showing value={i === now}>{slide.node}</Showing>
          </div>
        </div>
      ))}
      <div className={s.stageBar}>
        {slides.map((slide, i) => (
          <button key={slide.label} type="button" className={s.dot} data-state={i === now ? "on" : i < now ? "done" : "next"} aria-label={`Show ${slide.label}`} aria-current={i === now} onClick={() => go(i)}>
            <span className={s.dotShape}>
              {i === now && (
                <span
                  key={now}
                  className={s.dotFill}
                  style={{ "--hold": `${seconds}s`, animationPlayState: seen && !paused ? "running" : "paused" } as CSSProperties}
                  data-calm={calm}
                  onAnimationEnd={() => go((now + 1) % slides.length)}
                />
              )}
            </span>
          </button>
        ))}
        {!calm && (
          <button type="button" className={s.pause} aria-pressed={paused} aria-label={paused ? `Play ${name}` : `Pause ${name}`} onClick={() => setPaused((p) => !p)}>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              {paused ? <path d="M3 1.5 10 6l-7 4.5z" /> : <path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
