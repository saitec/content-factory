"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { content } from "../content";
import { useSeen } from "./useSeen";

const t = content.contact;

/** The time at the studio as "14:05", kept to the minute; blank until the page is live. */
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: t.zone.name,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const everyMinute = (tell: () => void) => {
  const id = setInterval(tell, 15_000);
  return () => clearInterval(id);
};
const never = () => () => {};

/**
 * How the page ends, after littleplains.com: a tall building that draws itself as it is reached,
 * one line under it and where to write. Under that sheet the last screen is already waiting, and
 * is uncovered as the sheet scrolls away: a calm film that fills the screen, with the city, the
 * name and the time there along the top and the hero's line across it.
 */
export function Contact() {
  // The drawing starts the moment it loads, so it is only loaded once it is on screen.
  const [pic, seen] = useSeen<HTMLDivElement>("0px 0px -25% 0px");
  const [copied, setCopied] = useState(false);

  // The film is only fetched when the last screen is near, and never for someone who asked for calm.
  const [scene, near] = useSeen<HTMLDivElement>("100% 0px");
  const film = useRef<HTMLVideoElement>(null);
  // The clock only runs once the last screen is near.
  const time = useSyncExternalStore(
    near ? everyMinute : never,
    () => clock.format(new Date()),
    () => "",
  );
  useEffect(() => {
    const v = film.current;
    if (!near || !v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.src = t.scene.film;
    v.play().catch(() => {});
  }, [near]);

  const copy = () => {
    navigator.clipboard?.writeText(t.mail).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <footer className="sgc" id="contact">
      <div className="sgc-in">
        <div className="sgc-pic" ref={pic}>
          {seen && (
            // eslint-disable-next-line @next/next/no-img-element -- a drawing that animates itself
            <img src={t.picture.src} width={t.picture.width} height={t.picture.height} alt="" />
          )}
        </div>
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
      <div className="sgc-scene" ref={scene}>
        <video ref={film} poster={t.scene.still} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
        <p className="sgc-place">
          <span>{t.city}</span>
          <span>{t.place}</span>
          <span>
            {t.zone.label} <time suppressHydrationWarning>{time}</time> {t.zone.short}
          </span>
        </p>
        <p className="sgc-end">{t.scene.line}</p>
      </div>
    </footer>
  );
}
