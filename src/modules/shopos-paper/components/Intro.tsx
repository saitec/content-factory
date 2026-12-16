import { content } from '../content';
import { Doodle } from './Doodle';
import { Words } from './Words';

/** What ShopOS is, before anything else. */
export function Intro() {
  const { line, tail } = content.intro;
  return (
    <section className="sp-intro" aria-label="What ShopOS is">
      <Doodle name="studios" className="sp-intro-art" />
      <Words as="h2" text={line} className="sp-intro-line" />
      <p className="sp-intro-tail">
        {tail.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </p>
    </section>
  );
}
