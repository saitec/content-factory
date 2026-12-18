"use client";

import { useEffect, useRef } from "react";

/**
 * A ref for a tall section that is read as the page scrolls past it. On every frame that moves
 * it hands `on` the read: how far through, from 0 (its top at the top of the screen) to 1 (its
 * bottom at the bottom), how far in, in px, the screen's height, and where
 * the section's top is on the screen.
 */
export function useProgress<T extends HTMLElement>(
  on?: (p: number, into: number, screen: number, top: number) => void,
) {
  const ref = useRef<T>(null);
  const told = useRef(on);
  useEffect(() => {
    told.current = on;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const screen = window.innerHeight;
      const run = Math.max(1, r.height - screen);
      const into = Math.min(run, Math.max(0, -r.top));
      told.current?.(into / run, into, screen, r.top);
    };
    const soon = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return ref;
}
