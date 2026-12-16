import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** Why we exist: four short lines, each with its doodle, on one screen. */
export function Why() {
  return (
    <section id="why" className="sp-sec sp-why" aria-labelledby="sp-why-title">
      <h2 id="sp-why-title" className="sp-rail">
        {content.labels.why}
      </h2>
      <ol className="sp-col sp-why-grid">
        {content.why.map((w, i) => (
          <li key={w.id} className="sp-why-cell">
            <Doodle name={w.doodle} className="sp-why-art" delay={0.1 + i * 0.15} />
            <Words text={w.text} className="sp-statement" />
          </li>
        ))}
      </ol>
    </section>
  );
}
