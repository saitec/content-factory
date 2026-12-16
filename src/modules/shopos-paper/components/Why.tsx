import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** Why we exist: one line to a screen, each with its doodle, sides taking turns. */
export function Why() {
  return (
    <section id="why" className="sp-why" aria-labelledby="sp-why-title">
      <h2 id="sp-why-title" className="sp-sr">
        Why we exist
      </h2>
      {content.why.map((w, i) => (
        <div key={w.id} className="sp-why-row" data-side={i % 2 ? 'left' : 'right'}>
          <Words text={w.text} className="sp-why-text" />
          <Doodle name={w.doodle} className="sp-why-art" delay={0.25} />
        </div>
      ))}
    </section>
  );
}
