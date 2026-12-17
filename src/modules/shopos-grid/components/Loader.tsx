"use client";

import { useLenis } from "lenis/react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { content, marks } from "../content";

type Phase = "word" | "split" | "leave" | "done";

/**
 * When each phase starts, in ms from load. The logos rise in 70 ms apart once “shop” and “os”
 * part and are settled by about 2.4 s; the lineup then holds for a second before the screen
 * lifts away and the hero rises in from the bottom.
 */
const AT = { split: 800, leave: 3450, done: 4300 };

/** ?loader=2d shows the plain flat logos in place of the 3D marks. Read after hydration. */
const noop = () => () => {};
const wantsFlat = () =>
  new URLSearchParams(window.location.search).get("loader") === "2d";

/**
 * “shopos” is written, then “shop” and “os” move apart and the 3D marks of the
 * studios rise in between them, after the “me [candy] like” reference. After a beat the
 * screen lifts away, quickly, and the hero comes up from the bottom (the root gets data-loaded,
 * which the hero and the nav key their entrance on). Skipped for reduced motion; a click skips
 * it. With ?loader=2d the marks are the plain flat logos.
 */
export function Loader() {
  const [phase, setPhase] = useState<Phase>("word");
  const lenis = useLenis();
  const flat = useSyncExternalStore(noop, wantsFlat, () => false);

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

  // Let the hero and the nav start rising as the loader lifts.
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
      <p className="sgl-word" aria-label="ShopOS">
        <span className="sgl-part" aria-hidden>
          {shop}
        </span>
        <span className="sgl-logos" aria-hidden>
          <span className="sgl-row">
            {marks.map((j, i) => {
              const style = { transitionDelay: `${120 + i * 70}ms` };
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
