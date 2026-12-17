"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { content, studios, type Studio } from "../content";
import { DotWall } from "./DotWall";

/** Dots 12px apart (a plus every 144px) on a wide screen; on a phone, two cells fill the width. */
const WIDE = 820;
const DOTS = 12;
const PER = 12;
/** Nearer the top of the screen than this, the tooltip opens below the pointer. */
const FLIP = 260;

/**
 * Right after the hero: one small line, then every studio's logo in a block on the Warehouse wall,
 * each cell running from plus to plus. Hovering a logo brings up a tooltip with a picture of the
 * studio and what it does; a click opens the studio's own site.
 */
export function Wall() {
  const t = content.wall;
  const grid = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Studio | null>(null);
  const [open, setOpen] = useState(false);
  const [cell, setCell] = useState(DOTS);

  // The spacing of the dots, so that the block is a whole number of plus marks wide.
  useEffect(() => {
    const fit = () =>
      setCell(
        window.innerWidth >= WIDE
          ? DOTS
          : Math.floor((window.innerWidth - 32) / 2) / PER,
      );
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-in", "");
        seen.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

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
    el.toggleAttribute("data-below", y < FLIP);
  };

  return (
    <section
      className="sgw"
      id="studios"
      style={{ "--G": `${cell * PER}px` } as CSSProperties}
    >
      <DotWall anchor={grid} cell={cell} />
      <div className="sgw-in">
        <p className="sgw-title">
          {t.title[0]}
          <br />
          {t.title[1]}
        </p>
        <div
          className="sgw-grid"
          ref={grid}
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
