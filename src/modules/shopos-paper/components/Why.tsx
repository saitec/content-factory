'use client';

import { useEffect, useRef } from 'react';

import { content } from '../content';
import { Doodle } from './Doodle';

/**
 * Why we exist, read one line at a time: every line waits in grey and lights
 * up as it reaches the middle of the screen. Its key words get a crayon
 * underline and its doodle pops up in the margin beside it.
 */
export function Why() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const rows = [...ol.querySelectorAll<HTMLElement>('.sp-why-row')];
    let raf = 0;
    const frame = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let best: HTMLElement | null = null;
      let bestD = window.innerHeight * 0.32;
      for (const r of rows) {
        const b = r.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = r;
        }
      }
      // Once a line has lit it stays drawn: only the brightness moves on.
      for (const r of rows) {
        r.toggleAttribute('data-on', r === best);
        if (r === best) r.setAttribute('data-seen', '');
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    ol.setAttribute('data-live', '');
    frame();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  return (
    <section id="why" className="sp-why" aria-labelledby="sp-why-title">
      <h2 id="sp-why-title" className="sp-why-title">
        <span className="sp-why-title-in">
          {content.labels.why}
          <Doodle name="loop" className="sp-why-loop" delay={0.2} />
        </span>
      </h2>
      <ol ref={list} className="sp-why-list">
        {content.why.map((w) => {
          const at = w.text.indexOf(w.mark);
          return (
            <li key={w.id} className="sp-why-row" data-side={w.side}>
              <p className="sp-why-line">
                {w.text.slice(0, at)}
                <span className="sp-why-mark">
                  {w.mark}
                  <svg className="sp-why-under" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 8 C40 3 80 4 120 7 S180 10 197 4" pathLength={1} />
                  </svg>
                </span>
                {w.text.slice(at + w.mark.length)}
              </p>
              <Doodle name={w.doodle} className="sp-why-art" />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
