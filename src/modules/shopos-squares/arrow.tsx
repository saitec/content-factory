import { useEffect, useRef } from "react";

import css from "./squares.module.css";

/** The arrow that follows the pointer over a picture you can open. It waits for the pointer to move. */
export function Arrow() {
  const arrow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = arrow.current!;
    let moved = false;
    const over = (e: PointerEvent) => {
      el.dataset.on = moved && e.target instanceof Element && e.target.closest("[data-arrow]") ? "yes" : "no";
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      moved = true;
      el.style.translate = `${e.clientX}px ${e.clientY}px`;
      over(e);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
    };
  }, []);
  return (
    <div ref={arrow} className={css.arrow} data-on="no" aria-hidden>
      <svg viewBox="0 0 108 88" fill="none" stroke="currentColor" strokeWidth="9">
        <path d="M0 44h100M60 4l40 40-40 40" />
      </svg>
    </div>
  );
}
