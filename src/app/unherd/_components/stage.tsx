"use client";

import { useEffect, useRef } from "react";
import { brand } from "../_brand";
import { createFilm, WORLDS, type Shot, type World } from "./film";
import { createLights } from "./lights";
import { readTheme, THEME_EVENT, type Theme } from "./theme";

/**
 * The top of the page: the elephant film, which turns to face you on its own when the page appears and is then
 * played on by the scroll, with light tubes and bokeh round it in 3D (lights.ts, moving with the film's
 * camera), and four blocks of copy that take turns at the sides.
 *
 * The film is cut into still frames (public/unherd/film/{d,m}/NNN.webp; d is 16:9, m a 9:16 centre cut),
 * with a matte beside each frame the scroll can reach ({d,m}a/NNN.webp) for the black and white worlds.
 * Loading progress goes out as a "unherd:progress" event for the loader.
 */
export const FRAMES = 145;
const BASE = "/unherd/film";
/** The first frame (counting from 0) that has a matte. */
const MATTE_FROM = 107;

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
    const shots: (Shot | null)[] = Array(FRAMES).fill(null);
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
          if (!disposed) shots[i] = { img, matte: null };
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
    // The mattes are small; they follow once the film is in, ready before anyone switches world.
    void Promise.all([pump(), pump(), pump()]).then(async () => {
      for (let i = MATTE_FROM; i < FRAMES && !disposed; i++) {
        const matte = await fetchImage(`${BASE}/${set}a/${pad(i)}.webp`).catch(() => null);
        const shot = shots[i];
        if (shot && matte) shot.matte = matte;
      }
    });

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

    // The world eases over when the bar is pressed (a white flash covers the change).
    let theme: Theme = readTheme();
    const world: World = { ...WORLDS[theme], color: [...WORLDS[theme].color] };
    lights.world(theme);
    const onTheme = (e: Event) => {
      theme = (e as CustomEvent<Theme>).detail;
      lights.world(theme);
    };
    window.addEventListener(THEME_EVENT, onTheme);

    // The lights lean a touch toward the pointer, so the space feels deep.
    const look: [number, number] = [0, 0];
    const aim: [number, number] = [0, 0];
    const onPointer = (e: PointerEvent) => {
      aim[0] = (e.clientX / window.innerWidth) * 2 - 1;
      aim[1] = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

    let cur = progress();
    // The opening move waits for the loader to leave, then runs on the clock. Until it ends the world
    // can't be switched (html.un-intro), as only the frames after it have mattes.
    let introStart = -1;
    let intro = still ? 1 : 0;
    if (!still) html.classList.add("un-intro");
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
      if (intro >= 1) html.classList.remove("un-intro");
      const filmT = intro * INTRO_AT + clamp(p / 0.86) * (1 - INTRO_AT);

      const k = 1 - Math.exp(-dt * 4);
      look[0] += (aim[0] - look[0]) * k;
      look[1] += (aim[1] - look[1]) * k;
      const zoom = 1.2 - intro * 0.12 - clamp(p / 0.86) * 0.06;
      // Slide the elephant away from the side the copy is on (on phones the copy sits below, so it stays put).
      const beat = beats.find((b) => p >= b.from && p < b.to);
      side += ((beat && intro > 0.6 && W > 760 ? beat.side : 0) - side) * (still ? 1 : 1 - Math.exp(-dt * 2.2));
      el.style.setProperty("--side", side.toFixed(3));

      const target = WORLDS[theme];
      const wk = still ? 1 : 1 - Math.exp(-dt * 12);
      // Leaving the red world there is no colour to ease from, so the new one is taken at once.
      for (let i = 0; i < 3; i++) world.color[i] = world.keyed < 0.02 ? target.color[i] : world.color[i] + (target.color[i] - world.color[i]) * wk;
      world.floor = world.keyed < 0.02 ? target.floor : world.floor + (target.floor - world.floor) * wk;
      world.keyed += (target.keyed - world.keyed) * wk;

      const at = filmT * (FRAMES - 1);
      const i = Math.floor(at);
      const lo = near(i, -1);
      const hi = near(Math.min(FRAMES - 1, i + 1), 1);
      const a = shots[lo >= 0 ? lo : hi];
      const b = lo >= 0 && hi >= 0 && hi !== lo ? shots[hi] : null;
      if (a) {
        const s = Math.max(W / a.img.naturalWidth, H / a.img.naturalHeight) * zoom;
        const w = a.img.naturalWidth * s;
        const h = a.img.naturalHeight * s;
        const x = (W - w) / 2 - side * W * 0.19 - look[0] * 14;
        const y = (H - h) * 0.3 - look[1] * 8;
        film.draw(a, b, clamp((at - lo) / Math.max(1, hi - lo)), [x, y, w, h], world);
      }

      const lit = Math.max(intro, clamp(p / 0.3));
      el.style.setProperty("--lit", lit.toFixed(3));
      lights.draw(filmT, (now - t0) / 1000, lit, look, -side * W * 0.19);
      for (const bt of beats) bt.el?.classList.toggle("is-on", intro > 0.85 && p >= bt.from && p < bt.to);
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
      film.dispose();
      html.classList.remove("un-intro");
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener(THEME_EVENT, onTheme);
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
          <h1 className="h h-xl">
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
          <p className="cap">We say what nobody&apos;s saying and make it impossible to ignore: films, campaigns, worlds and the odd stunt.</p>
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
          <p className="cap">Drop your request and we&apos;ll get back to you.</p>
          <a className="btn" href="#talk">
            <span>Get in touch</span>
            <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
