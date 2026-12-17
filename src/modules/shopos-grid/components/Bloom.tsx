"use client";

import { useEffect, useRef } from "react";

/** Seconds into the film at which the flower, then its petals, are open enough to be found. */
const SEEN = { flower: 1.6, petals: 4.6 };
/** Boxes on hand, the most shown at once, and how often one comes or goes. */
const BOXES = 6;
const MOST = 4;
const EVERY = 900;

/** The flower in the film's frame, as ellipses in % of the frame: the bud, and the open flower. */
const BUD = { x: 49, y: 42, rx: 9, ry: 18 };
const FLOWER = { x: 50, y: 48, rx: 28, ry: 42 };

/** A word decoded in from noise, letter by letter, like a detector settling on a name. */
function decode(el: HTMLElement, word: string) {
  const noise = "abcdefghijklmnopqrstuvwxyz._";
  let step = 0;
  const id = setInterval(() => {
    step++;
    const shown = Math.floor((step / 8) * word.length);
    el.textContent = [...word]
      .map((c, i) =>
        i < shown || c === "."
          ? c
          : noise[Math.floor(Math.random() * noise.length)],
      )
      .join("");
    if (step >= 8) {
      clearInterval(id);
      el.textContent = word;
    }
  }, 40);
  return id;
}

/**
 * Part of a flower blooming out of the black, behind the hero's statement, with boxes tracking
 * it. Boxes never move: one at a time, a new box locks on somewhere on the flower and decodes
 * its name (from labels), or the oldest one goes, so the reading keeps changing. A box only
 * appears where it is fully in view, on the flower, and clear of the statement, the top bar
 * and the other boxes.
 *
 * The film starts as the loader goes, so the bloom is seen from the bud; one box comes on as the
 * flower opens and more once it is open (data-seen 0 → 1 → 2). It blooms once: after that the
 * open flower keeps moving gently and never closes.
 */
