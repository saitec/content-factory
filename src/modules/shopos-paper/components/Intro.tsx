import { content } from '../content';
import { Doodle } from './Doodle';
import { WriteIn } from './WriteIn';

/** The human start: someone drawing on the grass, and what ShopOS is, written in as you scroll. */
export function Intro() {
  return (
    <section className="sp-intro" aria-label="What ShopOS is">
      <Doodle name="person" className="sp-intro-art" />
      <WriteIn text={content.intro.text} className="sp-intro-text" />
    </section>
  );
}
