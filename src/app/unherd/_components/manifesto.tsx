"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPager } from "./pager";

/**
 * The manifesto: four lines, read in the middle of the screen one at a time. Each scroll reads the next
 * line and its words light up, the ones wrapped in asterisks in pink. Text only. It has a page of its own,
 * /unherd/manifesto.
 */
const LINES = [
  "We are not one of the *herd.*",
  "We remember everything a brand has learnt, so we never start from a blank canvas.",
  "We would rather be the *elephant in the room* than the wallpaper.",
  "We make loud, strange, wonderful things you won't forget. Elephants *never* do.",
];

/** Splits a line into words, marking the ones between asterisks. */
function words(line: string) {
  const out: { w: string; em: boolean }[] = [];
  let em = false;
  for (const raw of line.split(" ")) {
    const opens = raw.startsWith("*");
    out.push({ w: raw.replaceAll("*", ""), em: em || opens });
    if (opens) em = true;
    if (raw.endsWith("*")) em = false;
  }
  return out;
}
const TEXT = LINES.map(words);
const two = (n: number) => String(n).padStart(2, "0");

export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [shift, setShift] = useState(0);

  // The scroll picks the line; one scroll moves on one line.
  useEffect(() => {
    const el = root.current;
    const pin = pinned.current;
    if (!el || !pin) return;
    const last = LINES.length - 1;
    const read = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      setStep(Math.round(p * last));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    const unpage = createPager(el, pin, LINES.map((_, i) => i / last));
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      unpage();
    };
  }, []);

  // The lines ride up so the one being read sits at the top of its window.
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const place = () => setShift((t.children[step] as HTMLElement | undefined)?.offsetTop ?? 0);
    place();
    const ro = new ResizeObserver(place);
    ro.observe(t);
    return () => ro.disconnect();
  }, [step]);

  return (
    <section ref={root} className="mf" aria-labelledby="mf-h" style={{ "--lines": LINES.length } as CSSProperties} data-lenis-prevent>
      <div ref={pinned} className="mf-pin">
        <div className="mf-main">
          <h1 className="mf-count" id="mf-h">
            <span className="sr">Manifesto, line </span>
            <b>{two(step + 1)}</b> / {two(LINES.length)}
          </h1>
          <div className="mf-view">
            <div ref={track} className="mf-track" style={{ transform: `translateY(${-shift}px)` }}>
              {TEXT.map((line, i) => (
                <p key={i} className={i === step ? "is-now" : i < step ? "is-read" : ""}>
                  {line.map((x, k) => (
                    <span key={k} className={`mf-w ${x.em ? "is-em" : ""}`} style={{ "--i": k } as CSSProperties}>
                      {x.w}{" "}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
