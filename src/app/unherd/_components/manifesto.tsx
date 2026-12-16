"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPager } from "./pager";

/**
 * The manifesto, read in the middle of the screen one line at a time. Each scroll reads the next line: its
 * words light up (the ones wrapped in asterisks in pink), and a photograph and a word of ours land beside
 * it and stay, so by the last line the screen holds all of them. It has a page of its own, /unherd/manifesto.
 */
const LINES = [
  "We are not one of the *herd.*",
  "We remember everything a brand has learnt, so we never start from a blank canvas.",
  "We think big, because we are big.",
  "We would rather be the *elephant in the room* than the wallpaper.",
  "We make the loud, strange, wonderful things people can't stop talking about.",
  "And once you've seen them, you won't forget them.",
  "Elephants *never* do.",
];

/**
 * What lands with each line. Photographs: x and y are the top left corner as shares of the screen, w the
 * width in vw, ratio the picture's own, r the tilt in degrees. Words: where they sit, in the same terms.
 */
const PRINTS = [
  { at: 0, src: 1, alt: "The elephant from behind", x: 4, y: 15, w: 13, ratio: "4 / 3", r: -4 },
  { at: 1, src: 2, alt: "The elephant in profile", x: 85, y: 13, w: 10.5, ratio: "4 / 5", r: 3 },
  { at: 2, src: 3, alt: "The elephant's face, in sunglasses", x: 5, y: 40, w: 10.5, ratio: "4 / 5", r: 2.5 },
  { at: 3, src: 4, alt: "The elephant walking toward you", x: 85.5, y: 43, w: 10, ratio: "3 / 4", r: -3 },
  { at: 4, src: 5, alt: "His painted jacket, up close", x: 4.5, y: 70, w: 10.5, ratio: "1 / 1", r: -2.5 },
  { at: 5, src: 6, alt: "His trainers, mid-step", x: 84, y: 74, w: 12, ratio: "4 / 3", r: 4 },
];
const NOTES = [
  { at: 0, word: "No herd", x: 19.5, y: 18 },
  { at: 1, word: "Long memory", x: 70, y: 19 },
  { at: 2, word: "Think big", x: 18, y: 45 },
  { at: 3, word: "In the room", x: 70, y: 49 },
  { at: 4, word: "Loud", x: 18, y: 74 },
  { at: 5, word: "Unforgettable", x: 67, y: 77 },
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
        <div className="mf-prints" aria-hidden>
          {PRINTS.map((p) => (
            <figure
              key={p.src}
              className={step >= p.at ? "is-on" : ""}
              style={{ "--x": p.x, "--y": p.y, "--w": p.w, "--r": `${p.r}deg`, aspectRatio: p.ratio } as CSSProperties}
            >
              <Image src={`/unherd/prints/${p.src}.webp`} alt={p.alt} fill sizes="(max-width: 900px) 40vw, 13vw" />
            </figure>
          ))}
        </div>
        <ul className="mf-notes" aria-hidden>
          {NOTES.map((n) => (
            <li key={n.word} className={step >= n.at ? "is-on" : ""} style={{ "--x": n.x, "--y": n.y } as CSSProperties}>
              <span>{two(n.at + 1)}</span>
              <b>{n.word}</b>
            </li>
          ))}
        </ul>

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
