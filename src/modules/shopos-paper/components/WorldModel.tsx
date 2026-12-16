import type { CSSProperties } from 'react';

import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** A brand is a world model: a few pieces of the Warehouse pinned about the words, not the whole thing. */
export function WorldModel() {
  const { title, body, scraps } = content.world;
  return (
    <section className="sp-sec sp-world" aria-labelledby="sp-world-title">
      <p className="sp-rail">{content.labels.world}</p>
      <div className="sp-col sp-world-in">
        <div className="sp-world-text">
          <Words as="h2" text={title} className="sp-big" />
          <p id="sp-world-title" className="sp-body">
            {body}
          </p>
        </div>
        <ul className="sp-scraps">
          {scraps.map((s, i) => (
            <li key={s.src} className="sp-scrap" data-n={i} style={{ '--i': i } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={s.alt} width={s.size[0]} height={s.size[1]} loading="lazy" decoding="async" />
              <span className="sp-scrap-note">
                <Doodle name="curl" className="sp-scrap-curl" delay={0.3 + i * 0.2} />
                {s.note}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
