import { Bar } from "./bar";
import { closing, hero } from "./content";
import { Marked } from "./marked";
import css from "./squares.module.css";

/** Two ways on, one for each of the two we write to. */
export const Closing = () => (
  <section className={css.closing} aria-label="Work with us">
    <h2 className={`${css.workIntro} ${css.room}`} data-long="">
      <Marked text={closing.title} tone="blue" />
    </h2>
    <p className={`${css.workText} ${css.room}`}>{closing.text}</p>
    <div className={css.bars}>
      {hero.choice.map((link) => (
        <Bar key={link.href} link={link} wide={4} />
      ))}
    </div>
  </section>
);
