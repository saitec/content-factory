'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

import { content, type Paragraph, type Prop } from '../content';
import { litIndex } from '../lib/scroll';
import { Arrow, Circle, Underline } from './Marks';

/**
 * About, read a paragraph at a time: each waits dim and lights as it reaches
 * the middle of the screen, its words get their yellow mark, a note is
 * written in the margin and its pictures are pinned up either side.
 */
export function Story() {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const rows = [...box.querySelectorAll<HTMLElement>('.mh-para')];
    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const centres = rows.map((r) => {
        const b = r.querySelector('.mh-para-text')!.getBoundingClientRect();
        return b.top + b.height / 2;
      });
      const lit = litIndex(centres, vh / 2, vh * 0.28);
      rows.forEach((r, i) => {
        r.toggleAttribute('data-on', i === lit);
        if (i === lit) r.setAttribute('data-seen', '');
      });
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    box.setAttribute('data-live', '');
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
    <section id="about" className="mh-story" aria-label="About ShopOS">
      <div ref={list} className="mh-story-list">
        {content.story.map((p) => (
          <Para key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}

function Para({ p }: { p: Paragraph }) {
  const at = p.mark ? p.text.indexOf(p.mark.words) : -1;
  return (
    <div className="mh-para" data-lead={p.lead ? '' : undefined}>
      <p className="mh-para-text">
        {at < 0 || !p.mark ? (
          p.text
        ) : (
          <>
            {p.text.slice(0, at)}
            <span className="mh-marked">
              {p.mark.words}
              {p.mark.how === 'circle' ? <Circle /> : <Underline />}
            </span>
            {p.text.slice(at + p.mark.words.length)}
          </>
        )}
        {p.note ? (
          <span className="mh-pen mh-note" data-side={p.note.side}>
            <Arrow />
            {p.note.text}
          </span>
        ) : null}
      </p>
      {p.props?.map((prop) => (
        <Pinned key={prop.src} prop={prop} />
      ))}
    </div>
  );
}

function Pinned({ prop }: { prop: Prop }) {
  return (
    <figure
      className="mh-prop"
      data-kind={prop.kind}
      data-side={prop.side}
      style={{ '--top': `${prop.top}%`, '--w': `${prop.width}px`, '--tilt': `${prop.tilt}deg`, '--out': `${prop.out}px` } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={prop.src} alt={prop.alt} loading="lazy" decoding="async" />
      {prop.caption ? <figcaption className="mh-pen">{prop.caption}</figcaption> : null}
    </figure>
  );
}
