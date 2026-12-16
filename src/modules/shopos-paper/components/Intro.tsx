import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** What ShopOS is, before anything else. */
export function Intro() {
  const { line, tail } = content.intro;
  return (
    <section className="sp-sec sp-intro" aria-label="What ShopOS is">
      <p className="sp-rail">{content.labels.intro}</p>
      <div className="sp-col">
        <Doodle name="studios" className="sp-intro-art" />
        <Words as="h2" text={line} className="sp-statement" />
        <p className="sp-intro-tail">{tail.join(' ')}</p>
      </div>
    </section>
  );
}
