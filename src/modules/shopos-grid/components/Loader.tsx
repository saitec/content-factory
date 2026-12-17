"use client";

import { useLenis } from "lenis/react";
import { useEffect, useState } from "react";

import { content, jellies } from "../content";

type Phase = "word" | "split" | "leave" | "done";

/** When each phase starts, in ms from load. The logos rise in 70 ms apart once “shop” and “os” part. */
const AT = { split: 800, leave: 3200, done: 3900 };

/**
 * “shopos” is written, then “shop” and “os” move apart and the gummy logos of the
 * studios pop in between them, like the “me [candy] like” reference. Then the whole
 * screen lifts away to the intro. Skipped for reduced motion; a click skips it too.
 */
export function Loader() {
  const [phase, setPhase] = useState<Phase>("word");
  const lenis = useLenis();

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

  const skip = () => {
    setPhase("leave");
    setTimeout(() => setPhase("done"), AT.done - AT.leave);
  };

  if (phase === "done") return null;
  const [shop, os] = content.loader.word;

  return (
    <div className="sgl" data-phase={phase} onClick={skip} role="presentation">
      <p className="sgl-word" aria-label="ShopOS">
        <span className="sgl-part" aria-hidden>
          {shop}
        </span>
        <span className="sgl-logos" aria-hidden>
          <span className="sgl-row">
            {jellies.map((j, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- small cut-outs, sized by CSS
              <img
                key={j.id}
                className="sgl-jelly"
                data-wide={j.wide ? "" : undefined}
                src={j.src}
                alt=""
                style={{ transitionDelay: `${120 + i * 70}ms` }}
              />
            ))}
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
