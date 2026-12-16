'use client';

import { useEffect, useRef } from 'react';

import { content } from '../content';
import { lineFade } from '../lib/xp';

type Line = { text: string; kind: 'line' | 'from' | 'gap' };

/**
 * The words in full, on a sheet of paper over the scene: big type that you
 * scroll on its own, blurring away at the top and bottom of the screen, with a
 * Back on a grey wash at the left.
 */
export function PoemView({ lines, onClose }: { lines: Line[]; onClose: () => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const h = box.clientHeight;
      const edge = h * 0.22;
      const top = box.scrollTop;
      lineRefs.current.forEach((el) => {
        if (!el) return;
        const f = lineFade(el.offsetTop + el.offsetHeight / 2 - top, 0, h, edge);
        el.style.opacity = String(0.15 + 0.85 * f.opacity);
        el.style.filter = f.blur > 0 ? `blur(${f.blur * 0.8}px)` : '';
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    box.addEventListener('scroll', onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="xp-poem" role="dialog" aria-modal="true" aria-label="The words in full">
      <svg className="xp-poem-wash" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden>
        <defs>
          <filter id="xp-wash" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="90" />
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <g filter="url(#xp-wash)" fill="#b9b8b4" opacity="0.55">
          <path d="M20,120 C90,60 220,90 260,170 C300,250 420,300 470,420 C510,520 430,560 360,520 C290,480 200,420 120,360 C40,300 -40,180 20,120 Z" />
          <path d="M860,780 C920,740 1010,770 1000,840 C990,910 900,930 850,900 C800,870 810,810 860,780 Z" />
        </g>
      </svg>
      <button type="button" className="xp-btn xp-poem-back" onClick={onClose}>
        <span>{content.back}</span>
      </button>
      <div ref={scrollRef} className="xp-poem-scroll" data-lenis-prevent>
        <div className="xp-poem-text">
          {lines.map((l, i) => (
            <div
              key={i}
              ref={(el) => void (lineRefs.current[i] = el)}
              className={l.kind === 'gap' ? 'xp-poem-gap' : l.kind === 'from' ? 'xp-poem-line xp-from' : 'xp-poem-line'}
            >
              {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
