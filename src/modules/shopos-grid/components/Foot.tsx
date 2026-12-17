"use client";

import { useState } from "react";

import { content } from "../content";
import { useSeen } from "./useSeen";

/** The foot of the page: the warehouse, one line, and where to write. */
export function Foot() {
  const t = content.foot;
  const box = useSeen<HTMLDivElement>();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(t.mail).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <footer className="sgf" id="contact">
      <div className="sg-col sgf-in" ref={box} data-snap>
        {/* eslint-disable-next-line @next/next/no-img-element -- one small drawing, sized by CSS */}
        <img
          className="sgf-pic"
          src={t.picture.src}
          width={t.picture.width}
          height={t.picture.height}
          alt=""
          loading="lazy"
        />
        <p className="sgf-line">{t.line}</p>
        <p className="sgf-way">
          <a href={`mailto:${t.mail}`}>{t.mail}</a>
          <button
            type="button"
            className="sgf-copy"
            onClick={copy}
            aria-label={copied ? t.copied : t.copy}
            data-done={copied ? "" : undefined}
          >
            <svg viewBox="0 0 16 16" aria-hidden>
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" />
              <path d="M10.5 3.5v-.4a1.6 1.6 0 0 0-1.6-1.6H4.1a1.6 1.6 0 0 0-1.6 1.6v4.8a1.6 1.6 0 0 0 1.6 1.6h.4" />
            </svg>
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </button>
          <span>{t.mailFor}</span>
        </p>
        <p className="sgf-way">
          <a href={t.link.href} target="_blank" rel="noopener noreferrer">
            {t.link.label}
          </a>
          <span>{t.link.text}</span>
        </p>
        <p className="sgf-place">{t.place}</p>
      </div>
    </footer>
  );
}
