"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { content } from "../content";

/** How long each scene of the card holds, in ms: the mark, the flow, the roll. */
const HOLD = [2600, 7600, 6000];
const HUES = ["#4f7bff", "#19b3a6", "#ff7a59", "#f2b63c", "#b06cf0"];

/**
 * The brand world model, as a card that plays on its own like a short film and loops: its mark;
 * then a brand's kit and context running along wires into the model, which ticks off what it
 * holds; then everything in it rolling past. The card is cut on the wall's plus marks, with a
 * title and a line under it. Still for reduced motion (the flow, finished).
 */
export function Memory() {
  const t = content.memory;
  const card = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => setLive(e.isIntersecting), {
      threshold: 0.3,
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!live) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still && scene === 1) return;
    const id = setTimeout(
      () => setScene(still ? 1 : (scene + 1) % HOLD.length),
      still ? 0 : HOLD[scene],
    );
    return () => clearTimeout(id);
  }, [live, scene]);

  const on = (n: number) => (scene === n ? "" : undefined);
  const pill = ([k, v]: [string, string], i: number) => (
    <li key={i} className="sgm-pill">
      <span
        className="sgm-dot"
        style={{ "--c": HUES[i % HUES.length] } as CSSProperties}
      />
      <b>{k}</b>
      <span>{v}</span>
    </li>
  );

  return (
    <section className="sgm" id="memory">
      <div className="sg-col">
        <div className="sgm-card" ref={card} data-snap aria-hidden>
          <div className="sgm-stage">
            {/* 1. The mark. */}
            <div className="sgm-scene sgm-mark" data-on={on(0)}>
              <svg className="sgm-globe" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="30" />
                <ellipse cx="40" cy="40" rx="13" ry="30" />
                <ellipse cx="40" cy="40" rx="30" ry="11" />
                <ellipse
                  cx="40"
                  cy="40"
                  rx="37"
                  ry="15"
                  transform="rotate(-24 40 40)"
                />
                {HUES.slice(0, 4).map((c, i) => (
                  <circle
                    key={c}
                    className="sgm-arc"
                    cx="40"
                    cy="40"
                    r="30"
                    pathLength={100}
                    style={{ "--c": c, "--i": i } as CSSProperties}
                  />
                ))}
              </svg>
              <p className="sgm-name">{t.name}</p>
            </div>

            {/* 2. A brand's kit and context run into the model. */}
            <div className="sgm-scene sgm-flow" data-on={on(1)}>
              <svg className="sgm-wires sgm-wide" viewBox="0 0 864 576">
                {[
                  "M199 222 C 330 222, 340 288, 433 288",
                  "M199 372 C 345 372, 350 288, 433 288",
                  "M199 414 C 355 414, 360 288, 433 288",
                  "M199 456 C 365 456, 370 288, 433 288",
                ].map((d, i) => (
                  <g key={d} style={{ "--i": i } as CSSProperties}>
                    <path d={d} />
                    <path
                      className="sgm-go"
                      d={d}
                      pathLength={100}
                      style={{ "--c": HUES[i] } as CSSProperties}
                    />
                  </g>
                ))}
              </svg>
              <svg className="sgm-wires sgm-tall" viewBox="0 0 344 516">
                {[
                  "M80 96 C 80 166, 172 156, 172 222",
                  "M172 96 C 172 140, 172 180, 172 222",
                  "M282 96 C 282 166, 172 156, 172 222",
                ].map((d, i) => (
                  <g key={d} style={{ "--i": i } as CSSProperties}>
                    <path d={d} />
                    <path
                      className="sgm-go"
                      d={d}
                      pathLength={100}
                      style={{ "--c": HUES[i] } as CSSProperties}
                    />
                  </g>
                ))}
              </svg>
              <div className="sgm-from">
                <p className="sgm-h sgm-wide">{t.brand}</p>
                <div className="sgm-kit sgm-wide">
                  <span>{t.kit}</span>
                  <div className="sgm-kit-art">
                    <b>Aa</b>
                    <span className="sgm-swatches">
                      {HUES.map((c) => (
                        <i key={c} style={{ background: c }} />
                      ))}
                    </span>
                  </div>
                </div>
                <p className="sgm-h">{t.contextLabel}</p>
                <ul className="sgm-pills">{t.context.slice(0, 3).map(pill)}</ul>
              </div>
              <div className="sgm-world">
                <svg className="sgm-ring" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="49.4" />
                  <g>
                    {HUES.slice(0, 4).map((c, i) => (
                      <circle
                        key={c}
                        className="sgm-arc"
                        cx="50"
                        cy="50"
                        r="49.4"
                        pathLength={100}
                        style={{ "--c": c, "--i": i } as CSSProperties}
                      />
                    ))}
                  </g>
                </svg>
                <p className="sgm-h">{t.name}</p>
                <ul className="sgm-checks">
                  {t.holds.map((h, i) => (
                    <li key={h} style={{ "--i": i } as CSSProperties}>
                      {h}
                      <span className="sgm-tick" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 3. Everything in it, rolling past. */}
            <div className="sgm-scene sgm-roll" data-on={on(2)}>
              <p className="sgm-roll-head">
                <span className="sgm-strokes">
                  <i />
                  <i />
                  <i />
                </span>
                {t.name}
              </p>
              <div className="sgm-window">
                <ul className="sgm-list">
                  {[...t.context, ...t.context].map(pill)}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <h3 className="sgm-title">{t.title}</h3>
        <p className="sgm-text">{t.text}</p>
      </div>
    </section>
  );
}
