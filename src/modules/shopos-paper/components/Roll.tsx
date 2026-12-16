import type { CSSProperties } from 'react';

/** A CTA's words, letter by letter: on hover each letter rolls up and its copy rolls in. */
export function Roll({ text }: { text: string }) {
  return (
    <span className="sp-roll">
      <span className="sp-sr">{text}</span>
      <span className="sp-roll-letters" aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span key={i} className="sp-roll-ch" data-ch={ch} style={{ '--i': i } as CSSProperties}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </span>
    </span>
  );
}
