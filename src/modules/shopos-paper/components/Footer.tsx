import Link from 'next/link';

import { content } from '../content';
import { Doodle } from './Doodle';
import { SOCIAL_ICONS } from './doodles';
import { Roll } from './Roll';

/** Where we are, drawn; how to reach us; and nothing else. */
export function Footer() {
  const f = content.footer;
  return (
    <footer className="sp-foot">
      <Doodle name="bengaluru" className="sp-foot-art" />
      <h2 className="sp-foot-title">{f.title}</h2>
      <a className="sp-foot-mail" href={`mailto:${f.mail}`}>
        {f.mail}
        <Doodle name="swoosh" className="sp-foot-swoosh" />
      </a>
      <Link href={content.nav.cta.href} className="sp-btn sp-btn-ink">
        <Roll text={content.nav.cta.label} />
      </Link>
      <ul className="sp-foot-socials">
        {f.socials.map((s) => (
          <li key={s.id}>
            <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
              <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
                <path d={SOCIAL_ICONS[s.id]} />
              </svg>
            </a>
          </li>
        ))}
      </ul>
      <p className="sp-foot-place">{f.place}</p>
      <p className="sp-foot-legal">{f.legal}</p>
      {/* The wordmark across the whole width, its lower half off the page. */}
      <div className="sp-foot-mark" aria-hidden="true">
        <span className="sp-wordmark" />
      </div>
    </footer>
  );
}
