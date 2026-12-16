'use client';

import type { CSSProperties, ElementType } from 'react';

import { useReveal } from '../lib/useReveal';

/** A line whose words come up out of a soft blur one after another, the first time it's seen. */
export function Words({ text, as: Tag = 'p', className }: { text: string; as?: ElementType; className?: string }) {
  const ref = useReveal<HTMLElement>(0.5);
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={`sp-words ${className ?? ''}`}>
      {words.map((w, i) => (
        <span key={i} className="sp-word" style={{ '--i': i } as CSSProperties}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}
