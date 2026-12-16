"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { brand } from "../_brand";
import { createFilm, sizeOf, type Layer } from "./film";
import { createLights } from "./lights";

/**
 * The top of the page. The elephant turns to face you on its own when the page appears, then keeps walking
 * toward you for as long as you stay: a looping video. The scroll moves only the camera, pulling back from
 * his face to the full figure and sliding him aside for the copy. Light tubes and bokeh hang round him in
 * 3D (lights.ts, moving with the same camera), and four blocks of copy take turns at the sides.
 *
 * The opening turn is still frames (public/unherd/film/{d,m}/NNN.webp; d is 16:9, m a 9:16 centre cut).
 * The walk is public/unherd/film/walk.mp4, a tall 9:16 video, so a close crop of it stays sharp. If the
 * video can't play (or motion is reduced), the still frames carry on to the full figure, moved by the scroll.
 * Loading progress goes out as a "unherd:progress" event for the loader.
 */
export const FRAMES = 145;
const BASE = "/unherd/film";

/**
 * Where each block of copy is on screen, as scroll progress through the stage.
 * side: where the copy sits (1 right, -1 left); the camera slides the elephant the other way.
 */
const BEATS = [
  { key: "a", from: -1, to: 0.19, side: 1 },
  { key: "b", from: 0.25, to: 0.44, side: -1 },
  { key: "c", from: 0.5, to: 0.69, side: 1 },
  { key: "d", from: 0.75, to: 2, side: -1 },
];

/**
 * When the page appears the film plays by itself from behind the head round to the elephant facing you
 * (this far through the film), over INTRO_S seconds. The scroll then carries it on to the full figure.
 */
const INTRO_AT = 112 / 144;
const INTRO_S = 4.2;
/** The last frame of the opening turn, where the walk takes over, and how long the dissolve between them is. */
const INTRO_FRAME = Math.round(INTRO_AT * (FRAMES - 1));
const DISSOLVE_S = 0.7;

/**
 * The walk, and what lines it up with the opening turn: his sunglasses. at is their centre in the video
 * (as a share of its width and height), wide their width as a share of the video's height.
 * GLASSES is the same pair of sunglasses in the turn's last frame, in that frame's pixels, per frame set.
 */
const WALK = { src: `${BASE}/walk.mp4`, at: [0.3823, 0.1438], wide: 315 / 3060 };
const GLASSES = { d: { x: 748, y: 245, w: 175 }, m: { x: 241, y: 294, w: 210 } };
/** How much the turn's frames are enlarged over filling the screen once he faces you. */
const FACING_ZOOM = 1.08;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad = (n: number) => String(n + 1).padStart(3, "0");

