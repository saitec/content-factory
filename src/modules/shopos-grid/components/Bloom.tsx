"use client";

import { useEffect, useRef } from "react";

import { hueRotate } from "../lib/grid";

/** Seconds into the film at which the flower, then its petals, are open enough to be found. */
const SEEN = { flower: 1.2, petals: 4.6 };
/** The film fades out this long before its end, so the loop reads as blooming again. */
const FADE = 0.8;

type Hud = {
  specimen: string;
  note: string[];
  channelsLabel: string;
  channels: string[];
  open: string;
};

/**
 * A flower blooming out of the black, its colour turning all the while, under a technical
 * readout. Two layers sit on the film. The marks tied to the flower (a tracked box with a
 * label and a confidence, boxes on two petals, wires, the frame count, a swatch naming its
 * colour) are placed on the film's own stage, so they stay on the flower at any screen shape.
 * The readout around it (cross-hairs, a ruler, a timecode, how far the bloom is open, the six
 * studios as signal bars, a trace) is pinned to the hero's edges.
 *
 * The film starts as the loader lifts, so the bloom is seen from the bud; the marks come on as
 * the flower opens (data-seen 0 → 1 → 2) and go as the film fades to bloom again; and the
 * swatch reads the colour off the film itself. A film shot on a light ground is turned inside
 * out in CSS (and here, for the swatch) so that it glows on black.
 */
export function Bloom({
  video,
  ground,
  ratio,
  hud,
}: {
  video: string;
  ground: "light" | "dark";
  ratio: number;
  hud: Hud;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const film = el?.querySelector<HTMLVideoElement>(".sgb-film");
    if (!el || !film) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // No motion: the open flower, with every mark on it.
      film.currentTime = 8.5;
      el.dataset.seen = "2";
      return;
    }
    const q = (k: string) => el.querySelector<HTMLElement>(`[data-v="${k}"]`);
    const hex = q("hex");
    const swatch = q("swatch");
    const conf = q("conf");
    const xy = q("xy");
    const frame = q("frame");
    const time = q("time");
    const pct = q("pct");
    const page = el.closest<HTMLElement>(".sg");
    const probe = document.createElement("canvas");
    probe.width = probe.height = 1;
    const ctx = probe.getContext("2d", { willReadFrequently: true });
    let n = 0;
    let started = false;

    /** The flower's colour as it shows on the page, read off the film's inner petals. */
    const colour = () => {
      if (!ctx || film.readyState < 2) return null;
      const { videoWidth: w, videoHeight: h } = film;
      ctx.drawImage(film, w * 0.44, h * 0.36, w * 0.12, h * 0.06, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      // The same turn the CSS gives a light-ground film: invert, then the hue back round.
      return ground === "light"
        ? hueRotate([255 - r, 255 - g, 255 - b], 180)
        : hueRotate([r, g, b], 0);
    };

    /** Start the film with the page, and keep the marks and the fade in step with it. */
    const sync = () => {
      if (!started && page?.hasAttribute("data-loaded")) {
        started = true;
        void film.play().catch(() => {});
      }
      const t = film.currentTime;
      const out = started && film.duration > 0 && t > film.duration - FADE;
      el.toggleAttribute("data-out", out);
      el.dataset.seen =
        out || t < SEEN.flower ? "0" : t < SEEN.petals ? "1" : "2";
    };

    const id = setInterval(() => {
      n++;
      sync();
      if (n % 2) return;
      const c = colour();
      if (c && hex) hex.textContent = c;
      if (c && swatch) swatch.style.background = c;
      if (conf) conf.textContent = (0.96 + Math.random() * 0.03).toFixed(2);
      const t = film.currentTime;
      const two = (v: number) => String(Math.floor(v)).padStart(2, "0");
      if (frame)
        frame.textContent = String(Math.round(t * 24)).padStart(4, "0");
      if (time) time.textContent = `00:${two(t)}:${two((t % 1) * 24)}`;
      if (pct && film.duration > 0) {
        const open = Math.min(1, t / (film.duration * 0.85));
        pct.textContent = String(Math.round(open * 100)).padStart(3, "0");
      }
      if (xy) {
        const x = 647 + Math.sin(n / 22) * 6;
        const y = 468 + Math.cos(n / 17) * 5;
        xy.textContent = `${x.toFixed(2)}, ${y.toFixed(2)}`;
      }
    }, 160);
    return () => clearInterval(id);
  }, [ground]);

  return (
    <div className="sgb-bloom" ref={root} data-seen="0" aria-hidden>
      <div
        className="sgb-stage"
        style={{ "--sgb-ratio": ratio } as React.CSSProperties}
      >
        <video
          className="sgb-film"
          data-ground={ground}
          src={video}
          preload="auto"
          muted
          loop
          playsInline
        />
        <div className="sgb-cv">
          <svg
            className="sgb-wires"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path d="M70 55 L81 57 M50 70 L50 90" />
          </svg>
          <div className="sgb-box" data-main>
            <b>
              flower.bloom <span data-v="conf">0.98</span>
            </b>
          </div>
          <div className="sgb-box" data-petal>
            <b>petal_03</b>
          </div>
          <div className="sgb-box" data-low>
            <b>petal_07</b>
          </div>
          <i className="sgb-node" style={{ left: "50%", top: "90%" }} />
          <p className="sgb-tag" style={{ left: "81%", top: "57%" }}>
            <span className="sgb-swatch" data-v="swatch" />
            <span data-v="hex">#000000</span>
          </p>
          <p className="sgb-tag" style={{ left: "50%", top: "90%" }}>
            frame <span data-v="frame">0000</span>
          </p>
        </div>
      </div>

      <div className="sgb-hud">
        <i className="sgb-line" data-h />
        <i className="sgb-line" data-v />
        <p className="sgb-note">
          <b>{hud.specimen}</b>
          {hud.note.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <svg className="sgb-chart" viewBox="0 0 160 48">
          <path d="M0 47.5 H160 M0.5 0 V48" />
          <polyline points="0,40 12,36 22,38 34,28 44,31 56,18 66,24 78,12 90,20 102,9 114,15 126,6 138,13 150,4 160,8" />
        </svg>
        <p className="sgb-read" data-at="top">
          <b data-v="time">00:00:00</b>
          <span>{hud.specimen} · rec</span>
          <span data-v="xy">647.74, 468.89</span>
        </p>
        <div className="sgb-list">
          <b>{hud.channelsLabel}</b>
          {hud.channels.map((c, i) => (
            <p key={c}>
              <span>{c}</span>
              <i style={{ animationDelay: `${-i * 1.3}s` }} />
            </p>
          ))}
        </div>
        <p className="sgb-read" data-at="foot">
          <b>
            <span data-v="pct">000</span>%
          </b>
          <span>{hud.open}</span>
        </p>
        <div className="sgb-ruler">
          {["000", "120", "240", "360", "480", "600"].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
