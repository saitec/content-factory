'use client';

import { useEffect, useState } from 'react';

import { content } from '../content';
import { bengaluruTime } from '../lib/desk';

/** About us as a folio page: who we are on the left, the story in plain type, and three small cards. */
export function About() {
  const a = content.about;
  const time = useBengaluruTime();
  return (
    <section className="fh-about" id="about">
      <div className="fh-about-side" data-reveal>
        <p className="fh-about-name">
          {a.name} <span className="fh-asterisk">✱</span> Folio
        </p>
        <p className="fh-about-vol">{a.vol}</p>
        <p className="fh-about-years">{a.years}</p>
      </div>
      <div className="fh-about-main">
        <p className="fh-label" data-reveal>
          {a.label}
        </p>
        <div className="fh-about-text" data-reveal>
          {a.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <div className="fh-about-cards">
          <dl className="fh-card fh-card-facts" data-reveal>
            {a.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <figure className="fh-card fh-card-photo" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.photo.src} alt={a.photo.alt} loading="lazy" />
          </figure>
          <div className="fh-card fh-card-reach" data-reveal>
            <p className="fh-label">Email</p>
            <a href={`mailto:${a.mail}`} className="fh-mail">
              {a.mail}
            </a>
            <p className="fh-label">Location</p>
            <p>
              {a.place}, <span suppressHydrationWarning>{time ?? '--:--'}</span> (IST)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The time in Bengaluru, ticking each half-minute; null until the page is live, so the server and browser agree. */
function useBengaluruTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setTime(bengaluruTime(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}
