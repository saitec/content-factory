import { Bar } from "./bar";
import { work, type Play, type Project as ProjectContent, type Words } from "./content";
import { Marked } from "./marked";
import { Piece, placed } from "./piece";
import css from "./squares.module.css";

/** What came of it, beside or under its picture. `href`: the case study, if these words lead to it. */
export const Said = ({ words: { at, phone, tags, text, tone, right }, href }: { words: Words; href?: string }) => (
  <div className={`${css.spot} ${css.about} ${css.room}`} style={placed({ at, phone })} data-right={right ? "" : undefined}>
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
    {href && <Bar link={{ label: work.read, href }} wide={4} phone={5} />}
  </div>
);

/** One client: pictures and films on whole squares, its name as plain text over the first of them, and what came of it. Where all of it lies is in the content. */
export function Project({ project, moving, onPlay }: { project: ProjectContent; moving: boolean; onPlay: (play: Play) => void }) {
  const { id, title, name, pieces, words, href } = project;
  return (
    <article data-project={id}>
      <h3 className={name ? `${css.spot} ${css.title}` : css.spoken} style={name && placed(name)}>
        {title}
      </h3>
      {pieces.map((piece) => (
        <Piece key={piece.src} piece={piece} href={href} moving={moving} onPlay={onPlay} />
      ))}
      {words.map((said) => (
        <Said key={said.text} words={said} href={said.read ? href : undefined} />
      ))}
    </article>
  );
}
