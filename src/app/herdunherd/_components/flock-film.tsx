"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { services, why } from "../_content/site";
import { connectHref } from "./paths";
import { MASCOT_READY } from "./transition-mask";

/**
 * The whole home page in one scroll, over one unbroken CGI camera move.
 *
 * The film (design/herdunherd-sheep/film) starts over a packed flock of white sheep, searches across
 * it, slips in between them and stops face to face with the one pink sheep. It is cut into still
 * frames, and the scroll plays them forward and back on a canvas, cross-fading between neighbours so
 * the move stays smooth however fast you scroll. Once we've found the one, the camera keeps a slow
 * push-in while the copy says what makes it different, then what we make.
 */

/** Frames in each set, from public/herdunherd/home/film/{d,m}/NNN.jpg. d is 16:9, m a 9:16 centre cut. */
const FRAMES = 145;
const BASE = "/herdunherd/home/film";

/** Scroll progress (0 to 1 through the section) the film runs over. After it, we hold on the pink sheep. */
const FILM_FROM = 0.03;
const FILM_TO = 0.56;

/** Where each piece of copy is on screen. Find the one first, then why it's different, then what we make. */
type Beat = { key: string; from: number; to: number };
const WHY_AT = 0.6;
const WHY_STEP = 0.046;
const SVC_AT = 0.86;
const SVC_STEP = 0.024;
const BEATS: Beat[] = [
  { key: "hero", from: -1, to: 0.035 },
  { key: "cue", from: -1, to: 0.02 },
  { key: "feed", from: 0.07, to: 0.17 },
  { key: "closer", from: 0.24, to: 0.35 },
  { key: "one", from: 0.46, to: 0.57 },
  ...why.map((_, i) => ({ key: `why-${i}`, from: WHY_AT + i * WHY_STEP, to: WHY_AT + i * WHY_STEP + 0.04 })),
  { key: "make", from: 0.83, to: 2 },
  ...services.map((_, i) => ({ key: `svc-${i}`, from: SVC_AT + i * SVC_STEP, to: 2 })),
  { key: "talk", from: 0.96, to: 2 },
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
    const veilLow = root.querySelector<HTMLElement>(".veil-low")!;
    const veilSide = root.querySelector<HTMLElement>(".veil-side")!;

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

    /** Draw a frame to cover the canvas, pushed in by zoom around FOCUS and slid by (sx, sy). */
    const paint = (img: HTMLImageElement, zoom: number, sx: number, sy: number) => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const s1 = Math.max(W / iw, H / ih);
      const fx = (W - iw * s1) / 2 + FOCUS.x * iw * s1;
      const fy = (H - ih * s1) / 2 + FOCUS.y * ih * s1;
      const s = s1 * zoom;
      ctx.drawImage(img, fx - FOCUS.x * iw * s + sx, fy - FOCUS.y * ih * s + sy, iw * s, ih * s);
    };

    let cur = 0;
    let drawn = -1;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const copy = (p: number) => {
      for (const b of beats) b.el?.classList.toggle("is-on", p >= b.from && p < b.to);
      veilLow.style.opacity = String(span(p, 0.58, 0.61) * (1 - span(p, 0.8, 0.83)));
      veilSide.style.opacity = String(span(p, 0.82, 0.86));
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

      // After the film: a slow push-in on the pink sheep, then it slides clear of the services copy.
      const hold = span(p, FILM_TO, 1);
      const zoom = 1 + 0.1 * smooth(hold);
      const slide = smooth(span(p, 0.82, 0.88));
      const tall = W / H < 0.8;
      const sx = tall ? 0 : W * 0.2 * slide;
      const sy = tall ? -H * 0.2 * slide : 0;
      const key = cur * 1e4 + zoom * 1e3 + slide * 1e2 + W + H;
      if (key === drawn) return;

      const a = near(Math.floor(cur), -1);
      const b = near(Math.ceil(cur), 1);
      if (a < 0 && b < 0) return;
      drawn = key;
      ctx.globalAlpha = 1;
      paint(frames[a >= 0 ? a : b]!, zoom, sx, sy);
      // Cross-fade into the next frame by how far between them we are.
      if (a >= 0 && b > a) {
        ctx.globalAlpha = (cur - a) / (b - a);
        paint(frames[b]!, zoom, sx, sy);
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
        <div className="veil veil-low" aria-hidden="true" />
        <div className="veil veil-side" aria-hidden="true" />

        <div className="beat at-top is-on" data-beat="hero">
          <h1 id="hu-hero" className="mk">
            <span>A creative studio for a post-slop world.</span>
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

        <div className="beat at-top" data-beat="feed">
          <h2 className="mk">
            <span>The feed is full of sheep.</span>
          </h2>
          <p className="mk sub">
            <span>AI made content cheap, so now it all looks the same.</span>
          </p>
        </div>
        <div className="beat at-top" data-beat="closer">
          <p className="mk big">
            <span>Look closer.</span>
          </p>
        </div>
        <div className="beat at-top" data-beat="one">
          <p className="mk big">
            <span>There&apos;s always one.</span>
          </p>
        </div>

        <h2 className="sr-only">What makes it the one</h2>
        {why.map((w, i) => (
          <div key={w.name} className="beat at-card" data-beat={`why-${i}`}>
            <p className="mk mono kicker">
              <span>
                What makes it the one · {String(i + 1).padStart(2, "0")}/{String(why.length).padStart(2, "0")}
              </span>
            </p>
            <h3 className="mk">
              <span>{w.name}</span>
            </h3>
            <p className="mk line">
              <span>{w.line}</span>
            </p>
          </div>
        ))}

        <div className="beat at-side" data-beat="make">
          <p className="mk mono kicker">
            <span>What we do</span>
          </p>
          <h2 className="mk">
            <span>We make that one.</span>
          </h2>
          <ol className="svc-list">
            {services.map((sv, i) => (
              <li key={sv.n} className="beat-item" data-beat={`svc-${i}`} style={{ "--k": i } as CSSProperties}>
                <span className="mk">
                  <span>
                    <b>{sv.title}</b>
                    <em>{sv.short}</em>
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className="beat-item" data-beat="talk">
            <span className="mk">
              <Link href={connectHref} className="talk-link">
                Talk to us →
              </Link>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
