import { experiments, notes } from "./content";
import { Marked } from "./marked";
import { Notes } from "./notes";
import { Onward } from "./onward";
import { Piece, placed } from "./piece";
import css from "./squares.module.css";

/** Things made in Content Factory, scattered over whole squares of the page. */
export function Experiments({ moving }: { moving: boolean }) {
  return (
    <section id="experiments" tabIndex={-1} className={css.experiments} aria-label="Experiments">
      <h2 className={`${css.workIntro} ${css.room}`}>
        <Marked text={experiments.title} tone="green" />
      </h2>
      <p className={`${css.workText} ${css.room}`}>{experiments.text}</p>
      <div className={`${css.sheet} ${css.trials}`}>
        <Notes notes={notes.experiments} moving={moving} />
        {experiments.pieces.map((piece) => (
          <Piece key={piece.src} piece={piece} moving={moving} />
        ))}
        <a className={`${css.spot} ${css.shown} ${css.callout}`} style={placed(experiments.link)} href={experiments.link.href}>
          {experiments.link.label}
          <Onward />
        </a>
      </div>
    </section>
  );
}
