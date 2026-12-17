"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { content, studios, type Studio } from "../content";

/**
 * Where each studio's logo, each glass piece and each empty cell sits on the grid, read left to
 * right, top to bottom: four across on a wide screen (two on a phone, where the empty cells go).
 */
const SLOTS: ({ logo: number } | { glass: number } | { empty: true })[] = [
  { logo: 0 },
  { glass: 0 },
  { logo: 1 },
  { logo: 2 },
  { glass: 1 },
  { logo: 3 },
  { empty: true },
  { glass: 2 },
  { logo: 4 },
  { empty: true },
  { glass: 3 },
  { logo: 5 },
];

/** Cells on the right edge or bottom row get no “+”: four across on a wide screen, and two across
 * on a phone, where the empty cells drop out. */
const WIDE = 4;
/** Nearer the top of the screen than this, the tooltip opens below the pointer. */
const FLIP = 150;
const NARROW = 2;
const SHOWN = SLOTS.map(
  (_, i) => SLOTS.slice(0, i).filter((x) => !("empty" in x)).length,
);
const COUNT = SLOTS.filter((x) => !("empty" in x)).length;
function edges(i: number) {
  const wide = i % WIDE === WIDE - 1 || i >= SLOTS.length - WIDE;
  const j = SHOWN[i];
  const narrow = j % NARROW === NARROW - 1 || j >= COUNT - NARROW;
  return {
    "data-edge-wide": wide ? "" : undefined,
    "data-edge-narrow": narrow ? "" : undefined,
  };
}

/**
 * Right after the hero, on white: the studios' logos on a ruled grid after the Wearhouse sign-in
 * (dots behind, thin rules between the cells, a “+” where they cross), with glass pieces in the
 * flower's colours drifting in the cells between. The cells pop in as the grid comes up. Hovering
 * a logo brings up a tooltip that follows the pointer and says what the studio is; a click does
 * nothing yet.
 */
export function Wall() {
  const t = content.wall;
  const grid = useRef<HTMLDivElement>(null);
  // The studio the tooltip is about, kept while it fades out, and whether it is up.
  const [tip, setTip] = useState<Studio | null>(null);
  const [open, setOpen] = useState(false);
  const show = (s: Studio) => {
    setTip(s);
    setOpen(true);
  };
  const hide = () => setOpen(false);

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-in", "");
        seen.disconnect();
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  // The tooltip follows the pointer across the grid.
  const follow = (e: React.PointerEvent) => {
    const el = grid.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--tx", `${e.clientX - r.left}px`);
    el.style.setProperty("--ty", `${e.clientY - r.top}px`);
    el.toggleAttribute("data-below", e.clientY < FLIP);
  };
  // From the keyboard, it sits over the middle of the focused cell.
  const centre = (cell: HTMLElement) => {
    const el = grid.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const c = cell.getBoundingClientRect();
    el.style.setProperty("--tx", `${c.left + c.width / 2 - r.left}px`);
    el.style.setProperty("--ty", `${c.top + c.height / 2 - r.top}px`);
    el.toggleAttribute("data-below", c.top + c.height / 2 < FLIP);
  };

  return (
    <section className="sgw" id="studios-wall">
      <header className="sgw-head">
        <p className="sg-eyebrow">{t.label}</p>
        <h2 className="sgw-title">
          {t.title} <span>{t.text}</span>
        </h2>
      </header>
      <div
        className="sgw-grid"
        ref={grid}
        onPointerMove={follow}
        onPointerLeave={hide}
      >
        {SLOTS.map((slot, i) => {
          const style = { "--n": i } as CSSProperties;
          const edge = edges(i);
          if ("logo" in slot) {
            const s = studios[slot.logo];
            return (
              <button
                key={s.id}
                type="button"
                className="sgw-cell sgw-logo"
                style={style}
                {...edge}
                aria-label={`${s.name}: ${s.line}`}
                onPointerEnter={() => show(s)}
                onFocus={(e) => {
                  centre(e.currentTarget);
                  show(s);
                }}
                onBlur={hide}
              >
                {s.wordmark ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small logos, sized by CSS
                  <img
                    src={s.wordmark.src}
                    alt=""
                    style={{ "--r": s.wordmark.ratio } as CSSProperties}
                  />
                ) : (
                  <span className="sgw-type" aria-hidden>
                    {s.name}
                  </span>
                )}
              </button>
            );
          }
          if ("glass" in slot)
            return (
              <div
                key={`glass-${slot.glass}`}
                className="sgw-cell sgw-glass"
                style={style}
                {...edge}
                aria-hidden
                onPointerEnter={hide}
              >
                {t.glass[slot.glass] ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a cut-out, sized by CSS
                  <img src={t.glass[slot.glass]} alt="" />
                ) : (
                  <span className={`sgw-orb sgw-orb-${slot.glass}`} />
                )}
              </div>
            );
          return (
            <div
              key={`empty-${i}`}
              className="sgw-cell sgw-empty"
              style={style}
              {...edge}
              aria-hidden
              onPointerEnter={hide}
            />
          );
        })}
        <div className="sgw-tip" data-show={open ? "" : undefined} aria-hidden>
          {tip && (
            <>
              <b>{tip.name}</b>
              <span>{tip.line}</span>
              <small>{tip.meta}</small>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
