"use client";

import { useEffect, useRef } from "react";
import { brand, inviteHref } from "../_brand";
import { createLights } from "./lights";

/**
 * The top of the page: the elephant film played by the scroll, with light tubes and bokeh round it in 3D
 * (lights.ts, moving with the film's camera), and three blocks of copy that take turns at the sides.
 *
 * The film is cut into still frames (public/unherd/film/{d,m}/NNN.webp; d is 16:9, m a 9:16 centre cut).
 * The scroll draws them on a canvas, blending neighbours so it stays smooth however fast you scroll.
 * Loading progress goes out as a "unherd:progress" event for the loader.
 */
export const FRAMES = 145;
const BASE = "/unherd/film";

/** Where each block of copy is on screen, as scroll progress through the stage. */
const BEATS = [
  { key: "a", from: 0.06, to: 0.3 },
  { key: "b", from: 0.36, to: 0.62 },
  { key: "c", from: 0.68, to: 2 },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad = (n: number) => String(n + 1).padStart(3, "0");

export function Stage() {
  const root = useRef<HTMLElement>(null);
  const film = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = film.current;
    const lc = light.current;
    const ctx = cv?.getContext("2d", { alpha: false });
    if (!el || !cv || !lc || !ctx) return;

    let disposed = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const beats = BEATS.map((b) => ({ ...b, el: el.querySelector<HTMLElement>(`[data-beat="${b.key}"]`) }));

    const progress = () => {
      const r = el.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    // The film frames, loaded coarse to fine so any scroll position soon has something close by.
    const set = window.matchMedia("(max-aspect-ratio: 4/5)").matches ? "m" : "d";
    const frames: (HTMLImageElement | null)[] = Array(FRAMES).fill(null);
    let loaded = 0;
    const tell = () => window.dispatchEvent(new CustomEvent("unherd:progress", { detail: loaded / FRAMES }));
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.src = `${BASE}/${set}/${pad(i)}.webp`;
        img
          .decode()
          .then(() => {
            if (!disposed) frames[i] = img;
          })
          .catch(() => null)
          .finally(() => {
            loaded++;
            tell();
            resolve();
          });
      });
    const order: number[] = [];
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
    const pump = async () => {
      while (order.length && !disposed) await load(order.shift()!);
    };
    void Promise.all([pump(), pump(), pump()]);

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
      lights.resize(W, H, dpr);
      ctx.imageSmoothingQuality = "high";
    };

    const cover = (img: HTMLImageElement, alpha: number) => {
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      ctx.globalAlpha = 1;
    };

    const lights = createLights(lc, still);

    // The lights lean a touch toward the pointer, so the space feels deep.
    const look: [number, number] = [0, 0];
    const aim: [number, number] = [0, 0];
    const onPointer = (e: PointerEvent) => {
      aim[0] = (e.clientX / window.innerWidth) * 2 - 1;
      aim[1] = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

    let cur = progress();
    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    let last = t0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (!visible || !W) return;
      const goal = progress();
      // Eased by time, not by frame, so a slow frame rate can't leave the film behind the scroll.
      cur += (goal - cur) * (still ? 1 : 1 - Math.exp(-dt * 9));
      const p = cur;

      const at = clamp(p / 0.9) * (FRAMES - 1);
      const i = Math.floor(at);
      const lo = near(i, -1);
      const hi = near(Math.min(FRAMES - 1, i + 1), 1);
      ctx.fillStyle = "#1a0405";
      ctx.fillRect(0, 0, W, H);
      if (lo >= 0) cover(frames[lo]!, 1);
      if (hi >= 0 && hi !== lo && lo >= 0) cover(frames[hi]!, clamp((at - lo) / Math.max(1, hi - lo)));
      else if (lo < 0 && hi >= 0) cover(frames[hi]!, 1);

      const lit = clamp(p / 0.3);
      el.style.setProperty("--lit", lit.toFixed(3));
      const k = 1 - Math.exp(-dt * 4);
      look[0] += (aim[0] - look[0]) * k;
      look[1] += (aim[1] - look[1]) * k;
      lights.draw(clamp(p / 0.9), (now - t0) / 1000, lit, look);
      for (const b of beats) b.el?.classList.toggle("is-on", p >= b.from && p < b.to);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <section ref={root} className="stage" id="studio" aria-label={`${brand.name}, a creative studio`}>
      <div className="stage-pin">
        <canvas ref={film} className="stage-film" aria-hidden />
        <div className="stage-dark" aria-hidden />
        <canvas ref={light} className="stage-light" aria-hidden />

        <div className="beat beat-right" data-beat="a">
          <p className="kick">• • •</p>
          <h1 className="h">
            The one in
            <br />
            every herd
          </h1>
          <p className="para">A creative studio for a post-slop world. Films, shoots and campaigns that don&apos;t look like anyone else&apos;s.</p>
        </div>

        <div className="beat beat-left" data-beat="b">
          <p className="kick">01/</p>
          <h2 className="h">
            Made to
            <br />
            stand out
          </h2>
          <p className="para">Everyone&apos;s making the same thing now. We make the other thing: next-generation creative systems, steered by people with taste.</p>
        </div>

        <div className="beat beat-right" data-beat="c">
          <p className="kick">02/</p>
          <h2 className="h">
            By invite
            <br />
            only
          </h2>
          <p className="para">{brand.inviteLine}</p>
          <a className="btn" href={inviteHref}>
            Request invite <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
