'use client';

import { useLenis } from 'lenis/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { useReducedMotion } from '@/lib/motion';

import { content } from '../content';
import { studioAt, studioTarget } from '../lib/scroll';

/**
 * The studios, as a desk of folders: the section pins and scrolling deals
 * them out one at a time, a big card on the left and what the studio does
 * on the right, while its folder lifts from the row along the bottom.
 * A folder can be clicked to go straight to its studio.
 */
export function Studios() {
  const { studios } = content;
  const section = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const still = useReducedMotion();
  const lenis = useLenis();

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const b = el.getBoundingClientRect();
      setOn(studioAt(b.top, b.height, window.innerHeight, studios.length));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [studios.length]);

  const go = (i: number) => {
    const el = section.current;
    if (!el) return;
    const y = studioTarget(el.getBoundingClientRect().top + window.scrollY, el.offsetHeight, window.innerHeight, studios.length, i);
    if (lenis) lenis.scrollTo(y, { duration: 0.9 });
    else window.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <section ref={section} id="studios" className="mh-studios" style={{ '--n': studios.length } as CSSProperties} aria-labelledby="mh-studios-title">
      <div className="mh-desk">
        <h2 id="mh-studios-title" className="mh-sr">
          {content.studiosLabel}
        </h2>
        <ul className="mh-cases">
          {studios.map((s, i) => (
            <li key={s.id} className="mh-case" data-on={i === on ? '' : undefined} aria-hidden={i === on ? undefined : true}>
              <div className="mh-case-pic">
                {s.video && !still ? (
                  <video autoPlay muted loop playsInline preload="metadata" poster={s.poster} aria-label={s.alt}>
                    <source src={`${s.video}.webm`} type="video/webm" />
                    <source src={`${s.video}.mp4`} type="video/mp4" />
                  </video>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.poster} alt={s.alt} loading="lazy" decoding="async" />
                )}
              </div>
              <div className="mh-case-text">
                <p className="mh-pixel mh-case-meta">{s.meta}</p>
                <h3 className="mh-case-name">{s.name}</h3>
                <p className="mh-case-line">{s.line}</p>
                <ul className="mh-tags">
                  {s.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                {s.link ? (
                  <a className="mh-visit" href={s.link} target="_blank" rel="noreferrer" tabIndex={i === on ? undefined : -1}>
                    Visit {s.name} ↗<span className="mh-sr"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="mh-pen mh-soon">coming soon, promise</span>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="mh-folders" role="tablist" aria-label="Studios">
          {studios.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === on}
              aria-label={s.name}
              className="mh-folder"
              data-on={i === on ? '' : undefined}
              style={{ '--c': s.folder, '--i': i } as CSSProperties}
              onClick={() => go(i)}
            >
              <span className="mh-folder-tab">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.sticker} alt="" />
              </span>
              <span className="mh-folder-body" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
