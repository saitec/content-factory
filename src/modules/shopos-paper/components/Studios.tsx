'use client';

import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/lib/motion';

import { content, type Studio } from '../content';
import { progress, starPoints, wipeRadius } from '../lib/scroll';
import { useReveal } from '../lib/useReveal';
import { Doodle } from './Doodle';

/**
 * "Check out the studios" on the paper, then, as the page scrolls on, a
 * black star comes out of the arrow, spinning as it grows until the screen
 * is dark, and the
 * studios come up in a bento on it. The nav inks over while it sits on the
 * dark. Under reduced motion there is no star: the dark simply follows.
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
        // Eight tips, like the asterisk in the ShopOS mark, half a turn over the wipe.
        const star = starPoints(x, y, r, 8, p * 0.5);
        pane.style.clipPath = `polygon(${star.map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`).join(',')})`;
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
      <div ref={room} className="sp-sec sp-room">
        <p className="sp-rail">{content.labels.studios}</p>
        <div className="sp-col">
          <h2 id="sp-studios-title" className="sp-big">
            Meet the studios.
          </h2>
          <ul className="sp-bento">
            {content.studios.map((s) => (
              <Tile key={s.id} s={s} still={still} />
            ))}
          </ul>
        </div>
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
      <span className="sp-tile-name">
        {s.name}
        <span className="sp-tile-note">{s.link ? 'Visit ↗' : 'Soon'}</span>
      </span>
      <span className="sp-tile-line">{s.line}</span>
      {s.link ? <span className="sp-sr"> (opens in a new tab)</span> : null}
    </>
  );
  return (
    <li ref={ref} className="sp-tile">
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
