import type { Play, Project as ProjectContent } from "./content";
import { Marked } from "./marked";
import { Piece, placed } from "./piece";
import css from "./squares.module.css";

/** One client: pictures and films on whole squares, its name as plain text over the first of them, and what came of it. Where all of it lies is in the content. */
export function Project({ project, moving, onPlay }: { project: ProjectContent; moving: boolean; onPlay: (play: Play) => void }) {
  const { id, title, name, pieces, words } = project;
  return (
    <article data-project={id}>
      <h3 className={name ? `${css.spot} ${css.title}` : css.spoken} style={name && placed(name)}>
        {title}
      </h3>
      {pieces.map((piece) => (
        <Piece key={piece.src} piece={piece} moving={moving} onPlay={onPlay} />
      ))}
      {words.map(({ at, phone, tags, text, tone, right }) => (
        <div key={text} className={`${css.spot} ${css.about} ${css.room}`} style={placed({ at, phone })} data-right={right ? "" : undefined}>
          {tags && (
            <ul>
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
          <p>
            <Marked text={text} tone={tone} />
          </p>
        </div>
      ))}
    </article>
  );
}
