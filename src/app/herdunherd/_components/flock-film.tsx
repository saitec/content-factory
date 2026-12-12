"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { MASCOT_READY } from "./transition-mask";

/**
 * The top of the home page: one unbroken CGI camera move, played by the scroll.
 *
 * The film (design/herdunherd-sheep/film) starts over a packed flock of white sheep, pushes in and
 * stops face to face with the one pink sheep. It is cut into still frames, and the scroll plays them
 * forward and back on a canvas, cross-fading between neighbours so the move stays smooth however fast
 * you scroll. Only two lines of copy sit on it: the hero, and the find. The rest of the story is in the
 * sections after it.
 */

/** Frames in each set, from public/herdunherd/home/film/{d,m}/NNN.jpg. d is 16:9, m a 9:16 centre cut. */
const FRAMES = 145;
const BASE = "/herdunherd/home/film";

/** Scroll progress (0 to 1 through the section) the film runs over. After it, a slow push-in on the one. */
const FILM_FROM = 0.02;
const FILM_TO = 0.8;

/** Where each line of copy is on screen: the hero going in, the find at the end. */
type Beat = { key: string; from: number; to: number };
const BEATS: Beat[] = [
  { key: "hero", from: -1, to: 0.1 },
  { key: "cue", from: -1, to: 0.04 },
  { key: "found", from: 0.72, to: 2 },
];

/** Where the pink sheep's face sits in the last frame, as a share of the frame. We push in around it. */
const FOCUS = { x: 0.5, y: 0.47 };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const pad = (n: number) => String(n + 1).padStart(3, "0");

export function FlockFilm() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = section.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d", { alpha: false });
    if (!root || !cv || !ctx) return;

    let disposed = false;
    const ready = () => window.dispatchEvent(new Event(MASCOT_READY));
    const beats = BEATS.map((b) => ({ ...b, el: root.querySelector<HTMLElement>(`[data-beat="${b.key}"]`) }));

    const progress = () => {
      const r = root.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    // Tall screens get the 9:16 centre cut, so the frames are no bigger than they need to be.
    const set = window.matchMedia("(max-aspect-ratio: 4/5)").matches ? "m" : "d";
    const frames: (HTMLImageElement | null)[] = Array(FRAMES).fill(null);
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.src = `${BASE}/${set}/${pad(i)}.jpg`;
        img
          .decode()
          .then(() => {
            if (!disposed) frames[i] = img;
          })
          .catch(() => null)
          .finally(resolve);
      });

    // Load coarse to fine: every 16th frame first, so any scroll position has something close by,
    // then fill in the gaps. A few at a time, so the first ones arrive quickly.
    const order: number[] = [];
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
    if (!order.includes(FRAMES - 1)) order.splice(1, 0, FRAMES - 1);
    const pump = async () => {
      while (order.length && !disposed) await load(order.shift()!);
    };

    /** The closest loaded frame at or below i, and at or above it. */
    const near = (i: number, dir: 1 | -1) => {
      for (let j = i; j >= 0 && j < FRAMES; j += dir) if (frames[j]) return j;
      return -1;
    };

    let W = 0;
    let H = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = "high";
      drawn = -1;
    };

    /** Draw a frame to cover the canvas, pushed in by zoom around FOCUS. */
    const paint = (img: HTMLImageElement, zoom: number) => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const s1 = Math.max(W / iw, H / ih);
      const fx = (W - iw * s1) / 2 + FOCUS.x * iw * s1;
      const fy = (H - ih * s1) / 2 + FOCUS.y * ih * s1;
      const s = s1 * zoom;
      ctx.drawImage(img, fx - FOCUS.x * iw * s, fy - FOCUS.y * ih * s, iw * s, ih * s);
    };

    let cur = 0;
    let drawn = -1;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const copy = (p: number) => {
      for (const b of beats) b.el?.classList.toggle("is-on", p >= b.from && p < b.to);
    };

    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = progress();
      copy(p);

      // Ease toward the frame the scroll asks for, so a flick of the wheel still plays as a move.
      const goal = span(p, FILM_FROM, FILM_TO) * (FRAMES - 1);
      cur += (goal - cur) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - cur) < 0.002) cur = goal;

      // After the film: a slow push-in on the pink sheep while the find line holds.
      const zoom = 1 + 0.08 * smooth(span(p, FILM_TO, 1));
      const key = cur * 1e4 + zoom * 1e3 + W + H;
      if (key === drawn) return;

      const a = near(Math.floor(cur), -1);
      const b = near(Math.ceil(cur), 1);
      if (a < 0 && b < 0) return;
      drawn = key;
      ctx.globalAlpha = 1;
      paint(frames[a >= 0 ? a : b]!, zoom);
      // Cross-fade into the next frame by how far between them we are.
      if (a >= 0 && b > a) {
        ctx.globalAlpha = (cur - a) / (b - a);
        paint(frames[b]!, zoom);
        ctx.globalAlpha = 1;
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    window.addEventListener("resize", resize);

    (async () => {
      resize();
      // The first frame, then lift the loader; the rest stream in behind it.
      cur = span(progress(), FILM_FROM, FILM_TO) * (FRAMES - 1);
      const first = Math.round(cur);
      await load(first);
      order.splice(order.indexOf(first), 1);
      if (disposed) return;
      root.classList.add("is-live");
      io.observe(root);
      frame(performance.now());
      ready();
      for (let k = 0; k < 4; k++) void pump();
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section ref={section} className="scene" aria-labelledby="hu-hero">
      <div className="scene-stage">
        <Image
          src={`${BASE}/poster.jpg`}
          alt=""
          fill
          sizes="100vw"
          preload
          className="scene-poster"
        />
        <canvas ref={canvas} className="scene-canvas" data-mascot aria-hidden="true" />
        <div className="veil veil-top" aria-hidden="true" />

        <div className="beat at-top is-on" data-beat="hero">
          <h1 id="hu-hero" className="hero-lines" aria-label="A creative studio for a post-slop world.">
            <span className="mk" aria-hidden="true">
              <span>A creative studio</span>
            </span>
            <span className="mk" aria-hidden="true">
              <span>for a post-slop world.</span>
            </span>
          </h1>
          <p className="mk sub">
            <span>Everyone&apos;s making the same thing now.</span>
          </p>
        </div>
        <div className="beat at-foot is-on" data-beat="cue" aria-hidden="true">
          <p className="mk mono cue">
            <span>Scroll to find the one</span>
          </p>
        </div>

        <div className="beat at-top" data-beat="found">
          <h2 className="hero-lines" aria-label="There's always one. We make that one.">
            <span className="mk" aria-hidden="true">
              <span>There&apos;s always one.</span>
            </span>
            <span className="mk" aria-hidden="true">
              <span>
                We make <em className="pink">that one.</em>
              </span>
            </span>
          </h2>
        </div>
      </div>
    </section>
  );
}
