"use client";

import Link from "next/link";
import { type FormEvent, Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { content } from "../content";
import { Letters } from "./Letters";
import { useSeen } from "./useSeen";
import { Wordmark } from "./Wordmark";

const t = content.contact;

/** The reader's own time as "14:05", kept to the minute; blank until the page is live. */
const clock = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const everyMinute = (tell: () => void) => {
  const id = setInterval(tell, 15_000);
  return () => clearInterval(id);
};
const never = () => () => {};

/**
 * A sentence to finish rather than a form to fill in. Nothing is sent from here: it opens the
 * reader's own mail, with the sentence written out, for them to send.
 */
function Ask() {
  const a = t.ask;
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const said = new FormData(e.currentTarget).getAll("said").map((v) => String(v).trim());
    const body = `${a.parts.map((p, i) => `${p} ${said[i]}`).join(" ")}.`;
    const subject = `${a.subject} ${said[1]}`;
    window.location.href = `mailto:${t.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <form className="sgc-ask" onSubmit={send}>
      <p>
        {a.blanks.map((b, i) => (
          <Fragment key={b.name}>
            {a.parts[i]}{" "}
            {/* The blank is as wide as what is in it: the same words sit unseen under the field. */}
            <label data-said={b.hint}>
              <input
                name="said"
                aria-label={b.name}
                placeholder={b.hint}
                required
                autoComplete={["name", "organization", "off"][i]}
                onInput={(e) => {
                  const el = e.currentTarget;
                  if (el.parentElement) el.parentElement.dataset.said = el.value || b.hint;
                }}
              />
            </label>
            {i === a.blanks.length - 1 ? "." : " "}
          </Fragment>
        ))}
      </p>
      <button type="submit">
        {a.send}
        <svg viewBox="0 0 16 16" aria-hidden>
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </button>
    </form>
  );
}

/**
 * How the page ends: the black that Memory closed into, with one line, the sentence that writes to
 * us, the plain ways to, and our name beside the way to the About page. Under that sheet the last screen is already waiting, and is uncovered as the sheet scrolls
 * away: a calm film that fills the screen, with the city, the name and the reader's own time along
 * the top and one line across it.
 */
export function Contact() {
  const [copied, setCopied] = useState(false);

  // The film is only fetched when the last screen is near, and never for someone who asked for calm.
  const [scene, near] = useSeen<HTMLDivElement>("100% 0px");
  const film = useRef<HTMLVideoElement>(null);
  // The clock only runs once the last screen is near.
  const time = useSyncExternalStore(
    near ? everyMinute : never,
    clock,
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
        <h2 className="sgc-line">
          <span className="sg-sr">{t.line}</span>
          <Letters text={t.line} />
        </h2>
        <Ask />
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
        <div className="sgc-about">
          <Wordmark />
          <nav className="sgc-pages" aria-label="More pages">
            {t.pages.map((p) => (
              <Link key={p.href} href={p.href}>
                {p.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="sgc-scene" ref={scene}>
        <video ref={film} poster={t.scene.still} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
        <p className="sgc-place">
          <span>{t.city}</span>
          <span>{t.place}</span>
          <span>
            {t.time} <time suppressHydrationWarning>{time}</time>
          </span>
        </p>
        <p className="sgc-end">
          <span className="sg-sr">{t.scene.line}</span>
          <Letters text={t.scene.line} />
        </p>
      </div>
    </footer>
  );
}
