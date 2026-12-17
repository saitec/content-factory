"use client";

import { useEffect, useRef } from "react";

/** Seconds into the film at which the flower, then its petals, are open enough to be found. */
const SEEN = { flower: 1.2, petals: 4.6 };
/** The film fades out this long before its end, so the loop reads as blooming again. */
const FADE = 0.8;
/** How many boxes track the flower, and how often one of them moves on. */
const BOXES = 4;
const EVERY = 1300;

/** The open flower in the film's frame, as an ellipse in % of the frame: centre and radii. */
const FLOWER = { x: 50, y: 46, rx: 42, ry: 46 };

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
 * it. Each box carries a name (from labels) and, one after another, moves to another part of
 * the flower and decodes a new name, so the reading keeps changing. A box only goes where it is
 * fully in view, on the flower, and clear of the statement, the top bar and the other boxes.
 *
 * The film starts as the loader lifts, so the bloom is seen from the bud; the boxes come on as
 * the flower opens (data-seen 0 → 1 → 2) and go as the film fades to bloom again.
 */
export function Bloom({
  video,
  ratio,
  labels,
}: {
  video: string;
  ratio: number;
  labels: readonly string[];
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const film = el?.querySelector<HTMLVideoElement>(".sgb-film");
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
     * A new place for box k, in % of the film's frame: somewhere on the flower, fully in view,
     * clear of the statement, the top bar and the other boxes. Null if none turns up.
     */
    const place = (k: number) => {
      const f = stage.getBoundingClientRect();
      const h = hero.getBoundingClientRect();
      const m = 24;
      const avoid = [".sgb-title", ".sgb-top"]
        .map((q) => hero.querySelector(q)?.getBoundingClientRect())
        .filter((r): r is DOMRect => !!r)
        .map((r) => [r.left, r.top, r.right, r.bottom]);
      // Where the other boxes are going, not where they are mid-glide.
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
      const side = Math.min(h.width, h.height);
      for (let tries = 0; tries < 40; tries++) {
        const w = side * (0.12 + Math.random() * 0.16);
        const ht = w * (0.55 + Math.random() * 0.6);
        const x = h.left + m + Math.random() * (h.width - w - 2 * m);
        const y = h.top + m + 36 + Math.random() * (h.height - ht - 2 * m - 36);
        // Its middle has to be on the flower, not on the black around it.
        const cx =
          (((x + w / 2 - f.left) / f.width) * 100 - FLOWER.x) / FLOWER.rx;
        const cy =
          (((y + ht / 2 - f.top) / f.height) * 100 - FLOWER.y) / FLOWER.ry;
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

    /** Send box k to a new place on the flower with a new name. */
    const move = (k: number) => {
      const box = boxes[k];
      const spot = place(k);
      // Nowhere clear to go: the box waits out of sight.
      box.toggleAttribute("data-idle", !spot);
      goal[k] = spot;
      if (!spot) return;
      const [l, t, w, h] = spot;
      Object.assign(box.style, {
        left: `${l}%`,
        top: `${t}%`,
        width: `${w}%`,
        height: `${h}%`,
      });
      let next = Math.floor(Math.random() * labels.length);
      while (said.includes(next)) next = (next + 1) % labels.length;
      said[k] = next;
      const name = box.querySelector<HTMLElement>("b");
      if (!name) return;
      if (still) name.textContent = labels[next];
      else decoding[k] = decode(name, labels[next]);
    };
    boxes.forEach((_, k) => move(k));

    if (still) {
      // No motion: the open flower, with every box on it.
      film.currentTime = 8.5;
      el.dataset.seen = "2";
      return;
    }

    let started = false;
    let n = 0;
    const tick = setInterval(() => {
      if (!started && page?.hasAttribute("data-loaded")) {
        started = true;
        void film.play().catch(() => {});
      }
      const t = film.currentTime;
      const out = started && film.duration > 0 && t > film.duration - FADE;
      el.toggleAttribute("data-out", out);
      el.dataset.seen =
        out || t < SEEN.flower ? "0" : t < SEEN.petals ? "1" : "2";
    }, 160);
    const turn = setInterval(() => {
      if (el.dataset.seen === "0") return;
      // The first box (the one shown alone while the flower opens) moves less often.
      n++;
      move(el.dataset.seen === "1" ? 0 : 1 + (n % (BOXES - 1)));
      if (n % 4 === 0) move(0);
    }, EVERY);
    return () => {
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
          loop
          playsInline
        />
        {Array.from({ length: BOXES }, (_, k) => (
          <div
            key={k}
            className="sgb-box"
            data-first={k === 0 ? "" : undefined}
            data-idle=""
          >
            <b>{labels[k]}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
