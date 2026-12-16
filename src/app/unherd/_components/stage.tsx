"use client";

import { useEffect, useRef } from "react";
import { brand, inviteHref } from "../_brand";

/**
 * The top of the page: the elephant film played by the scroll, with hape-style light streaks and glowing
 * specks drifting round it in 3D, and three blocks of copy that take turns at the sides.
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

/** A streak of light: a bar in 3D around the elephant, and a speck: a glowing dot. */
type Streak = { x: number; y: number; z: number; len: number; tilt: number; spin: number; w: number };
type Speck = { x: number; y: number; z: number; r: number; tw: number };

function makeLights(seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const streaks: Streak[] = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + rnd() * 0.6;
    const r = 2.3 + rnd() * 1.3;
    return { x: Math.cos(a) * r, y: -1 + rnd() * 2, z: Math.sin(a) * r, len: 0.5 + rnd() * 0.9, tilt: -1.2 + rnd() * 2.4, spin: (rnd() - 0.5) * 0.6, w: 3 + rnd() * 5 };
  });
  const specks: Speck[] = Array.from({ length: 90 }, () => ({ x: (rnd() - 0.5) * 9, y: (rnd() - 0.5) * 5, z: (rnd() - 0.5) * 9, r: 0.6 + rnd() * 1.8, tw: rnd() * 6.28 }));
  return { streaks, specks };
}

export function Stage() {
  const root = useRef<HTMLElement>(null);
  const film = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = film.current;
    const lc = light.current;
    const ctx = cv?.getContext("2d", { alpha: false });
    const lx = lc?.getContext("2d");
    if (!el || !cv || !lc || !ctx || !lx) return;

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
      for (const c of [cv, lc]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

    const { streaks, specks } = makeLights();

    /** Draw the lights for a camera turned `yaw` round the elephant, at time t (seconds). */
    const drawLights = (yaw: number, t: number, lit: number) => {
      lx.clearRect(0, 0, W, H);
      const f = Math.min(W, H) * 0.9;
      const cx = W / 2;
      const cy = H * 0.48;
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const project = (x: number, y: number, z: number) => {
        const rx = x * cos - z * sin;
        const rz = x * sin + z * cos + 4.2;
        if (rz < 0.3) return null;
        return { x: cx + (rx * f) / rz, y: cy + (y * f) / rz, k: f / rz };
      };

      lx.globalCompositeOperation = "lighter";
      for (const p of specks) {
        const q = project(p.x, p.y + Math.sin(t * 0.3 + p.tw) * 0.08, p.z);
        if (!q) continue;
        const a = (0.25 + 0.35 * Math.sin(t * 1.3 + p.tw) ** 2) * (0.35 + 0.65 * lit);
        const r = p.r * q.k * 0.006 + 0.4;
        const g = lx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 4);
        g.addColorStop(0, `rgba(255,214,200,${a})`);
        g.addColorStop(1, "rgba(255,120,100,0)");
        lx.fillStyle = g;
        lx.beginPath();
        lx.arc(q.x, q.y, r * 4, 0, 6.283);
        lx.fill();
      }

      for (const s of streaks) {
        const tilt = s.tilt + (still ? 0 : t * s.spin * 0.15);
        const dx = Math.cos(tilt) * s.len * 0.5;
        const dy = Math.sin(tilt) * s.len * 0.5;
        const bob = still ? 0 : Math.sin(t * 0.4 + s.x) * 0.06;
        const a = project(s.x - dx, s.y - dy + bob, s.z);
        const b = project(s.x + dx, s.y + dy + bob, s.z);
        if (!a || !b) continue;
        // Keep the middle clear: streaks fade out as they cross the column the elephant stands in.
        const mid = Math.abs((a.x + b.x) / 2 - cx) / W;
        const keep = clamp((mid - 0.12) / 0.12);
        if (keep <= 0) continue;
        const w = s.w * ((a.k + b.k) / 2) * 0.003;
        lx.lineCap = "round";
        lx.shadowColor = "rgba(255,150,140,0.9)";
        lx.shadowBlur = w * 6;
        lx.strokeStyle = `rgba(255,235,230,${(0.5 + 0.45 * lit) * keep})`;
        lx.lineWidth = w;
        lx.beginPath();
        lx.moveTo(a.x, a.y);
        lx.lineTo(b.x, b.y);
        lx.stroke();
        lx.shadowBlur = 0;
      }
      lx.globalCompositeOperation = "source-over";
    };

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
      drawLights(-0.9 + p * 1.8, (performance.now() - t0) / 1000, lit);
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
