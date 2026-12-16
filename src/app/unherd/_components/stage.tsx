"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { brand } from "../_brand";
import { Footer } from "./footer";
import { createFilm, type Layer } from "./film";
import { createLights } from "./lights";
import { createPager } from "./pager";

/**
 * The top of the page. When the page appears a short film plays on its own: from behind the elephant's
 * head, round to his face, and into his first steps toward you. Its last frame is the first frame of a
 * looping video of the same walk, so the loop takes over on a matched frame and he keeps walking for as
 * long as you stay. The scroll moves only the camera, pulling back from his face to the full figure and
 * sliding him aside for the copy. Light tubes and bokeh hang round him in 3D (lights.ts, moving with the
 * same camera), and four two-line headlines take turns at the sides. One scroll moves on one headline (pager.ts).
 *
 * The film is still frames (public/unherd/film/{d,m}/NNN.webp; d is 16:9, m a 9:16 centre cut of it).
 * The walk is public/unherd/film/walk.mp4 (walk-m.mp4 on phones), a tall 9:16 video, so a close crop of it
 * stays sharp. If the video can't play, or motion is reduced, the film's last frame stands in for it.
 * Loading progress goes out as a "unherd:progress" event for the loader.
 */
export const FRAMES = 145;
const BASE = "/unherd/film";
const LAST = FRAMES - 1;
/** The film's own speed, which is also the walk's. */
const FPS = 24;

/**
 * The four headlines. at: where the scroll comes to rest for each, as progress through the stage; from and
 * to: the stretch over which it shows. side: where it sits (1 right, -1 left); the camera slides the
 * elephant the other way.
 */
const BEATS = [
  { key: "a", at: 0, from: -1, to: 0.17, side: 1 },
  { key: "b", at: 0.34, from: 0.2, to: 0.5, side: -1 },
  { key: "c", at: 0.67, from: 0.53, to: 0.84, side: 1 },
  { key: "d", at: 1, from: 0.87, to: 2, side: -1 },
];

/**
 * The film has two parts. Up to TURN_END the camera comes round to his face: that plays TURN_SPEED times
 * faster than it was shot, easing back to true speed over the last EASE_OVER frames. From there to the last
 * frame he walks toward you at true speed, because the loop that follows walks at that speed too.
 */
const TURN_END = 112;
const TURN_SPEED = 1.5;
const EASE_OVER = 22;
/** Share of the whole film that is the turn. The lights' camera reads the film in these terms. */
const INTRO_AT = TURN_END / LAST;
/** How long the loop takes to fade in over the film's last frame. The two frames match, so it is short. */
const DISSOLVE_S = 0.25;

/**
 * His sunglasses in every frame from TURN_END to the last: [centre x, centre y, width] in the 16:9 frame's
 * pixels (1600 x 900), measured from the frames and smoothed. The camera holds on to them, so that while
 * the film's own camera backs away from him, ours stays close and the film ends where the loop begins.
 */
const TRACK: [number, number, number][] = [
  [696.2, 251.0, 167.7], [702.8, 248.0, 168.5], [709.9, 244.5, 168.7], [717.7, 240.3, 168.5], [725.4, 236.0, 168.3], [733.5, 231.5, 167.1],
  [742.0, 227.0, 165.2], [749.8, 223.5, 163.6], [757.9, 220.0, 161.6], [764.8, 217.2, 159.7], [771.9, 214.5, 157.8], [778.8, 211.6, 155.6],
  [785.2, 208.5, 153.5], [791.3, 204.9, 151.0], [796.9, 201.0, 148.4], [801.7, 196.7, 145.6], [805.3, 192.2, 142.2], [807.5, 187.5, 138.9],
  [808.3, 182.6, 135.1], [807.7, 177.4, 130.9], [805.7, 171.8, 126.7], [802.3, 166.1, 122.3], [797.6, 160.7, 118.0], [791.1, 156.3, 113.9],
  [783.2, 153.2, 110.2], [774.3, 151.2, 107.0], [765.4, 149.8, 104.2], [757.3, 148.7, 102.0], [750.7, 146.9, 100.0], [745.6, 144.2, 97.9],
  [741.9, 140.9, 96.0], [739.4, 137.0, 94.2], [738.2, 132.5, 92.6],
];
/** Frame sizes per set, and how the 9:16 set's pixels relate to the 16:9 set's: x * k - dx, y * k. */
const SIZE = { d: { w: 1600, h: 900, k: 1, dx: 0 }, m: { w: 608, h: 1080, k: 1.2, dx: 656 } };
/** The loop's picture is this strip of the film's last 16:9 frame: from x, this wide, full height. */
const LOOP_BOX = { x: 544.7, w: 506.2 };
const LOOP = { d: `${BASE}/walk.mp4`, m: `${BASE}/walk-m.mp4` };

