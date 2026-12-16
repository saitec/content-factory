'use client';

import type { CSSProperties } from 'react';

import { useReveal } from '../lib/useReveal';
import { DOODLES, type DoodleName } from './doodles';

/**
 * A doodle that draws itself in, line after line, the first time it is
 * seen (drawn at once under reduced motion, by the CSS). Decorative: the
 * words beside it say what it means.
 */
export function Doodle({
  name,
  className,
  delay = 0,
  now = false,
}: {
  name: DoodleName;
  className?: string;
  /** Seconds to wait before the first line. */
  delay?: number;
  /** Draw on load rather than on being scrolled to (for the hero). */
  now?: boolean;
}) {
  const ref = useReveal<SVGSVGElement>(now ? 0 : 0.35);
  const art = DOODLES[name];
  const step = Math.min(0.16, 1.4 / art.strokes.length);
  return (
    <svg
      ref={ref}
      className={`sp-doodle ${className ?? ''}`}
      viewBox={art.box}
      aria-hidden="true"
      focusable="false"
      style={{ '--sp-delay': `${delay}s` } as CSSProperties}
    >
      {art.strokes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          pathLength={1}
          className={`sp-c-${s.c}`}
          style={{ '--i': i * step, strokeWidth: 'w' in s ? s.w : 3 } as CSSProperties}
        />
      ))}
    </svg>
  );
}
