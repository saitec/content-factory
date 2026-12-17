"use client";

import { useState } from "react";

import { content } from "../content";
import { useSeen } from "./useSeen";

/**
 * Where to write, open on the page with no frame round it: the warehouse as a fine line drawing,
 * one line under it, and the address. The dots fade out softly behind it.
 */
export function Contact() {
  const t = content.contact;
  const box = useSeen<HTMLDivElement>();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(t.mail).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <section className="sgc" id="contact">
      <div className="sg-col sgc-in" ref={box}>
        {/* eslint-disable-next-line @next/next/no-img-element -- one small drawing, sized by CSS */}
        <img
          className="sgc-pic"
          src={t.picture.src}
          width={t.picture.width}
          height={t.picture.height}
          alt=""
          loading="lazy"
        />
        <p className="sgc-line">{t.line}</p>
        <p className="sgc-way">
          <a href={`mailto:${t.mail}`}>{t.mail}</a>
          <button
            type="button"
            className="sgc-copy"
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
        <p className="sgc-way">
          <a href={t.link.href} target="_blank" rel="noopener noreferrer">
            {t.link.label}
          </a>
          <span>{t.link.text}</span>
        </p>
      </div>
    </section>
  );
}
