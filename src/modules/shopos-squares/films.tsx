import { films, notes, type Play } from "./content";
import { Notes } from "./notes";
import { Project } from "./project";
import css from "./squares.module.css";

/** Films we made that have no case study. */
export const Films = ({ moving, onPlay }: { moving: boolean; onPlay: (play: Play) => void }) => (
  <section aria-label={films.title}>
    <h2 className={`${css.workIntro} ${css.room}`}>{films.title}</h2>
    <div className={`${css.sheet} ${css.films}`}>
      <Notes notes={notes.films} moving={moving} />
      {films.projects.map((project) => (
        <Project key={project.id} project={project} moving={moving} onPlay={onPlay} />
      ))}
    </div>
  </section>
);
