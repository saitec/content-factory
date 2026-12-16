import Link from 'next/link';

import { content } from '../content';
import { Roll } from './Roll';

/** A small paper pill: the wordmark, the two places on the page, and the way to get in touch. Inks over in the studios' room. */
export function Nav() {
  const { links, cta } = content.nav;
  return (
    <header className="sp-nav">
      <nav className="sp-nav-pill" aria-label="Main">
        <Link href="/shopos-website" className="sp-nav-logo" aria-label="ShopOS home">
          <span className="sp-wordmark" />
        </Link>
        <ul className="sp-nav-links">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>
                <Roll text={l.label} />
              </a>
            </li>
          ))}
        </ul>
        <Link href={cta.href} className="sp-btn sp-btn-ink">
          <Roll text={cta.label} />
        </Link>
      </nav>
    </header>
  );
}