export function Bloom({
  video,
  hold,
  ratio,
  labels,
}: {
  /** The bloom, played once: the stem grows in and the flower opens. */
  video: string;
  /** The open flower moving gently, forward then back, looped; it starts on the bloom's last frame. */
  hold: string;
  ratio: number;
  labels: readonly string[];
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const film = el?.querySelector<HTMLVideoElement>(".sgb-film");
    const open = el?.querySelector<HTMLVideoElement>(".sgb-hold");
    const stage = el?.querySelector<HTMLElement>(".sgb-stage");
    const hero = el?.closest<HTMLElement>(".sgb");
    if (!el || !film || !stage || !hero) return;
    const boxes = [...el.querySelectorAll<HTMLElement>(".sgb-box")];
    const page = el.closest<HTMLElement>(".sg");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const said = boxes.map((_, i) => i);
    const goal: (number[] | null)[] = boxes.map(() => null);
    const decoding: ReturnType<typeof setInterval>[] = [];

    /**
     * A place for box k, in % of the film's frame: somewhere on the flower, fully in view,
     * clear of the statement, the top bar and the other boxes. Null if none turns up.
     */
    const place = (k: number) => {
      const f = stage.getBoundingClientRect();
      const h = hero.getBoundingClientRect();
      const m = 24;
      // The words on the left and the top bar.
      const avoid = [...hero.querySelectorAll(".sgb-copy > *, .sgb-top")]
        .map((n) => n.getBoundingClientRect())
        .map((r) => [r.left, r.top, r.right, r.bottom]);
      // Where the other boxes are up.
      goal.forEach((g, j) => {
        if (j === k || !g) return;
        const x = f.left + (f.width * g[0]) / 100;
        const y = f.top + (f.height * g[1]) / 100;
        avoid.push([
          x,
          y,
          x + (f.width * g[2]) / 100,
          y + (f.height * g[3]) / 100,
        ]);
      });
      // Sized to the flower, not the screen.
      const side = f.height;
      for (let tries = 0; tries < 60; tries++) {
        const w = side * (0.14 + Math.random() * 0.16);
        const ht = w * (0.55 + Math.random() * 0.6);
        const x = h.left + m + Math.random() * (h.width - w - 2 * m);
        const y = h.top + m + 36 + Math.random() * (h.height - ht - 2 * m - 36);
        // Its middle has to be on the flower (the bud, while it is one), not on the black.
        const on = el.dataset.seen === "1" ? BUD : FLOWER;
        const cx = (((x + w / 2 - f.left) / f.width) * 100 - on.x) / on.rx;
        const cy = (((y + ht / 2 - f.top) / f.height) * 100 - on.y) / on.ry;
        if (cx * cx + cy * cy > 1) continue;
        const hit = avoid.some(
          ([l, t, r, b]) =>
            x < r + m && x + w > l - m && y < b + m && y + ht > t - m,
        );
        if (hit) continue;
        return [
          ((x - f.left) / f.width) * 100,
          ((y - f.top) / f.height) * 100,
          (w / f.width) * 100,
          (ht / f.height) * 100,
        ];
      }
      return null;
    };

    const shown: number[] = [];
    const rest = boxes.map((_, k) => k);

    /** Box k appears at a new place on the flower with a new name. False if there is no room. */
    const show = (k: number) => {
      const spot = place(k);
      if (!spot) return false;
      const box = boxes[k];
      const [l, t, w, h] = spot;
      Object.assign(box.style, {
        left: `${l}%`,
        top: `${t}%`,
        width: `${w}%`,
        height: `${h}%`,
      });
      goal[k] = spot;
      let next = Math.floor(Math.random() * labels.length);
      while (said.includes(next)) next = (next + 1) % labels.length;
      said[k] = next;
      const name = box.querySelector<HTMLElement>("b");
      if (name) {
        clearInterval(decoding[k]);
        if (still) name.textContent = labels[next];
        else decoding[k] = decode(name, labels[next]);
      }
      box.setAttribute("data-on", "");
      rest.splice(rest.indexOf(k), 1);
      shown.push(k);
      return true;
    };

    /** The box that has been up longest goes. */
    const hideOldest = () => {
      const k = shown.shift();
      if (k === undefined) return;
      boxes[k].removeAttribute("data-on");
      goal[k] = null;
      rest.push(k);
    };

    if (still) {
      // No motion: the open flower, with a few boxes on it.
      film.currentTime = film.duration ? film.duration - 0.1 : 9.9;
      el.dataset.seen = "2";
      for (let i = 0; i < 3; i++) show(rest[0]);
      return;
    }

    // Once open, the flower stays open: the bloom hands over to the looping hold on its last
    // frame, which is the hold's first.
    const settle = () => {
      if (!open) return;
      open.currentTime = 0;
      void open.play().catch(() => {});
      el.setAttribute("data-held", "");
    };
    film.addEventListener("ended", settle);

    let started = false;
    const tick = setInterval(() => {
      if (!started && page?.hasAttribute("data-loaded")) {
        started = true;
        void film.play().catch(() => {});
      }
      const t = film.currentTime;
      el.dataset.seen =
        el.hasAttribute("data-held") || t >= SEEN.petals
          ? "2"
          : t < SEEN.flower
            ? "0"
            : "1";
    }, 160);

    // One box comes or goes at a time; none of them moves.
    const turn = setInterval(() => {
      const seen = el.dataset.seen;
      if (seen === "0") {
        while (shown.length) hideOldest();
        return;
      }
      const most = seen === "1" ? 1 : MOST;
      if (shown.length > most) return hideOldest();
      const more = shown.length < 2 || Math.random() < 0.55;
      if (shown.length < most && more && show(rest[0])) return;
      if (shown.length > 1 || seen === "1") hideOldest();
    }, EVERY);
    return () => {
      film.removeEventListener("ended", settle);
      clearInterval(tick);
      clearInterval(turn);
      decoding.forEach(clearInterval);
    };
  }, [labels]);

  return (
    <div className="sgb-bloom" ref={root} data-seen="0" aria-hidden>
      <div
        className="sgb-stage"
        style={{ "--sgb-ratio": ratio } as React.CSSProperties}
      >
        <video
          className="sgb-film"
          src={video}
          preload="auto"
          muted
          playsInline
        />
        <video
          className="sgb-film sgb-hold"
          src={hold}
          preload="auto"
          muted
          loop
          playsInline
        />
        {Array.from({ length: BOXES }, (_, k) => (
          <div key={k} className="sgb-box">
            <b>{labels[k]}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
