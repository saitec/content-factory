"use client";

import { useLenis } from "lenis/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { content, marks } from "../content";

type Phase = "word" | "split" | "leave" | "done";

/**
 * When each phase starts, in ms from load. Once “shop” and “os” have parted (GAP after the
 * split), the logos fade up one by one, 120 ms apart, and are settled by about 2.4 s; the lineup
 * holds for a beat, then the sheet goes (LIFT), and the loader unmounts once it has.
 */
const AT = { split: 450, leave: 2900 };
/** As the words part, the logos fade up from the middle outwards, this far apart. */
const FROM_MIDDLE = 130;
/**
 * The sheet goes in columns (ten, four on phones), word and logos and all, the way Herd Unherd's
 * pages change: each column rolls up to the top edge, left to right, one after another.
 */
const LIFT = { ms: 950, stagger: 70 };
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** ?loader=3d shows the glossy 3D marks in place of the flat logos. Read after hydration. */
const noop = () => () => {};
const wants3d = () =>
  new URLSearchParams(window.location.search).get("loader") === "3d";

/**
 * “shopos” is written, then “shop” and “os” slide apart and the studios' logos (the ShopOS mark
 * in black and white) fade up between them from the middle outwards, after the “me [candy] like” reference. After a beat the whole sheet,
 * word included, rolls up to the top in columns (the root gets data-loaded, which the hero
 * keys its entrance on). Skipped for reduced motion; a click skips it. The
 * logos are flat; with ?loader=3d they are the glossy 3D marks.
 */
export function Loader() {
  const [phase, setPhase] = useState<Phase>("word");
  const lenis = useLenis();
  const flat = !useSyncExternalStore(noop, wants3d, () => false);

  useEffect(() => {
    // Reduced motion: straight through, no show.
    const k = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 1;
    const timers = [
      setTimeout(() => setPhase("split"), AT.split * k),
      setTimeout(() => setPhase("leave"), AT.leave * k),
      // The lift ends the loader itself; with no motion there is no lift.
      ...(k ? [] : [setTimeout(() => setPhase("done"), 0)]),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Hold the page still while the loader is up.
  useEffect(() => {
    if (!lenis) return;
    if (phase === "done") lenis.start();
    else lenis.stop();
  }, [lenis, phase]);

  // Let the hero start rising as the loader lifts.
  useEffect(() => {
    if (phase !== "leave" && phase !== "done") return;
    const root = document.querySelector<HTMLElement>(".sg");
    if (root) root.dataset.loaded = "";
  }, [phase]);

  // The columns roll up: the sheet is clipped to a staircase whose steps rise one after another,
  // played as one Web Animation of sampled frames, so it keeps time whatever the frame rate.
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sheet.current;
    if (phase !== "leave" || !el) return;
    const cols = window.matchMedia("(max-width: 820px)").matches ? 4 : 10;
    const total = LIFT.ms + (cols - 1) * LIFT.stagger;
    const steps = 48;
    const frames = Array.from({ length: steps + 1 }, (_, k) => {
      const now = (k / steps) * total;
      const pts = ["0% 0%", "100% 0%"];
      for (let i = cols - 1; i >= 0; i--) {
        const t = Math.min(1, Math.max(0, (now - i * LIFT.stagger) / LIFT.ms));
        const h = (100 * (1 - easeInOut(t))).toFixed(2);
        pts.push(
          `${((i + 1) * 100) / cols}% ${h}%`,
          `${(i * 100) / cols}% ${h}%`,
        );
      }
      return { clipPath: `polygon(${pts.join(",")})` };
    });
    const run = el.animate(frames, { duration: total, fill: "forwards" });
    run.finished.then(() => setPhase("done")).catch(() => {});
    return () => run.cancel();
  }, [phase]);

  // The lineup is laid out from the start; “shop” and “os” begin pushed together over its middle
  // (half its width each way) and slide out to their places at the split.
  const row = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = row.current;
    const word = el?.closest<HTMLElement>(".sgl-word");
    if (!el || !word) return;
    const fit = () =>
      word.style.setProperty(
        "--half",
        `${el.getBoundingClientRect().width / 2}px`,
      );
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const skip = () => setPhase((p) => (p === "leave" ? p : "leave"));

  if (phase === "done") return null;
  const [shop, os] = content.loader.word;

  return (
    <div
      ref={sheet}
      className="sgl"
      data-phase={phase}
      data-marks={flat ? "flat" : "3d"}
      onClick={skip}
      role="presentation"
    >
      <p className="sgl-word" aria-label="ShopOS">
        <span className="sgl-part" aria-hidden>
          {shop}
        </span>
        <span className="sgl-logos" aria-hidden>
          <span className="sgl-row" ref={row}>
            {marks.map((j, i) => {
              const away = Math.abs(i - (marks.length - 1) / 2);
              const style = {
                transitionDelay: `${120 + away * FROM_MIDDLE}ms`,
              };
              const wide = j.wide ? "" : undefined;
              if (flat && typeof j.flat !== "string")
                return (
                  <span
                    key={j.id}
                    className="sgl-mark sgl-glyph"
                    style={{ ...style, color: j.flat.colour }}
                  >
                    {j.flat.glyph}
                  </span>
                );
              return (
                // eslint-disable-next-line @next/next/no-img-element -- small cut-outs, sized by CSS
                <img
                  key={j.id}
                  className="sgl-mark"
                  data-wide={wide}
                  data-mono={j.id === "shopos" ? "" : undefined}
                  src={flat ? (j.flat as string) : j.src}
                  alt=""
                  style={style}
                />
              );
            })}
          </span>
        </span>
        <span className="sgl-part" aria-hidden>
          {os}
        </span>
      </p>
      <button
        type="button"
        className="sgl-skip"
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
      >
        {content.loader.skip}
      </button>
    </div>
  );
}
