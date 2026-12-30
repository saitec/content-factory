"use client";

import { useEffect, useRef, type CSSProperties } from "react";

import { things } from "./content";
import { Picked } from "./marked";
import css from "./squares.module.css";

/** How near the pointer a letter turns, in ems; how long it stays turned at least, and after the pointer has gone. */
const NEAR = 0.6;
const LEAST = 420;
const AFTER = 340;
/** A thing's own width in ems: a letter narrower than that makes room for it. */
const WIDE = 0.74;

interface Turned {
  since: number;
  /** When the pointer was last near. */
  near: number;
  thing: HTMLElement;
}

/**
 * A headline whose letters turn into small objects under the pointer, after wabi.ai: each letter shrinks away, makes
 * itself as wide as the object, and the object tips up into its place. A few do it by themselves once the line has landed.
 */
export function Lively({ lines, at, moving }: { lines: readonly (readonly string[])[]; at: number; moving: boolean }) {
  const box = useRef<HTMLSpanElement>(null);

  // Every letter keeps the width it has within its word, so that the change can be animated from there.
  useEffect(() => {
    const el = box.current!;
    let gone = false;
    void document.fonts.ready.then(() => {
      if (gone) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      const copy = document.createElement("span");
      copy.className = css.ruled;
      el.append(copy);
      for (const word of el.querySelectorAll<HTMLElement>("[data-pop]")) {
        const text = document.createTextNode(word.textContent!);
        copy.replaceChildren(text);
        [...word.children].forEach((letter, i) => {
          const range = document.createRange();
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          const wide = range.getBoundingClientRect().width / size;
          (letter as HTMLElement).style.setProperty("--w", `${wide.toFixed(4)}em`);
          (letter as HTMLElement).style.setProperty("--on", `${Math.max(WIDE, wide).toFixed(4)}em`);
        });
      }
      copy.remove();
    });
    return () => void (gone = true);
  }, []);

  useEffect(() => {
    const el = box.current!;
    if (!moving) return;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-letter]")];
    const turned = new Map<HTMLElement, Turned>();
    const timers = new Set<number>();
    let dealt = 0;
    let raf = 0;
    let mouse: { x: number; y: number } | null = null;
    for (const src of things) new Image().src = src;

    const later = (run: () => void, wait: number) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        run();
      }, wait);
      timers.add(timer);
    };
    const turn = (letter: HTMLElement, near: number) => {
      const now = performance.now();
      const already = turned.get(letter);
      if (already) return void (already.near = near);
      const nth = dealt++;
      const thing = document.createElement("i");
      thing.className = css.thing;
      thing.style.backgroundImage = `url("${things[nth % things.length]}")`;
      const some = (a: number, b: number) => a + Math.random() * (b - a);
      thing.style.setProperty("--r", `${some(-9, 9)}deg`);
      thing.style.setProperty("--r0", `${some(-38, -14)}deg`);
      thing.style.setProperty("--rx", `${some(45, 74)}deg`);
      thing.style.setProperty("--rise", `${some(0.16, 0.34)}em`);
      letter.append(thing);
      // Read once, so that the change below starts from here
      void thing.offsetWidth;
      letter.dataset.on = "";
      turned.set(letter, { since: now, near, thing });
      raf ||= requestAnimationFrame(tick);
    };
    /** The letters between where the pointer was and where it is: a quick one misses none. */
    const under = (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const size = parseFloat(getComputedStyle(el).fontSize);
      return letters.filter((letter) => {
        const { left, right, top, bottom } = letter.getBoundingClientRect();
        const middle = (left + right) / 2;
        return to.y > top && to.y < bottom && middle > Math.min(from.x, to.x) - NEAR * size && middle < Math.max(from.x, to.x) + NEAR * size;
      });
    };
    const tick = () => {
      const now = performance.now();
      if (mouse) for (const letter of under(mouse, mouse)) turn(letter, now);
      for (const [letter, { since, near, thing }] of turned) {
        if (now - since < LEAST || now - near < AFTER) continue;
        delete letter.dataset.on;
        turned.delete(letter);
        later(() => thing.remove(), 480);
      }
      raf = turned.size ? requestAnimationFrame(tick) : 0;
    };

    const move = (e: PointerEvent) => {
      const here = { x: e.clientX, y: e.clientY };
      for (const letter of under(mouse ?? here, here)) turn(letter, performance.now());
      mouse = here;
      // A finger is only there for as long as it touches
      if (e.pointerType !== "mouse") later(() => (mouse = null), 60);
    };
    const leave = () => (mouse = null);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);

    // By itself, once: four letters of the last word, out of order
    let done = false;
    const watch = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting || done) return;
        done = true;
        [4, 1, 6, 3].forEach((i, n) => later(() => turn(letters[letters.length - 10 + i], 0), 1500 + n * 60));
      },
      { threshold: 1 },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf);
      timers.forEach(window.clearTimeout);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      for (const [letter, { thing }] of turned) {
        delete letter.dataset.on;
        thing.remove();
      }
    };
  }, [moving]);

  const words = lines.flat().flatMap((part) => part.split(" "));
  const word = (text: string) => (
    <span key={text} className={css.word} data-pop="word" data-at={at} style={{ "--n": words.indexOf(text) } as CSSProperties}>
      {[...text].map((letter, i) => (
        <span key={i} className={css.letter} data-letter="">
          <i>{letter}</i>
        </span>
      ))}
    </span>
  );
  return (
    <span ref={box} className={css.lively} aria-hidden>
      {lines.map((line) => (
        <span key={line.join()} className={css.line}>
          {/* On a phone the parts of a line go under each other */}
          {line.map((part, i) => (
            <span key={part}>{i < line.length - 1 ? part.split(" ").flatMap((text) => [word(text), " "]) : <Picked className={css.accent} tone="pink">{word(part)}</Picked>}</span>
          ))}
        </span>
      ))}
    </span>
  );
}
