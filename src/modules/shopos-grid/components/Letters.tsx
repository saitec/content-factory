"use client";

import { type CSSProperties, useEffect, useRef } from "react";

/** The felt things, all on one sheet (scripts/things-sheet.py): tech, content, fashion and whatever else. */
const SHEET = "/images/shopos-grid/things.webp";
const COLS = 6;
const ROWS = 4;
/** How near the pointer turns a letter, and how far it has to go to let it back, in the letters' own size. */
const NEAR = 0.8;
const FAR = 1.05;
/** The least time a thing stays up, for a mouse and for a tap, in ms. */
const STAY = 450;
const STAY_TAP = 1100;
/** How wide a letter's box opens for its thing, in the letters' own size. */
const WIDE = 0.8;

/**
 * A headline whose letters turn into things (after wabi.ai): those near the pointer each open up
 * and swap for a felt object picked at random, which tips over and lets the letter back once the
 * pointer has moved on. On a phone a tap does it. A line break in the text is kept, and the words
 * carry their number (--i) for the styles. It is drawn for the eye only; whoever uses it says the
 * line to a screen reader.
 */
export function Letters({ text }: { text: string }) {
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-ch]")];
    /** The letters that are things now, and when each may go back. */
    const up = new Map<HTMLElement, number>();
    let deck: number[] = [];
    let x = -1e4;
    let y = -1e4;
    let raf = 0;
    let seen = false;

    // Dealt like cards, so nothing comes up twice until everything has.
    const deal = () => {
      if (!deck.length) deck = Array.from({ length: COLS * ROWS }, (_, i) => i).sort(() => Math.random() - 0.5);
      return deck.pop()!;
    };
    const natural = (l: HTMLElement) => (l.firstElementChild as HTMLElement).offsetWidth;
    const show = (l: HTMLElement, size: number) => {
      const n = deal();
      const w = natural(l);
      l.style.width = `${l.offsetWidth}px`;
      void l.offsetWidth; // the box opens from the width it has
      l.style.width = `${Math.max(w, size * WIDE)}px`;
      l.style.setProperty("--x", `${((n % COLS) / (COLS - 1)) * 100}%`);
      l.style.setProperty("--y", `${(Math.floor(n / COLS) / (ROWS - 1)) * 100}%`);
      l.style.setProperty("--r", `${(Math.random() * 24 - 12).toFixed(1)}deg`);
      l.dataset.on = "";
      el.dataset.live = "";
    };
    const hide = (l: HTMLElement) => {
      delete l.dataset.on;
      l.style.width = `${natural(l)}px`;
    };
    const away = (l: HTMLElement, size: number) => {
      const r = l.getBoundingClientRect();
      const dx = Math.max(r.left - x, 0, x - r.right);
      return Math.hypot(dx * 1.6, y - (r.top + r.height / 2)) / size;
    };
    const tick = () => {
      const now = performance.now();
      const size = parseFloat(getComputedStyle(el).fontSize);
      for (const l of [...up.keys()].filter((l) => now > up.get(l)! && away(l, size) > FAR)) {
        up.delete(l);
        hide(l);
      }
      raf = up.size ? requestAnimationFrame(tick) : 0;
    };
    const touch = (stay: number) => {
      const size = parseFloat(getComputedStyle(el).fontSize);
      const near = letters.filter((l) => away(l, size) < NEAR);
      for (const l of near) {
        if (!up.has(l)) show(l, size);
        up.set(l, performance.now() + stay);
      }
      if (up.size && !raf) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (!seen || e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      touch(STAY);
    };
    const tap = (e: PointerEvent) => {
      if (!seen || e.pointerType === "mouse") return;
      x = e.clientX;
      y = e.clientY;
      touch(STAY_TAP);
      x = y = -1e4; // the finger has gone
    };
    // The box goes back to fitting its letter by itself once it has closed.
    const closed = (e: TransitionEvent) => {
      const l = e.target as HTMLElement;
      if (e.propertyName !== "width" || l.dataset.on !== undefined) return;
      l.style.width = "";
      if (!up.size) delete el.dataset.live;
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) new Image().src = SHEET;
    });
    io.observe(el);
    el.addEventListener("transitionend", closed);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", tap, { passive: true });
    return () => {
      io.disconnect();
      el.removeEventListener("transitionend", closed);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", tap);
      cancelAnimationFrame(raf);
    };
  }, [text]);

  const rows = text.split("\n").map((r) => r.split(" "));
  const before = (row: number) => rows.slice(0, row).reduce((n, r) => n + r.length, 0);
  return (
    <span ref={host} className="sgl" aria-hidden>
      {rows.map((words, r) => (
        <span key={r} className="sgl-row">
          {words.map((w, i) => (
            <span key={i} className="sgl-word">
              <span style={{ "--i": before(r) + i } as CSSProperties}>
                {[...w].map((ch, k) => (
                  <span key={k} data-ch>
                    <b>{ch}</b>
                    <i />
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
