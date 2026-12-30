"use client";

import { useEffect, type RefObject } from "react";

/**
 * How the first fold arrives: piece by piece, each popping onto the paper. The scroll only says when (data-at, in
 * screens from the moment the scene's top is a fifth of the way up); the landing itself is a CSS transition.
 */
export function usePops(root: RefObject<HTMLElement | null>, moving: boolean) {
  useEffect(() => {
    const page = root.current;
    if (!page || !moving) return;
    const scenes = [...page.querySelectorAll<HTMLElement>("[data-scene]")].map((el) => ({
      el,
      pieces: [...el.querySelectorAll<HTMLElement>("[data-pop]")].map((piece) => ({ piece, at: Number(piece.dataset.at), on: false })),
    }));
    let due = 0;
    const look = () => {
      due = 0;
      const height = window.innerHeight;
      for (const { el, pieces } of scenes) {
        const { top } = el.getBoundingClientRect();
        for (const p of pieces) {
          // What has landed stays.
          const on = p.on || 0.8 - top / height >= p.at;
          if (on !== p.on) p.piece.dataset.on = (p.on = on) ? "yes" : "no";
        }
      }
    };
    const ask = () => (due ||= requestAnimationFrame(look));
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    const watch = new ResizeObserver(ask);
    watch.observe(page);
    return () => {
      cancelAnimationFrame(due);
      window.removeEventListener("scroll", ask);
      watch.disconnect();
    };
  }, [root, moving]);
}
