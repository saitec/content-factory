import type { CSSProperties } from 'react';

import { content } from '../content';
import { Arrow } from './Marks';

/** Chunky keys to reach us, each with a note in pen, and the ShopOS mark half off the bottom. */
export function Contact() {
  const { title, keys, place, legal } = content.contact;
  return (
    <section id="contact" className="mh-contact" aria-labelledby="mh-contact-title">
      <h2 id="mh-contact-title" className="mh-title">
        {title}
      </h2>
      <ul className="mh-keys">
        {keys.map((k) => (
          <li key={k.id} className="mh-key-slot" data-at={k.at}>
            <a className="mh-key" data-key={k.id} href={k.href} target={k.id === 'mail' ? undefined : '_blank'} rel="noreferrer" aria-label={k.label}>
              <span className="mh-key-face">
                <KeyIcon id={k.id} />
              </span>
            </a>
            <span className="mh-pen mh-key-note" aria-hidden="true">
              <Arrow style={{ '--flip': k.at === 'above' ? -1 : 1 } as CSSProperties} />
              {k.note}
            </span>
          </li>
        ))}
      </ul>
      <p className="mh-pixel mh-legal">
        {place} · {legal}
      </p>
      <div className="mh-mark" aria-hidden="true">
        <span className="mh-wordmark" />
      </div>
    </section>
  );
}

function KeyIcon({ id }: { id: string }) {
  const paths: Record<string, string> = {
    mail: 'M4 7h24v18H4z M4 8l12 9 12-9',
    linkedin: 'M8 13v11 M8 8.5v.5 M14 24V13 M14 18c0-6 10-6 10 0v6',
    instagram: 'M9 5h14a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z M16 11a5 5 0 1 0 0 10a5 5 0 1 0 0-10z M22.5 9.5v.2',
    x: 'M7 6l18 20 M25 6L7 26',
  };
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d={paths[id]} />
    </svg>
  );
}
