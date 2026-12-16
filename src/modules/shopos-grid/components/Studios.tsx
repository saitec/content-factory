"use client";

import Image from "next/image";
import {
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { content, filters, studios, type Studio } from "../content";
import { filterStudios } from "../lib/grid";
import { Crosses } from "./Decor";

/**
 * The studios as a templates panel: a sidebar with a count, a search and the
 * categories, and a grid of grey cells, each a poster on a grainy gradient. Hover
 * blurs the art and shows “Open”; a click opens a sheet with the whole story.
 */
export function Studios() {
  const t = content.studios;
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Studio | null>(null);
  const shown = useMemo(
    () => filterStudios(studios, category, query),
    [category, query],
  );

  return (
    <section className="sgs" id="studios">
      <div className="sg-box sgs-panel">
        <Crosses />
        <aside className="sgs-side">
          <h2 className="sgs-title">
            {t.title}
            <sup>{studios.length}</sup>
          </h2>
          <label className="sgs-search">
            <svg viewBox="0 0 16 16" aria-hidden>
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5 14 14" />
            </svg>
            <input
              type="search"
              placeholder={t.search}
              aria-label={t.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <ul className="sgs-filters">
            {filters.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  aria-pressed={category === f.id}
                  onClick={() => setCategory(f.id)}
                >
                  {f.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="sgs-help">
            <p className="sgs-help-title">{t.help.title}</p>
            <p>{t.help.text}</p>
            <a className="sg-btn sg-btn-line" href={t.help.href}>
              {t.help.label}
            </a>
          </div>
        </aside>

        <div className="sgs-grid">
          {shown.map((s) => (
            <button
              key={s.id}
              type="button"
              className="sgs-cell"
              onClick={() => setOpen(s)}
              aria-label={`${t.open} ${s.name}`}
            >
              <span className="sgs-cat">
                {filters.find((f) => f.id === s.category)?.label}
              </span>
              <span
                className="sgs-art sg-grain"
                style={
                  { "--g1": s.glow[0], "--g2": s.glow[1] } as CSSProperties
                }
              >
                <span className="sgs-card">
                  <Image
                    src={s.poster}
                    alt=""
                    width={1600}
                    height={1000}
                    sizes="(max-width: 800px) 80vw, 30vw"
                  />
                </span>
                <span className="sgs-open">{t.open}</span>
              </span>
              <span className="sgs-name">
                <b>{s.name}</b>
                <span>{s.meta}</span>
              </span>
            </button>
          ))}
          {shown.length === 0 && <p className="sgs-empty">{t.empty}</p>}
        </div>
      </div>
      <Sheet studio={open} onClose={() => setOpen(null)} />
    </section>
  );
}

/** The detail sheet: the poster (or its clip), the studio in a few lines, and the way there. */
function Sheet({
  studio,
  onClose,
}: {
  studio: Studio | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = content.studios;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (studio && !d.open) d.showModal();
    if (!studio && d.open) d.close();
  }, [studio]);

  return (
    <dialog
      ref={ref}
      className="sgs-sheet"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-lenis-prevent
    >
      {studio && (
        <div className="sgs-sheet-in">
          <div
            className="sgs-sheet-art sg-grain"
            style={
              {
                "--g1": studio.glow[0],
                "--g2": studio.glow[1],
              } as CSSProperties
            }
          >
            {studio.video ? (
              <video autoPlay muted loop playsInline poster={studio.poster}>
                <source src={studio.video.webm} type="video/webm" />
                <source src={studio.video.mp4} type="video/mp4" />
              </video>
            ) : (
              <Image
                src={studio.poster}
                alt={studio.name}
                width={1600}
                height={1000}
                sizes="(max-width: 800px) 90vw, 50vw"
              />
            )}
          </div>
          <div className="sgs-sheet-text">
            <p className="sg-eyebrow">{studio.meta}</p>
            <h3>{studio.name}</h3>
            <p className="sgs-sheet-line">{studio.line}</p>
            <p>{studio.detail}</p>
            <div className="sgs-sheet-actions">
              {studio.link ? (
                <a
                  className="sg-btn sg-btn-blue"
                  href={studio.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.visit}
                </a>
              ) : (
                <span className="sg-btn sg-btn-line" aria-disabled>
                  {t.soon}
                </span>
              )}
              <button
                type="button"
                className="sg-btn sg-btn-line"
                onClick={onClose}
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
