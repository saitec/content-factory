"use client";

import { useLenis } from "lenis/react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { content, marks } from "../content";

type Phase = "word" | "split" | "leave" | "done";

/**
 * When each phase starts, in ms from load. The logos pop in 45 ms apart once “shop” and “os”
 * part and are settled by about 1.6 s; the lineup holds for a beat, then the white drops away
 * in columns (0.8 s each, 50 ms apart, after Herd Unherd's page transition) onto the hero.
 */
const AT = { split: 450, leave: 2250, done: 3600 };
/** Columns of the white sheet (four show on phones). */
const COLUMNS = 10;

/** ?loader=3d shows the glossy 3D marks in place of the flat logos. Read after hydration. */
const noop = () => () => {};
const wants3d = () =>
  new URLSearchParams(window.location.search).get("loader") === "3d";

/**
 * “shopos” is written, then “shop” and “os” move apart and the studios' logos pop in
 * between them, after the “me [candy] like” reference. After a beat the word goes and the
 * white sheet drops away to the bottom in ten columns, one after another from left to right,
 * as Herd Unherd's pages change (the root gets data-loaded, which the hero keys its entrance
 * on). Skipped for reduced motion; a click skips it. The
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
      setTimeout(() => setPhase("done"), AT.done * k),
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

  const skip = () => {
    setPhase("leave");
    setTimeout(() => setPhase("done"), AT.done - AT.leave);
  };

  if (phase === "done") return null;
  const [shop, os] = content.loader.word;

  return (
    <div
      className="sgl"
      data-phase={phase}
      data-marks={flat ? "flat" : "3d"}
      onClick={skip}
      role="presentation"
    >
      <span className="sgl-cols" aria-hidden>
        {Array.from({ length: COLUMNS }, (_, i) => (
          <i key={i} style={{ transitionDelay: `${i * 50}ms` }} />
        ))}
      </span>
      <p className="sgl-word" aria-label="ShopOS">
        <span className="sgl-part" aria-hidden>
          {shop}
        </span>
        <span className="sgl-logos" aria-hidden>
          <span className="sgl-row">
            {marks.map((j, i) => {
              const style = { transitionDelay: `${60 + i * 45}ms` };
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
