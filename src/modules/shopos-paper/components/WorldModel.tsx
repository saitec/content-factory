import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** A brand is a world model: the Warehouse, with what it remembers scribbled around it. */
export function WorldModel() {
  const { title, body, screen, screenSize, phone, alt, notes } = content.world;
  return (
    <section className="sp-world" aria-labelledby="sp-world-title">
      <div className="sp-world-text">
        <Words as="h2" text={title} className="sp-world-title" />
        <p className="sp-world-body">{body}</p>
      </div>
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
    </section>
  );
}
