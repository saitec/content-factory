"use client";

import { useEffect, useRef, useState } from "react";

import { content } from "../content";
import { useProgress } from "./useProgress";

const t = content.memory;

/** The film (scripts/memory-stack.py): its last frame, its speed, and the frame each layer comes in on. */
const END = 148;
const FPS = 30;
/** How far through the scroll the film ends, then when the black grows out of it. */
const HOLD = 0.694;
const DARK = [0.735, 0.83];
const IN = [0, 20, 38, 56, 74, 92, 113];
/** The frame each layer has settled by, which its button scrolls to. */
const LANDED = [17, 35, 53, 71, 89, 107, END];

/**
 * Memory (the Warehouse), after legora.com's second section. The screen is held while the page
 * scrolls, and the scroll plays a film: six stitched felt cushions, made like the hero's patches,
 * drop onto each other, one for each thing we keep about a brand, then a black felt cover with OS
 * on it comes down over them all. Down the side each layer opens as it lands and says its line; pressing one goes to it. At the end a circle of black grows out of the stack until it is the page, which
 * is where the foot follows.
 */
export function Memory() {
  const film = useRef<HTMLVideoElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const want = useRef(0);
  const [src, setSrc] = useState<string>();
  const [still, setStill] = useState(false);
  const [now, setNow] = useState(0);

  const track = useProgress<HTMLDivElement>((p) => {
    const frame = Math.min(1, p / HOLD) * END;
    want.current = frame;
    setNow(IN.findLastIndex((f) => frame >= f));
    const k = Math.min(1, Math.max(0, (p - DARK[0]) / (DARK[1] - DARK[0])));
    pin.current?.toggleAttribute("data-dark", k > 0.06);
    const d = dark.current;
    if (!d) return;
    d.style.visibility = k > 0 ? "visible" : "hidden";
    d.style.setProperty("--k", (k * k).toFixed(4));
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
        <div className="sgm-pin" ref={pin}>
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
                  <i aria-hidden />
                  {l.name}
                </button>
                <div className="sgm-say">
                  <p>{l.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="sgm-dark" ref={dark} aria-hidden />
        </div>
      </div>
    </section>
  );
}
