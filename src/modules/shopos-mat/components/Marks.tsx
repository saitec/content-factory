import type { CSSProperties } from 'react';

/**
 * The yellow hand-drawn marks of the margin: a loose circle round some
 * words, a wavy underline, and the little arrow every note points with.
 * Each is drawn in by CSS when its paragraph lights (`pathLength` 1).
 */
export function Circle() {
  return (
    <svg className="mh-mk mh-mk-circle" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M118 6 C170 4 197 16 195 31 C193 48 150 57 98 56 C46 55 4 47 5 30 C6 14 48 5 100 5 C136 5 168 10 182 18" />
    </svg>
  );
}

export function Underline() {
  return (
    <svg className="mh-mk mh-mk-under" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M3 9 C40 4 78 5 118 8 S176 11 197 5" />
    </svg>
  );
}

/** A short curved arrow; flip it with the `data-flip` attribute on its parent. */
export function Arrow({ style }: { style?: CSSProperties }) {
  return (
    <svg className="mh-arrow" viewBox="0 0 40 30" aria-hidden="true" style={style}>
      <path pathLength={1} d="M37 4 C26 4 14 10 6 24 M6 24 L5 13 M6 24 L16 21" />
    </svg>
  );
}
