"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { MASCOT_READY } from "./transition-mask";

/**
 * The home hero: a flock of identical sheep with one pink one in the middle. Scrolling pushes the camera
 * into the flock until it lands on the pink sheep's face, then swaps to a close-up from inside the flock.
 *
 * Both images are CGI stills (design/herdunherd-sheep). The swap is invisible because the point between
 * the pink sheep's eyes is pinned to the same spot on screen in both, at the same size: the flock zooms
 * until its face is RATIO × the close-up's, then the close-up fades in on top and carries on settling.
 */

/** The point between the pink sheep's eyes, as a fraction of each image, measured on the 5440px masters. */
const FOCUS = { x: 0.4992, y: 0.5049 };
const FOCUS_IN = { x: 0.4984, y: 0.415 };
/** The face is this many times bigger in the close-up: eye spacing 447px there, 133px in the flock. */
const RATIO = 3.361;
/** The close-up arrives this much over-scaled and settles to 1. */
const SETTLE = 1.15;
const ZOOM_CUT = RATIO * SETTLE;
const ASPECT = 16 / 9;

/** Scroll progress (0 to 1 through the section) where each line is on screen. */
const BEATS = [
  { key: "hero", from: -1, to: 0.08 },
  { key: "cue", from: -1, to: 0.03 },
  { key: "closer", from: 0.2, to: 0.44 },
  { key: "one", from: 0.74, to: 2 },
] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Point = { x: number; y: number };

/**
 * Size an image to cover the screen, then zoom it so its focus point lands on the screen point `at`.
 * Without `at`, the focus drifts from where it sits at rest toward the centre of the screen by `pull`.
 */
function place(img: HTMLElement, focus: Point, zoom: number, pull: number, at?: Point): Point {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dw = Math.max(W, H * ASPECT);
  const dh = dw / ASPECT;
  const fx = (W - dw) / 2 + focus.x * dw;
  const fy = (H - dh) / 2 + focus.y * dh;
  const cx = at ? at.x : fx + (W / 2 - fx) * pull;
  const cy = at ? at.y : fy + (H / 2 - fy) * pull;
  img.style.width = `${dw}px`;
  img.style.height = `${dh}px`;
  img.style.transform = `translate3d(${cx - focus.x * dw * zoom}px, ${cy - focus.y * dh * zoom}px, 0) scale(${zoom})`;
  return { x: cx, y: cy };
}

export function FlockDive() {
  const section = useRef<HTMLElement>(null);
  const flock = useRef<HTMLImageElement>(null);
  const inside = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = section.current!;
    const a = flock.current!;
    const b = inside.current!;
    const veil = el.querySelector<HTMLElement>(".dive-veil")!;
    const beats = BEATS.map((bt) => ({ ...bt, el: el.querySelector<HTMLElement>(`[data-beat="${bt.key}"]`)! }));

    let raf = 0;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));

      // .08 to .6: push into the flock until the pink sheep's face is the close-up's size × SETTLE.
      const d = ease(span(p, 0.08, 0.6));
      const zFlock = 1 + (ZOOM_CUT - 1) * d;
      const face = place(a, FOCUS, zFlock, d);
      // .5 to .6: the close-up fades in exactly on top. .6 to .85: it keeps pushing and settles.
      if (p < 0.6) place(b, FOCUS_IN, zFlock / RATIO, 0, face);
      else {
        const s = ease(span(p, 0.6, 0.85));
        place(b, FOCUS_IN, SETTLE - (SETTLE - 1) * s, 1 - s);
      }
      b.style.opacity = String(span(p, 0.5, 0.6));
      a.style.visibility = p > 0.62 ? "hidden" : "";
      veil.style.opacity = String(1 - span(p, 0.05, 0.2));
      for (const bt of beats) bt.el.classList.toggle("is-on", p >= bt.from && p < bt.to);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // The loader waits for [data-mascot]: lift it once both stills are decoded, so the first frames are sharp.
    let gone = false;
    Promise.all([a, b].map((img) => img.decode().catch(() => null))).then(() => {
      if (gone) return;
      ask();
      window.dispatchEvent(new Event(MASCOT_READY));
    });

    frame();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <section ref={section} className="dive" aria-labelledby="hu-hero">
      <div className="dive-stage" data-mascot>
        <Image
          ref={flock}
          src="/herdunherd/home/flock.jpg"
          alt="A huge flock of identical white sheep, and one pink one in the middle."
          width={4096}
          height={2304}
          sizes="400vw"
          loading="eager"
          fetchPriority="high"
          className="dive-img"
        />
        <Image
          ref={inside}
          src="/herdunherd/home/inside.jpg"
          alt="Up close inside the flock: the pink sheep looks straight at you."
          width={3840}
          height={2160}
          sizes="200vw"
          loading="eager"
          className="dive-img dive-inside"
        />
        <div className="dive-veil" aria-hidden="true" />

        <div className="beat beat-top is-on" data-beat="hero">
          <h1 id="hu-hero" className="mk">
            <span>A creative studio for a post-slop world.</span>
          </h1>
          <p className="mk sub">
            <span>Everyone&apos;s making the same thing now.</span>
          </p>
        </div>

        <div className="beat beat-top" data-beat="closer">
          <p className="mk big">
            <span>Look closer.</span>
          </p>
        </div>

        <div className="beat beat-low" data-beat="one">
          <h2 className="mk">
            <span>There&apos;s always one.</span>
          </h2>
          <p className="mk sub">
            <span>We make that one.</span>
          </p>
        </div>

        <div className="beat beat-cue is-on" data-beat="cue" aria-hidden="true">
          <p className="mk mono">
            <span>Scroll to find the one</span>
          </p>
        </div>
      </div>
    </section>
  );
}
