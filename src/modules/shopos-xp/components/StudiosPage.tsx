'use client';

import { useEffect, useRef } from 'react';

import { content, studios, type Studio } from '../content';

const sp = content.studiosPage;

function Media({ s }: { s: Studio }) {
  const inner = (
    <>
      {s.video ? (
        <video className="xps-img" autoPlay muted loop playsInline preload="metadata" poster={s.poster}>
          <source src={s.video.webm} type="video/webm" />
          <source src={s.video.mp4} type="video/mp4" />
        </video>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="xps-img" src={s.poster} alt={`${s.name}: ${s.line}`} loading="lazy" draggable={false} />
      )}
    </>
  );
  return s.link ? (
    <a className="xps-media" href={s.link} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden>
      {inner}
    </a>
  ) : (
    <div className="xps-media">{inner}</div>
  );
}

/**
 * The studios, on black and away from the watercolours: one large card each, after
 * immersive-g.com's project list, the work on one side and the words on the other, taking turns.
 */
export function StudiosPage() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute('data-in', 'true');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.2 },
    );
    el.querySelectorAll('[data-in]').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="xps" id="studios" aria-labelledby="xps-title">
      <header className="xps-head" data-in="false">
        <p className="xps-label">{sp.label}</p>
        <h2 className="xps-title" id="xps-title">
          {sp.title}
        </h2>
        <p className="xps-intro">{sp.intro}</p>
      </header>

      <div className="xps-list">
        {studios.map((s, i) => (
          <article key={s.id} className="xps-card" data-side={i % 2 ? 'right' : 'left'} data-in="false">
            <Media s={s} />
            <div className="xps-text">
              <p className="xps-index">
                {String(i + 1).padStart(2, '0')} <span>/ {String(studios.length).padStart(2, '0')}</span>
              </p>
              <h3 className="xps-name">{s.name}</h3>
              <p className="xps-line">{s.line}</p>
              <p className="xps-detail">{s.detail}</p>
              <p className="xps-meta">{s.meta}</p>
              {s.link ? (
                <a className="xps-link" href={s.link} target="_blank" rel="noreferrer">
                  {sp.visit} {s.name} <span aria-hidden>↗</span>
                </a>
              ) : (
                <p className="xps-soon">{sp.soon}</p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
