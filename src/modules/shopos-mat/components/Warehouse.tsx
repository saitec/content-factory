import type { CSSProperties } from 'react';

import { content } from '../content';
import { Arrow } from './Marks';

/** A brand is a world model: what the Warehouse remembers and who reads it, on two paper slips, and a snap of it. */
export function Warehouse() {
  const { title, body, slips, shot } = content.warehouse;
  return (
    <section id="warehouse" className="mh-warehouse" aria-labelledby="mh-warehouse-title">
      <div className="mh-wh-head">
        <h2 id="mh-warehouse-title" className="mh-title">
          {title}
        </h2>
        <p className="mh-wh-body">{body}</p>
      </div>
      <div className="mh-slips">
        {slips.map((s, i) => (
          <article key={s.id} className="mh-slip" data-tone={s.tone} style={{ '--tilt': `${i ? 2.5 : -2}deg` } as CSSProperties}>
            <p className="mh-pixel mh-slip-kicker">{`No. ${String(i + 1).padStart(3, '0')}`}</p>
            <h3 className="mh-slip-title">{s.title}</h3>
            <ul>
              {s.items.map((it) => (
                <li key={it}>
                  {it}
                  <span aria-hidden="true">↗</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
        <figure className="mh-snap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" />
          <figcaption className="mh-pen">
            <Arrow />
            {shot.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
