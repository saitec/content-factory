"use client";

import { content, studios } from "../content";
import { Lines } from "./Lines";
import { useSeen } from "./useSeen";

/**
 * The footer, black like the hero with the same faint grid: the ShopOS logo, the studios, where
 * to write, one line, and along the very bottom a street of warehouses in thin white lines that
 * rises into view as the footer is scrolled to.
 */
export function Footer() {
  const t = content.footer;
  const street = useSeen<HTMLDivElement>();
  return (
    <footer className="sgf">
      <Lines />
      <div className="sgf-in">
        <a className="sgf-home" href={t.home.href} aria-label={t.home.label}>
          <span className="sgb-logo" />
        </a>
        <nav className="sgf-nav" aria-label={t.studios}>
          <p>{t.studios}</p>
          {studios.map((s) =>
            s.link ? (
              <a
                key={s.id}
                href={s.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.name}
              </a>
            ) : (
              <span key={s.id}>{s.name}</span>
            ),
          )}
        </nav>
        <nav className="sgf-nav" aria-label={t.contact}>
          <p>{t.contact}</p>
          {t.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              {...(l.href.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <p className="sgf-place">{t.place}</p>
        <a className="sgf-top" href={t.home.href}>
          {t.top}
        </a>
      </div>
      <div className="sgf-street" ref={street}>
        {/* eslint-disable-next-line @next/next/no-img-element -- one wide drawing, sized by CSS */}
        <img
          src={t.street.src}
          width={t.street.width}
          height={t.street.height}
          alt=""
          loading="lazy"
        />
      </div>
    </footer>
  );
}
