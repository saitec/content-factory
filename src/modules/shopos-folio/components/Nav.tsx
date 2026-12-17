import Link from 'next/link';

import { content } from '../content';
import { Mark } from './Ink';

/** The wordmark in the middle with two typewriter links either side; a pen box rings a link on hover. */
export function Nav() {
  const { left, right } = content.nav;
  const links = (items: typeof left) =>
    items.map((l) => (
      <a key={l.href} href={l.href} className="fh-nav-link">
        {l.label}
        <Mark how="box" />
      </a>
    ));
  return (
    <header className="fh-nav">
      <nav className="fh-nav-side" aria-label="Sections">
        {links(left)}
      </nav>
      <Link href="/shopos-website" className="fh-nav-mark" aria-label="ShopOS home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/glass-home/brand/shopos-wordmark-ink.svg" alt="" width={1116} height={261} />
      </Link>
      <nav className="fh-nav-side fh-nav-right" aria-label="More">
        {links(right)}
      </nav>
    </header>
  );
}

/** The thin rule between sections, with small registration crosses along it. */
export function Rule() {
  return (
    <div className="fh-rule" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i}>+</span>
      ))}
    </div>
  );
}
