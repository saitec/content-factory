"use client";

import { useEffect, useRef } from "react";

/**
 * The manifesto, held on screen while you scroll and lit up word by word as you go. Words wrapped in
 * asterisks light up pink. It has a page of its own, /unherd/manifesto.
 */
const TEXT =
  "We are not one of the *herd.* We remember everything a brand has learnt, so we never start from a blank canvas. We think big, because we are big. We would rather be the *elephant in the room* than the wallpaper. We make the loud, strange, wonderful things people can't stop talking about. And once you've seen them, you won't forget them. Elephants *never* do.";

function words() {
  const out: { w: string; em: boolean }[] = [];
  let em = false;
  for (const raw of TEXT.split(" ")) {
    let w = raw;
    const opens = w.startsWith("*");
    if (opens) w = w.slice(1);
    const closes = w.includes("*");
    w = w.replace("*", "");
    out.push({ w, em: em || opens });
    if (opens) em = true;
    if (closes) em = false;
  }
  return out;
}

const WORDS = words();

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".mf-w"));
    let raf = 0;
    let lit = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      // A little run-in and run-out, so the first words light as it pins and the last before it leaves.
      const n = Math.round(Math.min(1, Math.max(0, (p - 0.04) / 0.82)) * spans.length);
      if (n === lit) return;
      lit = n;
      spans.forEach((s, i) => s.classList.toggle("is-lit", i < n));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={root} className="mf" aria-labelledby="mf-h">
      <div className="mf-pin">
        <h1 className="num" id="mf-h">
          Manifesto
        </h1>
        <p className="mf-text">
          {WORDS.map((x, i) => (
            <span key={i} className={`mf-w ${x.em ? "is-em" : ""}`}>
              {x.w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
