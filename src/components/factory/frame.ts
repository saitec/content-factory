"use client";

import { useEffect, useRef, type RefObject } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of v between a and b, eased at both ends. */
export const ramp = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export type Frame = {
  /** Where the element's top edge is, in screens: 1 at the bottom of the screen, 0 at the top, below 0 once past. */
  top: number;
  /** How far through the element's own height the top of the screen is, 0..1 (0..1 over the pinned stretch when `pinned`). */
  progress: number;
  /** Seconds since the first frame. Stays at 0 when the visitor asked for less motion. */
  time: number;
  width: number;
  height: number;
  still: boolean;
};

/**
 * Calls `fn` on every frame while the element is near the screen, and not otherwise. Sizes are
 * read on resize, never per frame, so a frame only reads the scroll position and writes transforms.
 */
export function useFrame(ref: RefObject<HTMLElement | null>, fn: (f: Frame) => void, { pinned = false }: { pinned?: boolean } = {}) {
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let near = false;
    let start = 0;
    let box = { top: 0, width: 0, height: 0, screen: 1 };
    const measure = () => {
      const r = el.getBoundingClientRect();
      box = { top: r.top + window.scrollY, width: r.width, height: r.height, screen: window.innerHeight };
    };
    let last = "";
    const tick = (now: number) => {
      raf = near ? requestAnimationFrame(tick) : 0;
      const still = reduce.matches;
      const y = window.scrollY;
      const key = `${y}|${box.top}|${box.width}|${box.height}|${box.screen}`;
      // With motion reduced there is nothing to play, so only a new scroll position or size redraws.
      if (still && key === last) return;
      last = key;
      start ||= now;
      const span = pinned ? box.height - box.screen : box.height;
      fnRef.current({
        top: (box.top - y) / box.screen,
        progress: clamp((y - box.top) / Math.max(1, span)),
        time: still ? 0 : (now - start) / 1000,
        width: box.width,
        height: box.height,
        still,
      });
    };
    measure();
    const ro = new ResizeObserver(() => {
      measure();
      last = "";
    });
    ro.observe(el);
    ro.observe(document.body);
    const io = new IntersectionObserver(
      (seen) => {
        near = seen[seen.length - 1].isIntersecting;
        if (near && !raf) {
          measure();
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "25% 0px" },
    );
    io.observe(el);
    // Safari only looks for lazy pictures when the page scrolls, not when one is moved by a transform,
    // so some would stay blank. From a screen and a half away they are all asked for.
    const ahead = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = "eager"));
        ahead.disconnect();
      },
      { rootMargin: "150% 0px" },
    );
    ahead.observe(el);
    return () => {
      near = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      ahead.disconnect();
    };
  }, [ref, pinned]);
}

/** True in a data attribute once the element has come far enough up the screen. Set on the DOM, no re-render. */
export function useArrive(ref: RefObject<HTMLElement | null>, line = 0.15) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        el.dataset.in = "true";
        io.disconnect();
      },
      { rootMargin: `0px 0px -${Math.round(line * 100)}% 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, line]);
}
