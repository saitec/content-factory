"use client";

import { type CSSProperties, useState } from "react";

import { content, studios, type Studio } from "../content";
import { useSeen } from "./useSeen";

/** With less room than this above the pointer, the tooltip opens below it. */
const FLIP = 270;

/**
 * Right after the hero: one small line, then every studio's logo in a block on the Warehouse wall
 * (Sheet.tsx draws it and sets the cell size), each cell running from plus to plus. Hovering a logo brings up a tooltip with a picture of the
 * studio and what it does; a click opens the studio's own site.
 */
export function Wall() {
  const t = content.wall;
  const grid = useSeen<HTMLDivElement>();
  const [tip, setTip] = useState<Studio | null>(null);
  const [open, setOpen] = useState(false);

  const show = (s: Studio) => {
    setTip(s);
    setOpen(true);
  };
  const hide = () => setOpen(false);
  // The tooltip follows the pointer, or sits over the middle of a cell reached by keyboard.
  const at = (x: number, y: number) => {
    const el = grid.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--tx", `${x - r.left}px`);
    el.style.setProperty("--ty", `${y - r.top}px`);
    // Room above runs to the top of the screen or of the white page, whichever is nearer: the
    // tooltip never reaches up into the black hero.
    const page = el.closest(".sg-sheet")?.getBoundingClientRect().top ?? 0;
    el.toggleAttribute("data-below", y - Math.max(0, page) < FLIP);
  };

  return (
    <section className="sgw" id="studios">
      <div className="sg-col">
        <p className="sgw-title">{t.title}</p>
        <div
          className="sgw-grid"
          ref={grid}
          data-anchor
          onPointerMove={(e) => at(e.clientX, e.clientY)}
          onPointerLeave={hide}
        >
          {studios.map((s, i) => {
            const style = { "--n": i } as CSSProperties;
            const logo = s.wordmark ? (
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
            );
            const events = {
              onPointerEnter: () => show(s),
              onFocus: (e: React.FocusEvent<HTMLElement>) => {
                const c = e.currentTarget.getBoundingClientRect();
                at(c.left + c.width / 2, c.top + c.height / 2);
                show(s);
              },
              onBlur: hide,
            };
            return s.link ? (
              <a
                key={s.id}
                className="sgw-cell"
                style={style}
                href={s.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${s.name}: ${s.line}`}
                {...events}
              >
                {logo}
              </a>
            ) : (
              <div
                key={s.id}
                className="sgw-cell"
                style={style}
                tabIndex={0}
                aria-label={`${s.name}: ${s.line}`}
                {...events}
              >
                {logo}
              </div>
            );
          })}
          <div
            className="sgw-tip"
            data-show={open ? "" : undefined}
            aria-hidden
          >
            {tip && (
              <>
                <span className="sgw-tip-pic">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small picture in a tooltip */}
                  <img src={tip.poster} alt="" />
                </span>
                <b>{tip.name}</b>
                <span>{tip.line}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
