"use client";

import type { CSSProperties } from "react";

import { content } from "../content";
import { Brands } from "./Brands";
import { useSeen } from "./useSeen";

const IMG = "/images/shopos-grid/cases";

/**
 * On the black, straight under its title (Outcomes.tsx): the case studies, two across, as Bending
 * Spoons' product cards. Each is one solid
 * colour, with the brand's logo, what it moved, how, and a
 * photo running off the corner. Then every brand we've worked with (Brands.tsx).
 */
export function Cases() {
  const t = content.cases;
  const [grid, seen] = useSeen<HTMLDivElement>();
  return (
    <section className="sgk" id="work" aria-label={t.title}>
      <div className="sgk-in">
        <div className="sgk-grid" ref={grid} data-in={seen ? "" : undefined}>
          {t.items.map((c, i) => (
            <a
              key={c.client}
              className="sgk-card"
              href={c.href}
              style={{ "--bg": c.bg, "--n": i % 2 } as CSSProperties}
            >
              <span className="sgk-head">
                {c.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a logo, sized by CSS
                  <img
                    className="sgk-logo"
                    src={`${IMG}/logos/${c.logo.src}`}
                    alt={c.client}
                    style={{ "--s": Math.sqrt(c.logo.ratio) } as CSSProperties}
                  />
                ) : (
                  <b className="sgk-name">{c.client}</b>
                )}
                <span className="sgk-more">
                  {t.more}
                  <svg viewBox="0 0 16 16" aria-hidden>
                    <path d="M4.5 11.5l7-7M6 4.5h5.5V10" />
                  </svg>
                </span>
              </span>
              <span className="sgk-story">
                <strong>{c.result}</strong>
                {c.how.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </span>
              <span className="sgk-photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- sized by CSS */}
                <img src={`${IMG}/${c.photo}.webp`} alt="" loading="lazy" />
              </span>
            </a>
          ))}
        </div>
        <Brands />
      </div>
    </section>
  );
}
