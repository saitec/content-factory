"use client";

import { type CSSProperties, useRef } from "react";

import { content } from "../content";
import { useProgress } from "./useProgress";

/**
 * The black that rises over the hero, its edge hard, with the hero's logos drifting out on top of
 * it (Hero.tsx moves them). Its one line is faint, and fills in a letter at a time as the page
 * scrolls: --f runs from 0 as the line comes on screen to 1 (after emblematica.agency).
 */
export function Outcomes() {
  const { line } = content.outcomes;
  const text = useRef<HTMLParagraphElement>(null);
  const ref = useProgress<HTMLElement>((_p, _into, screen, top) => {
    // From when a third of the black is up, to half a screen after it fills the screen.
    const f = Math.min(1, Math.max(0, (screen * 0.62 - top) / (screen * 1.12)));
    text.current?.style.setProperty("--f", f.toFixed(4));
  });
  const words = line.split(" ");
  const starts = words.map((_, i) => words.slice(0, i).join("").length);
  return (
    <section className="sgo" ref={ref} aria-label={line}>
      <div className="sgo-pin">
        <p
          className="sgo-line"
          ref={text}
          aria-hidden
          style={{ "--n": words.join("").length } as CSSProperties}
        >
          {words.map((w, i) => (
            <span key={i}>
              <span className="sgo-word">
                {[...w].map((ch, k) => (
                  <i key={k} style={{ "--i": starts[i] + k } as CSSProperties}>
                    {ch}
                  </i>
                ))}
              </span>{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
