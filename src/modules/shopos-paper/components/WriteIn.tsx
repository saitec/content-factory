'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

import { useReducedMotion } from '@/lib/motion';

import { writeProgress } from '../lib/scroll';

/**
 * A paragraph that writes itself in with the scroll, word after word going
 * from a faint grey to black, the way Little Plains' introduction does. It
 * runs both ways: scroll back and the words fade back. Under reduced motion
 * it is simply there.
 */
export function WriteIn({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = useReducedMotion();
  const words = text.split(' ');

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--p', writeProgress(r.top, r.height, window.innerHeight).toFixed(3));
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
  }, [still]);

  return (
    <p ref={ref} className={`sp-write ${className ?? ''}`} style={{ '--n': words.length } as CSSProperties}>
      {words.map((w, i) => (
        <span key={i} className="sp-write-w" style={{ '--wi': i } as CSSProperties}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
