import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** Why we exist: one line to a screen, each with its doodle beside it. */
export function Why() {
  return (
    <section id="why" className="sp-sec sp-why" aria-labelledby="sp-why-title">
      <h2 id="sp-why-title" className="sp-rail">
        {content.labels.why}
      </h2>
      <div className="sp-col">
        {content.why.map((w) => (
          <div key={w.id} className="sp-why-row">
            <Words text={w.text} className="sp-big" />
            <Doodle name={w.doodle} className="sp-why-art" delay={0.25} />
          </div>
        ))}
      </div>
    </section>
  );
}
