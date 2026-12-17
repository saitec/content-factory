"use client";

import { useEffect, useRef } from "react";

import { hueRotate } from "../lib/grid";

/** The petals' base colour, which the 18 s hue turn in grid.css carries round the wheel. */
const BASE = [242, 128, 31] as const;
const HUE_MS = 18000;

/** Three rings of petals, outer first: how many, how long, turned by how much, opening when. */
const RINGS = [
  { n: 9, scale: 1, turn: 0, delay: 0 },
  { n: 7, scale: 0.76, turn: 24, delay: 0.3 },
  { n: 5, scale: 0.5, turn: 8, delay: 0.6 },
];
const PETAL = "M0,0 C96,-84 138,-262 0,-408 C-138,-262 -96,-84 0,0 Z";
const VEINS =
  "M0,-36 L0,-340 M0,-64 C34,-150 46,-232 24,-312 M0,-64 C-34,-150 -46,-232 -24,-312";
const STAMENS = [0, 42, 85, 130, 171, 214, 259, 303];

/** The drawn flower: glassy petals that open ring by ring, then sway. */
function Flower() {
  return (
    <svg className="sgb-flower" viewBox="0 0 1000 1000">
      <defs>
        <linearGradient
          id="sgb-fill"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2="-408"
        >
          <stop offset="0" stopColor="#d9560f" />
          <stop offset="0.45" stopColor="#f2801f" />
          <stop offset="0.8" stopColor="#ffc44d" />
          <stop offset="0.94" stopColor="#ffe9b8" />
          <stop offset="1" stopColor="#b9a2ff" />
        </linearGradient>
      </defs>
      <g transform="translate(500 500)">
        {RINGS.map((ring, r) => (
          <g key={ring.n} className="sgb-ring">
            {Array.from({ length: ring.n }, (_, i) => (
              <g
                key={i}
                transform={`rotate(${ring.turn + (i * 360) / ring.n}) scale(${ring.scale})`}
              >
                <g
                  className="sgb-petal"
                  style={{ transitionDelay: `${0.5 + ring.delay + i * 0.05}s` }}
                >
                  <path d={PETAL} fill="url(#sgb-fill)" data-ring={r} />
                  <path d={VEINS} className="sgb-vein" />
                </g>
              </g>
            ))}
          </g>
        ))}
        <g className="sgb-heart">
          {STAMENS.map((a, i) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d={`M0,0 L0,-${62 + (i % 3) * 14}`} />
              <circle cy={-(62 + (i % 3) * 14)} r="7" />
            </g>
          ))}
          <circle r="26" />
        </g>
      </g>
    </svg>
  );
}

/**
 * A flower blooming, its colour turning all the while, with computer-vision marks reading it:
 * a tracked box with a label and a confidence, a second box on a petal, wires to a few nodes,
 * the frame count, and a swatch naming the colour it has turned to. With a film it plays the
 * film (multiplied onto the white page, so its white ground vanishes) and reads the colour off
 * the film itself; until then the drawn flower stands in.
 */
export function Bloom({ video }: { video?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = (k: string) => el.querySelector<HTMLElement>(`[data-v="${k}"]`);
    const hex = q("hex");
    const swatch = q("swatch");
    const conf = q("conf");
    const xy = q("xy");
    const frame = q("frame");
    const art = el.querySelector<HTMLElement>(".sgb-art");
    const film = el.querySelector<HTMLVideoElement>(".sgb-film");
    const probe = document.createElement("canvas");
    probe.width = probe.height = 1;
    const ctx = probe.getContext("2d", { willReadFrequently: true });
    let n = 240;

    /** The flower's colour now: off the film's middle, or the base colour turned by the hue. */
    const colour = () => {
      if (film && ctx && film.readyState >= 2) {
        const { videoWidth: w, videoHeight: h } = film;
        ctx.drawImage(film, w * 0.42, h * 0.42, w * 0.16, h * 0.16, 0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        return hueRotate([r, g, b], 0);
      }
      const t = Number(art?.getAnimations()[0]?.currentTime ?? 0);
      return hueRotate(BASE, ((t % HUE_MS) / HUE_MS) * 360);
    };

    const id = setInterval(() => {
      n += 8;
      const c = colour();
      if (hex) hex.textContent = c;
      if (swatch) swatch.style.background = c;
      if (conf) conf.textContent = (0.96 + Math.random() * 0.03).toFixed(2);
      if (frame) frame.textContent = String(n % 10000).padStart(4, "0");
      if (xy) {
        const x = 647 + Math.sin(n / 90) * 6;
        const y = 468 + Math.cos(n / 70) * 5;
        xy.textContent = `${x.toFixed(2)}, ${y.toFixed(2)}`;
      }
    }, 320);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="sgb-bloom" ref={root} aria-hidden>
      <div className="sgb-stage">
        <div className="sgb-art">
          {video ? (
            <video
              className="sgb-film"
              src={video}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <>
              <span className="sgb-halo" />
              <Flower />
            </>
          )}
        </div>
        <div className="sgb-cv">
          <svg
            className="sgb-wires"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path d="M70 30 L85 15 L94 37 M70 55 L81 57 M50 70 L50 90" />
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
          <i className="sgb-node" style={{ left: "85%", top: "15%" }} />
          <i className="sgb-node" style={{ left: "94%", top: "37%" }} />
          <i className="sgb-node" style={{ left: "50%", top: "90%" }} />
          <p className="sgb-tag" style={{ left: "85%", top: "15%" }} data-up>
            <span data-v="xy">647.74, 468.89</span>
          </p>
          <p className="sgb-tag" style={{ left: "94%", top: "37%" }} data-left>
            track
          </p>
          <p className="sgb-tag" style={{ left: "81%", top: "57%" }}>
            <span className="sgb-swatch" data-v="swatch" />
            <span data-v="hex">#F2801F</span>
          </p>
          <p className="sgb-tag" style={{ left: "50%", top: "90%" }}>
            frame <span data-v="frame">0240</span>
          </p>
        </div>
      </div>
    </div>
  );
}
