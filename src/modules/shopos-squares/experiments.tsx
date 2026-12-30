import { Bar } from "./bar";
import { experiments, notes } from "./content";
import { Marked } from "./marked";
import { Notes } from "./notes";
import { Piece, placed } from "./piece";
import css from "./squares.module.css";

/** Things made in Content Factory, scattered over whole squares of the page. */
export function Experiments({ moving }: { moving: boolean }) {
  return (
    <section id="experiments" tabIndex={-1} className={css.experiments} aria-label="Experiments">
      <h2 className={`${css.workIntro} ${css.room}`} data-two="">
        <Marked text={experiments.title} tone="green" />
      </h2>
      <p className={`${css.workText} ${css.room}`} data-tall="">{experiments.text}</p>
      <div className={`${css.sheet} ${css.trials}`}>
        <Notes notes={notes.experiments} moving={moving} />
        {experiments.pieces.map((piece) => (
          <Piece key={piece.src} piece={piece} moving={moving} />
        ))}
        <div className={css.spot} style={placed(experiments.link)}>
          <Bar link={experiments.link} wide={7} phone={8} />
        </div>
      </div>
    </section>
  );
}
