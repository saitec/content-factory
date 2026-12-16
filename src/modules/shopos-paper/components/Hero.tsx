import Link from 'next/link';

import { content } from '../content';
import { Doodle } from './Doodle';
import { Iridescence } from './Iridescence';
import { Roll } from './Roll';

/** The first screen: what we do in four words, there from the first frame, on a pearly sheen. */
export function Hero() {
  const { title, line } = content.hero;
  // The last word gets a crayon swoosh under it.
  const cut = title.lastIndexOf(' ');
  const last = title.slice(cut + 1).replace(/\.$/, '');
  return (
    <section className="sp-hero" aria-labelledby="sp-hero-title">
      <Iridescence />
      <div className="sp-hero-in">
        <h1 id="sp-hero-title" className="sp-hero-title">
          {title.slice(0, cut + 1)}
          <span className="sp-hero-key">
            {last}
            <Doodle name="swoosh" className="sp-hero-swoosh" delay={0.5} now />
          </span>
          .
        </h1>
        <p className="sp-hero-line">{line}</p>
        <Link href={content.nav.cta.href} className="sp-btn sp-btn-ink sp-hero-cta">
          <Roll text={content.nav.cta.label} />
        </Link>
      </div>
    </section>
  );
}