/** How much the turn's frames are enlarged over filling the screen once he faces you. */
const FACING_ZOOM = 1.08;
/** At rest, before any scroll, his head is this much smaller than when he first faces you. */
const REST = 0.85;
/** Where the middle of his head is across the loop's picture; at rest that point sits mid-screen. */
const HEAD_X = 0.44;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (x: number) => x * x * (3 - 2 * x);
const pad = (n: number) => String(n + 1).padStart(3, "0");

export function Stage() {
  const root = useRef<HTMLElement>(null);
  const filmCanvas = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLCanvasElement>(null);
  const pinned = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = filmCanvas.current;
    const lc = light.current;
    const pin = pinned.current;
    if (!el || !cv || !lc || !pin) return;

    let disposed = false;
    const html = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const beats = BEATS.map((b) => ({ ...b, el: el.querySelector<HTMLElement>(`[data-beat="${b.key}"]`) }));
    const film = createFilm(cv);
    const lights = createLights(lc, still);
    const unpage = createPager(el, pin, BEATS.map((b) => b.at));

    const progress = () => {
      const r = el.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    // The film frames, loaded coarse to fine so any scroll position soon has something close by.
    const set = window.matchMedia("(max-aspect-ratio: 4/5)").matches ? "m" : "d";
    const shots: (HTMLImageElement | null)[] = Array(FRAMES).fill(null);
    let loaded = 0;
    const tell = () => window.dispatchEvent(new CustomEvent("unherd:progress", { detail: loaded / FRAMES }));
    const fetchImage = (src: string) => {
      const img = new window.Image();
      img.src = src;
      return img.decode().then(() => img);
    };
    const load = (i: number) =>
      fetchImage(`${BASE}/${set}/${pad(i)}.webp`)
        .then((img) => {
          if (!disposed) shots[i] = img;
        })
        .catch(() => null)
        .finally(() => {
          loaded++;
          tell();
        });
    const order: number[] = [];
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
    const pump = async () => {
      while (order.length && !disposed) await load(order.shift()!);
    };
    void Promise.all([pump(), pump(), pump()]);

    const near = (i: number, dir: 1 | -1) => {
      for (let j = i; j >= 0 && j < FRAMES; j += dir) if (shots[j]) return j;
      return -1;
    };

    let W = 0;
    let H = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      film.resize(W, H, dpr);
      lights.resize(W, H, dpr);
    };

    // Nothing follows the pointer: only the scroll moves the camera.
    const look: [number, number] = [0, 0];

    // The loop waits on its first frame until the film reaches its last, then plays from there.
    const walk = document.createElement("video");
    walk.muted = true;
    walk.loop = true;
    walk.playsInline = true;
    walk.preload = "auto";
    walk.src = LOOP[set];
    const play = () => void walk.play().catch(() => null);
    let handed = false;
    /** How far the loop has taken over from the film's last frame, 0 to 1. */
    let mix = 0;

    const size = SIZE[set];
    const track = TRACK.map(([x, y, w]) => [x * size.k - size.dx, y * size.k, w * size.k]);
    const T0 = track[0];
    const TL = track[track.length - 1];
    const box = { x: LOOP_BOX.x * size.k - size.dx, w: LOOP_BOX.w * size.k };
    /** His sunglasses in the loop's first frame, as shares of its width and height; and their width. */
    const at = [(TL[0] - box.x) / box.w, TL[1] / size.h];
    const wide = TL[2] / size.h;
    const tracked = (f: number) => {
      const k = clamp(f - TURN_END, 0, track.length - 1);
      const i = Math.min(track.length - 2, Math.floor(k));
      return track[i].map((v, n) => v + (track[i + 1][n] - v) * (k - i));
    };

    let cur = progress();
    // The film waits for the loader to leave, then runs on the clock.
    let startAt = -1;
    let frame = still ? LAST : 0;
    let side = 0;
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
      // Eased by time, not by frame, so a slow frame rate can't leave the camera behind the scroll.
      cur += (progress() - cur) * (still ? 1 : 1 - Math.exp(-dt * 8));
      const p = cur;

      if (!still && startAt < 0 && !html.classList.contains("un-loading")) startAt = now + 250;
      if (startAt > 0 && now > startAt && frame < LAST) {
        const speed =
          frame < TURN_END - EASE_OVER ? TURN_SPEED : TURN_SPEED + (1 - TURN_SPEED) * clamp((frame - (TURN_END - EASE_OVER)) / EASE_OVER);
        // It gathers speed over the first half second; if you scroll before it ends, it hurries to the end.
        frame = Math.min(LAST, frame + FPS * speed * smooth(clamp((now - startAt) / 500)) * (p > 0.02 ? 4 : 1) * dt);
      }
      const turn = clamp(frame / TURN_END);
      const tail = clamp((frame - TURN_END) / (LAST - TURN_END));

      if (!still && frame >= LAST && !handed) {
        handed = true;
        play();
      }
      if (handed && walk.readyState >= 2 && !walk.paused && walk.currentTime > 0.02) mix = clamp(mix + dt / DISSOLVE_S);

      // Slide the elephant away from the side the copy is on (on phones the copy sits below, so it stays put).
      const beat = beats.find((b) => p >= b.from && p < b.to);
      side += ((beat && turn > 0.6 && W > 760 ? beat.side : 0) - side) * (still ? 1 : 1 - Math.exp(-dt * 2.2));
      el.style.setProperty("--side", side.toFixed(3));
      const slide = side * W * 0.24;
      const pull = clamp(p);

      // The camera, given as where his sunglasses are on screen and how wide they are.
      // While he turns: the frame fills the screen, a little enlarged, easing out as he comes round.
      const cover = Math.max(W / size.w, H / size.h) * FACING_ZOOM;
      const x0 = (W - size.w * cover) / 2 + T0[0] * cover - slide;
      const y0 = (H - size.h * cover) * 0.3 + T0[1] * cover;
      const g0 = T0[2] * cover * (1.11 - 0.11 * smooth(turn));
      // Once he walks: the loop's picture hangs from the top of the screen, his head mid-screen, and the
      // scroll shrinks it from close on his face until the whole figure fits the height.
      const hRest = Math.max(H, (T0[2] * cover * REST) / wide);
      const h = hRest * Math.pow(H / hRest, pull);
      const w = (h * box.w) / size.h;
      const x = W / 2 - (HEAD_X + (0.5 - HEAD_X) * pull) * w - slide;
      // The film's last stretch carries the camera from the first of these to the second.
      const e = smooth(tail);
      const gx = x0 + (x + at[0] * w - x0) * e;
      const gy = y0 + (at[1] * h - y0) * e;
      const g = g0 * Math.pow((h * wide) / g0, e);

      const layers: Layer[] = [];
      if (mix > 0) layers.push({ src: walk, rect: [x, 0, w, h], alpha: 1 });

      // The film. The camera takes hold of his sunglasses gradually as he starts to walk (hold), so his
      // first steps drift as they were shot and only then settle where the loop will have him.
      if (mix < 1) {
        const i = Math.floor(frame);
        const lo = near(i, -1);
        const hi = near(Math.min(LAST, i + 1), 1);
        const first = lo >= 0 ? lo : hi;
        const hold = smooth(clamp(tail / 0.45));
        const now_ = tracked(frame);
        const px = gx + ((1 - hold) * (now_[0] - T0[0]) * g) / T0[2];
        const py = gy + ((1 - hold) * (now_[1] - T0[1]) * g) / T0[2];
        const pw = g * Math.pow(now_[2] / T0[2], 1 - hold);
        const place = (f: number): Layer["rect"] => {
          const t = tracked(f);
          const sc = pw / t[2];
          return [px - t[0] * sc, py - t[1] * sc, size.w * sc, size.h * sc];
        };
        const a = first >= 0 ? shots[first] : null;
        const b = lo >= 0 && hi >= 0 && hi !== lo ? shots[hi] : null;
        if (a) layers.push({ src: a, rect: place(first), alpha: 1 - mix });
        if (b) layers.push({ src: b, rect: place(hi), alpha: (1 - mix) * clamp((frame - lo) / Math.max(1, hi - lo)) });
      }
      film.draw(layers);

      const lit = Math.max(turn, clamp(p / 0.3));
      el.style.setProperty("--lit", lit.toFixed(3));
      lights.draw(turn * INTRO_AT + pull * (1 - INTRO_AT), (now - t0) / 1000, lit, look, -slide);
      for (const bt of beats) bt.el?.classList.toggle("is-on", turn > 0.85 && p >= bt.from && p < bt.to);
      // The last block has its own button to the contact page, so the one in the header steps aside.
      html.classList.toggle("un-ask", p >= BEATS[3].from);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!handed) return;
      if (visible) play();
      else walk.pause();
    });
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      unpage();
      html.classList.remove("un-ask");
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      walk.pause();
      walk.removeAttribute("src");
      walk.load();
    };
  }, []);

  return (
    <section ref={root} className="stage" id="top" aria-label={`${brand.name}, a creative agency`} data-lenis-prevent>
      <div ref={pinned} className="stage-pin">
        <canvas ref={filmCanvas} className="stage-film" aria-hidden />
        <div className="stage-dark" aria-hidden />
        <canvas ref={light} className="stage-light" aria-hidden />
        <div className="stage-shade" aria-hidden />

        <div className="beat beat-right" data-beat="a">
          <h1 className="h">
            A creative agency
            <br />
            that never forgets
          </h1>
        </div>

        <div className="beat beat-left" data-beat="b">
          <h2 className="h">
            We make brands the
            <br />
            elephant in the room
          </h2>
        </div>

        <div className="beat beat-right" data-beat="c">
          <h2 className="h">
            For brave brands out
            <br />
            to make a difference
          </h2>
        </div>

        <div className="beat beat-left" data-beat="d">
          <h2 className="h">
            Got something big?
            <br />
            Let&apos;s make it loud
          </h2>
          <Link className="btn" href={`${brand.home}/contact`}>
            <span>Get in touch</span>
            <span aria-hidden>→</span>
          </Link>
        </div>

        <Footer className="stage-foot" />
      </div>
    </section>
  );
}
