import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** A brand is a world model: the Warehouse, with what it remembers noted around it. */
export function WorldModel() {
  const { title, body, screen, screenSize, phone, alt, notes } = content.world;
  return (
    <section className="sp-sec sp-world" aria-labelledby="sp-world-title">
      <p className="sp-rail">{content.labels.world}</p>
      <div className="sp-col">
        <Words as="h2" text={title} className="sp-big" />
        <p id="sp-world-title" className="sp-body">
          {body}
        </p>
        <figure className="sp-world-shot">
          <picture>
            <source media="(max-width: 767px)" srcSet={phone} />
            <img src={screen} alt={alt} width={screenSize[0]} height={screenSize[1]} loading="lazy" decoding="async" />
          </picture>
          <ul className="sp-world-notes">
            {notes.map((n, i) => (
              <li key={n} className="sp-note" data-n={i}>
                <span>{n}</span>
                <Doodle name="curl" className="sp-note-curl" delay={0.2 + i * 0.25} />
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
}
