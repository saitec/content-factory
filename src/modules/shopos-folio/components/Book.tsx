'use client';

import { useLenis } from 'lenis/react';
import { useMemo, useRef, useState } from 'react';

import { content, type Kind } from '../content';
import { organized, scatter } from '../lib/desk';
import { Mark } from './Ink';

type Tab = 'all' | Kind;

/**
 * The studios as a stamp book. The left page is lined, with a note to pick a stamp or the
 * chosen studio's details; the right page is grid paper with a stamp for each studio, which
 * can be put away neatly or shuffled, and filtered by the tabs down its edge.
 */
export function Book() {
  const { kicker, title, body, prompt, tabs, foot } = content.book;
  const studios = content.studios;
  const [seed, setSeed] = useState<number | null>(3);
  const [tab, setTab] = useState<Tab>('all');
  const [picked, setPicked] = useState<string | null>(null);
  const lies = useMemo(() => (seed === null ? organized(studios.length) : scatter(seed, studios.length)), [seed, studios.length]);
  const studio = studios.find((s) => s.id === picked);
  const left = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  // Where the pages stack, the details sit above the stamps: bring them into view.
  const pick = (id: string) => {
    setPicked(id);
    const page = left.current;
    if (!page || !window.matchMedia('(max-width: 1100px)').matches) return;
    if (lenis) lenis.scrollTo(page, { offset: -70 });
    else page.scrollIntoView({ block: 'start' });
  };

  return (
    <section className="fh-book-wrap" id="studios">
      <div className="fh-book" data-reveal>
        <div className="fh-page fh-page-left" ref={left}>
          <p className="fh-kicker">{kicker}</p>
          <h2 className="fh-book-title">{title}</h2>
          <p className="fh-book-body">{body}</p>
          {studio ? (
            <article className="fh-detail" key={studio.id} aria-live="polite">
              <p className="fh-label">{studio.meta}</p>
              <h3>{studio.name}</h3>
              <p>{studio.line}</p>
              <div className="fh-detail-foot">
                {studio.link ? (
                  <a className="fh-pill" href={studio.link} target="_blank" rel="noreferrer">
                    Visit {studio.name} ↗
                  </a>
                ) : (
                  <span className="fh-pill fh-pill-quiet">Coming soon</span>
                )}
                <button type="button" className="fh-text-btn" onClick={() => setPicked(null)}>
                  put it back
                </button>
              </div>
            </article>
          ) : (
            <div className="fh-prompt" aria-hidden="true">
              <span className="fh-ghost" />
              <span className="fh-ghost fh-ghost-2" />
              <p className="fh-pen">
                {prompt[0]}
                <br />
                {prompt[1]}
              </p>
              <Mark how="curly" className="fh-prompt-arrow" />
            </div>
          )}
        </div>

        <div className="fh-page fh-page-right">
          <div className="fh-holes" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} />
            ))}
          </div>
          <div className="fh-tools">
            <button type="button" className="fh-tool" aria-pressed={seed === null} onClick={() => setSeed(null)}>
              <GridIcon /> organize
            </button>
            <button type="button" className="fh-tool" onClick={() => setSeed((s) => ((s ?? 3) * 7 + 5) % 997)}>
              <ShuffleIcon /> shuffle
            </button>
          </div>
          <div className="fh-sheet">
            {studios.map((s, i) => {
              const lie = lies[i];
              const dim = tab !== 'all' && !s.kinds.includes(tab);
              return (
                <button
                  key={s.id}
                  type="button"
                  className="fh-stamp-hold"
                  aria-pressed={picked === s.id}
                  aria-label={`${s.name}: ${s.meta}`}
                  disabled={dim}
                  data-dim={dim || undefined}
                  onClick={() => pick(s.id)}
                  style={{ '--x': lie.x, '--y': lie.y, '--r': `${lie.r}deg`, zIndex: picked === s.id ? 20 : i + 1 } as React.CSSProperties}
                >
                  <span className="fh-stamp">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.poster} alt="" loading="lazy" />
                    <span className="fh-stamp-name">{s.name}</span>
                    <span className="fh-stamp-no">no. {String(i + 1).padStart(2, '0')}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="fh-tabs" role="tablist" aria-label="Kinds of studio">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className="fh-tab"
                style={{ '--tone': t.tone } as React.CSSProperties}
                onClick={() => {
                  setTab(t.id);
                  if (t.id !== 'all' && studio && !studio.kinds.includes(t.id)) setPicked(null);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="fh-page-foot">
            <span>{foot[0]}</span>
            <span>{foot[1]}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z" />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M1 4h3c4 0 5 8 9 8h2M1 12h3c1.6 0 2.6-1.3 3.4-3M9.6 6c.8-1.2 1.8-2 3.4-2h2M13 2l2 2-2 2M13 10l2 2-2 2" />
    </svg>
  );
}
