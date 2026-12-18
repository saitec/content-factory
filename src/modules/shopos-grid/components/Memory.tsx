"use client";

import { useEffect, useRef, useState } from "react";

import { content } from "../content";
import { useProgress } from "./useProgress";

const t = content.memory;

/** The film (scripts/memory-stack.py): its last frame, its speed, and the frame each layer comes in on. */
const END = 140;
const FPS = 30;
/** How far through the scroll the film ends; the rest holds on the finished block. */
const HOLD = 0.94;
const IN = [0, 22, 42, 62, 84, 108];
/** The frame each layer has settled by, which its button scrolls to. */
const LANDED = [18, 38, 58, 78, 103, END];

/**
 * Memory (the Warehouse), after legora.com's second section. The screen is held while the page
 * scrolls, and the scroll plays a film: plates of glass drop onto each other, one for each thing we
 * know about a brand, then the work that comes out of them, and a clear cover closes over it all.
 * Down the side each layer opens as it lands and says its line; pressing one goes to it.
 */
export function Memory() {
  const film = useRef<HTMLVideoElement>(null);
  const want = useRef(0);
  const [src, setSrc] = useState<string>();
  const [still, setStill] = useState(false);
  const [now, setNow] = useState(0);

  const track = useProgress<HTMLDivElement>((p) => {
    const frame = Math.min(1, p / HOLD) * END;
    want.current = frame;
    setNow(IN.findLastIndex((f) => frame >= f));
  });

  // Fetched whole when it is a couple of screens away, so any frame is there the moment it is asked for.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let url: string | undefined;
    const stop = new AbortController();
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        const size = window.innerWidth < 700 ? "-phone" : "";
        fetch(`${t.film}${size}.mp4`, { signal: stop.signal })
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${r.status}`))))
          .then((b) => setSrc((url = URL.createObjectURL(b))))
          .catch(() => {
            if (!stop.signal.aborted) setStill(true);
          });
      },
      { rootMargin: "250% 0px" },
    );
    near.observe(el);
    return () => {
      near.disconnect();
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [track]);

  // The film follows the scroll, a little behind it, only while it is on screen.
  useEffect(() => {
    const v = film.current;
    if (!v || !src) return;
    const direct = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let at = -1;
    let shown = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (v.readyState < 1) return;
      at = at < 0 || direct ? want.current : at + (want.current - at) * 0.18;
      const f = Math.round(at);
      if (f !== shown && !v.seeking) {
        shown = f;
        v.currentTime = (f + 0.5) / FPS;
      }
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    seen.observe(v);
    // Phones only show a frame of a film that has been started once.
    v.play()
      .then(() => v.pause())
      .catch(() => {});
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [src]);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const run = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: top + (LANDED[i] / END) * HOLD * run,
      behavior: calm ? "auto" : "smooth",
    });
  };

  return (
    <section className="sgm" id="memory">
      <h2 className="sgm-title">{t.title}</h2>
      <div className="sgm-track" ref={track}>
        <div className="sgm-pin">
          {still ? (
            // eslint-disable-next-line @next/next/no-img-element -- the film's last frame, if it won't load
            <img className="sgm-film" src={`${t.film}.jpg`} alt="" />
          ) : (
            <video className="sgm-film" ref={film} src={src} muted playsInline preload="auto" aria-hidden tabIndex={-1} />
          )}
          <ol className="sgm-layers">
            {t.layers.map((l, i) => (
              <li key={l.name} data-now={i === now ? "" : undefined} data-in={i <= now ? "" : undefined}>
                <button type="button" onClick={() => go(i)} aria-current={i === now ? "step" : undefined}>
                  {l.name}
                  <i aria-hidden />
                </button>
                <div className="sgm-say">
                  <p>{l.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