export function Stage() {
  const root = useRef<HTMLElement>(null);
  const filmCanvas = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = filmCanvas.current;
    const lc = light.current;
    if (!el || !cv || !lc) return;

    let disposed = false;
    const html = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const beats = BEATS.map((b) => ({ ...b, el: el.querySelector<HTMLElement>(`[data-beat="${b.key}"]`) }));
    const film = createFilm(cv);
    const lights = createLights(lc, still);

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

    // The walk plays on its own clock from the start, so it is already moving when it takes over.
    const walk = document.createElement("video");
    walk.muted = true;
    walk.loop = true;
    walk.playsInline = true;
    walk.preload = "auto";
    walk.src = WALK.src;
    const play = () => void walk.play().catch(() => null);
    if (!still) play();
    /** How far the walk has taken over from the still frames, 0 to 1. */
    let mix = 0;

    let cur = progress();
    // The opening move waits for the loader to leave, then runs on the clock.
    let introStart = -1;
    let intro = still ? 1 : 0;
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
      // Eased by time, not by frame, so a slow frame rate can't leave the film behind the scroll.
      cur += (progress() - cur) * (still ? 1 : 1 - Math.exp(-dt * 8));
      const p = cur;

      if (!still && introStart < 0 && !html.classList.contains("un-loading")) introStart = now + 250;
      if (introStart > 0) intro = ease(clamp((now - introStart) / 1000 / INTRO_S));
      // If you scroll before the opening move ends, it finishes at once rather than fighting the scroll.
      if (p > 0.02 && intro < 1) introStart = introStart < 0 ? now - INTRO_S * 1000 : Math.min(introStart, now - INTRO_S * 1000 * 0.9);
      const filmT = intro * INTRO_AT + clamp(p / 0.86) * (1 - INTRO_AT);

      const zoom = 1.2 - intro * 0.12 - clamp(p / 0.86) * 0.06;
      // Slide the elephant away from the side the copy is on (on phones the copy sits below, so it stays put).
      const beat = beats.find((b) => p >= b.from && p < b.to);
      side += ((beat && intro > 0.6 && W > 760 ? beat.side : 0) - side) * (still ? 1 : 1 - Math.exp(-dt * 2.2));
      el.style.setProperty("--side", side.toFixed(3));

      const slide = side * W * 0.19;
      const walking = !still && intro >= 1 && walk.readyState >= 2 && !walk.paused;
      mix = clamp(mix + ((walking ? 1 : -1) * dt) / DISSOLVE_S);
      const layers: Layer[] = [];

      // The walk. Close up it sits exactly where the turn's last frame left him (sunglasses on sunglasses);
      // the scroll then pulls the camera back until the whole figure fills the height of the screen.
      const facing = shots[INTRO_FRAME];
      if (mix > 0 && facing) {
        const [vw, vh] = sizeOf(walk);
        const G = GLASSES[set];
        const fs = Math.max(W / facing.naturalWidth, H / facing.naturalHeight) * FACING_ZOOM;
        const gx = (W - facing.naturalWidth * fs) / 2 + G.x * fs;
        const gy = (H - facing.naturalHeight * fs) * 0.3 + G.y * fs;
        const pull = clamp(p / 0.86);
        const hClose = (G.w * fs) / WALK.wide;
        const h = hClose * Math.pow(H / hClose, pull);
        const w = (h * vw) / vh;
        const ax = gx + (W / 2 + (WALK.at[0] - 0.5) * ((H * vw) / vh) - gx) * pull;
        const ay = gy + (WALK.at[1] * H - gy) * pull;
        layers.push({ src: walk, rect: [ax - WALK.at[0] * w - slide, clamp(ay - WALK.at[1] * h, H - h, 0), w, h], alpha: 1 });
      }

      // The still frames: the opening turn, and everything after it when the walk can't play.
      if (mix < 1) {
        const at = filmT * (FRAMES - 1);
        const i = Math.floor(at);
        const lo = near(i, -1);
        const hi = near(Math.min(FRAMES - 1, i + 1), 1);
        const a = shots[lo >= 0 ? lo : hi];
        const b = lo >= 0 && hi >= 0 && hi !== lo ? shots[hi] : null;
        if (a) {
          const sc = Math.max(W / a.naturalWidth, H / a.naturalHeight) * zoom;
          const w = a.naturalWidth * sc;
          const h = a.naturalHeight * sc;
          const rect: Layer["rect"] = [(W - w) / 2 - slide, (H - h) * 0.3, w, h];
          layers.push({ src: a, rect, alpha: 1 - mix });
          if (b) layers.push({ src: b, rect, alpha: (1 - mix) * clamp((at - lo) / Math.max(1, hi - lo)) });
        }
      }
      film.draw(layers);

      const lit = Math.max(intro, clamp(p / 0.3));
      el.style.setProperty("--lit", lit.toFixed(3));
      lights.draw(filmT, (now - t0) / 1000, lit, look, -slide);
      for (const bt of beats) bt.el?.classList.toggle("is-on", intro > 0.85 && p >= bt.from && p < bt.to);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (still) return;
      if (visible) play();
      else walk.pause();
    });
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      walk.pause();
      walk.removeAttribute("src");
      walk.load();
    };
  }, []);

  return (
    <section ref={root} className="stage" id="top" aria-label={`${brand.name}, a creative agency`}>
      <div className="stage-pin">
        <canvas ref={filmCanvas} className="stage-film" aria-hidden />
        <div className="stage-dark" aria-hidden />
        <canvas ref={light} className="stage-light" aria-hidden />
        <div className="stage-shade" aria-hidden />

        <div className="beat beat-right" data-beat="a">
          <h1 className="h">
            We never
            <br />
            forget
          </h1>
          <p className="cap">{brand.name} is a creative agency with an elephant&apos;s memory.</p>
        </div>

        <div className="beat beat-left" data-beat="b">
          <h2 className="h">
            The elephant
            <br />
            in the room
          </h2>
          <p className="cap">We say what nobody&apos;s saying, and make it impossible to ignore.</p>
        </div>

        <div className="beat beat-right" data-beat="c">
          <h2 className="h">
            For the
            <br />
            brave ones
          </h2>
          <p className="cap">{brand.line}</p>
        </div>

        <div className="beat beat-left" data-beat="d">
          <h2 className="h">
            Got something
            <br />
            big in mind?
          </h2>
          <p className="cap cap-s">Drop your request and we&apos;ll get back to you.</p>
          <Link className="btn" href={`${brand.home}/contact`}>
            <span>Get in touch</span>
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
