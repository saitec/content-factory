'use client';

import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/lib/motion';

import { content, type Studio } from '../content';
import { progress, wipeRadius } from '../lib/scroll';
import { useReveal } from '../lib/useReveal';
import { Doodle } from './Doodle';

/**
 * "Check out the studios" on the paper, then, as the page scrolls on, ink
 * spreads from the arrow in a circle until the screen is dark, and the
 * studios come up in a bento on it. The nav inks over while it sits on the
 * dark. Under reduced motion there is no circle: the dark simply follows.
 */
export function Studios() {
  const wipe = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLSpanElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const w = wipe.current;
    const st = stage.current;
    const pane = ink.current;
    const a = arrow.current;
    const dark = room.current;
    if (!w || !st || !pane || !a || !dark) return;
    const nav = document.querySelector<HTMLElement>('.sp-nav-pill');
    let raf = 0;

    const frame = () => {
      raf = 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const navY = nav ? nav.getBoundingClientRect().top + nav.offsetHeight / 2 : 40;
      const navX = vw / 2;
      let onDark = false;
      if (!still) {
        const box = w.getBoundingClientRect();
        const p = progress(box.top, box.height, vh);
        const sb = st.getBoundingClientRect();
        const ab = a.getBoundingClientRect();
        const x = ab.left + ab.width * 0.85 - sb.left;
        const y = ab.top + ab.height / 2 - sb.top;
        const r = wipeRadius(p, vw, vh);
        pane.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
        st.style.setProperty('--sp-wipe', p.toFixed(3));
        const covered = Math.hypot(navX - (sb.left + x), navY - (sb.top + y)) < r;
        onDark = covered && sb.top <= navY && sb.bottom >= navY;
      }
      const rb = dark.getBoundingClientRect();
      if (rb.top <= navY && rb.bottom >= navY) onDark = true;
      nav?.toggleAttribute('data-dark', onDark);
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
      nav?.removeAttribute('data-dark');
    };
  }, [still]);

  return (
    <section id="studios" className="sp-studios" aria-labelledby="sp-studios-title">
      <div ref={wipe} className="sp-wipe">
        <div ref={stage} className="sp-wipe-stage">
          <p className="sp-wipe-call">
            {content.studiosCall}
            <span ref={arrow} className="sp-wipe-arrow">
              <Doodle name="arrow" />
            </span>
          </p>
          <div ref={ink} className="sp-wipe-ink" aria-hidden="true" />
        </div>
      </div>
      <div ref={room} className="sp-room">
        <h2 id="sp-studios-title" className="sp-room-title">
          Meet the studios.
        </h2>
        <ul className="sp-bento">
          {content.studios.map((s) => (
            <Tile key={s.id} s={s} still={still} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Tile({ s, still }: { s: Studio; still: boolean }) {
  const ref = useReveal<HTMLLIElement>(0.2);
  // Inside a link the name and line say it; the picture would only repeat it.
  const alt = s.link ? '' : s.alt;
  const body = (
    <>
      <span className="sp-tile-pic">
        {s.video && !still ? (
          <video autoPlay muted loop playsInline preload="metadata" poster={s.poster} aria-hidden={s.link ? true : undefined} aria-label={s.link ? undefined : s.alt}>
            <source src={`${s.video}.webm`} type="video/webm" />
            <source src={`${s.video}.mp4`} type="video/mp4" />
          </video>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.poster} alt={alt} loading="lazy" decoding="async" />
        )}
      </span>
      <span className="sp-tile-text">
        <span className="sp-tile-name">{s.name}</span>
        <span className="sp-tile-line">{s.line}</span>
      </span>
      {s.link ? (
        <span className="sp-tile-note" aria-hidden="true">
          visit ↗
        </span>
      ) : (
        <span className="sp-tile-note">soon</span>
      )}
      {s.link ? <span className="sp-sr"> (opens in a new tab)</span> : null}
    </>
  );
  return (
    <li ref={ref} className="sp-tile" data-size={s.size}>
      {s.link ? (
        <a href={s.link} target="_blank" rel="noreferrer" className="sp-tile-in">
          {body}
        </a>
      ) : (
        <div className="sp-tile-in">{body}</div>
      )}
    </li>
  );
}
