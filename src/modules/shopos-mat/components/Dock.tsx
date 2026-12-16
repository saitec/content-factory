'use client';

import { useEffect, useState } from 'react';

import { content } from '../content';

/** The black tab along the bottom and the chapter label top left: where you are on the page, in pixel type. */
export function Dock() {
  const [here, setHere] = useState(content.nav[0].id);

  useEffect(() => {
    const els = content.nav.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    let raf = 0;
    const frame = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let cur = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      if (cur) setHere(cur);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
    };
  }, []);

  return (
    <>
      {/* The chapter you are in, top left, as on a cutting mat's corner. */}
      <p className="mh-chapter" aria-hidden="true">
        {`//${here}`}
      </p>
      <nav className="mh-dock" aria-label="Main">
      {content.nav.map((n) => (
        <a key={n.id} href={`#${n.id}`} aria-current={here === n.id ? 'true' : undefined}>
          {n.label}
        </a>
      ))}
      </nav>
    </>
  );
}
