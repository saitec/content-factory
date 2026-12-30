import type { CSSProperties } from "react";

import { Bar } from "./bar";
import type { Play } from "./content";
import { Deal } from "./deal";
import { Marked } from "./marked";
import { Notes } from "./notes";
import type { Part as PartContent, Sheet } from "./pages";
import { Piece } from "./piece";
import css from "./squares.module.css";

/** How many letters it has: the styles work out from that how many squares of height it needs. */
export const long = (text: string) => ({ "--letters": text.replaceAll("*", "").length }) as CSSProperties;

/** Large text on paper, as many whole squares high as it takes. */
export const Large = ({ text, tone, className = "" }: { text: string; tone?: PartContent["tone"]; className?: string }) => (
  <p className={`${css.room} ${css.large} ${className}`} style={long(text)}>
    <span>
      <Marked text={text} tone={tone} />
    </span>
  </p>
);

/** Pictures and films on whole squares. */
export const Board = ({ board, moving, onPlay }: { board: NonNullable<Sheet["board"]>; moving: boolean; onPlay?: (play: Play) => void }) => (
  <div className={`${css.sheet} ${css.board}`} style={{ "--tall": board.high, "--narrow": board.tall } as CSSProperties}>
    {board.pieces.map((piece) => (
      <Piece key={piece.src} piece={piece} moving={moving} onPlay={onPlay} />
    ))}
    {board.notes && <Notes notes={board.notes} moving={moving} />}
  </div>
);

/** The ways on from here, side by side. `middle`: in the middle of the page, also on a phone. */
export const Links = ({ links, middle }: { links: NonNullable<Sheet["links"]>; middle?: boolean }) => (
  <div className={css.onwards} data-middle={middle ? "" : undefined}>
    {links.map((link) => (
      <Bar key={link.href} link={link} />
    ))}
  </div>
);

/** One stretch of a page. */
export function Part({ part, moving, onPlay }: { part: PartContent; moving: boolean; onPlay?: (play: Play) => void }) {
  const { id, title, text, tone, middle, board, figures, cards, steps, notes, links } = part;
  return (
    <section id={id} className={css.part} data-middle={middle ? "" : undefined}>
      {/* What it says is as high as it needs, and at least as high as the notes beside it */}
      <div className={`${css.sheet} ${css.says}`} data-noted={notes ? "" : undefined}>
        <h2 className={`${css.room} ${css.heading}`}>
          <span>
            <Marked text={title} tone={tone} />
          </span>
        </h2>
        {text && <Large text={text} tone={tone} />}
        {notes && <Notes notes={notes} moving={moving} />}
      </div>
      {figures && (
        <ul className={`${css.sheet} ${css.figures}`} data-count={figures.length}>
          {figures.map(({ big, text: counted, colour }) => (
            <li key={counted} className={css.figure} style={{ background: colour }}>
              <b>{big}</b>
              <span>{counted}</span>
            </li>
          ))}
        </ul>
      )}
      {steps && (
        <ol className={`${css.sheet} ${css.steps}`}>
          {steps.map((step) => (
            <li key={step.name} className={css.room} style={long(step.text)}>
              <h3>{step.name}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      )}
      {cards && <Deal cards={cards} />}
      {board && <Board board={board} moving={moving} onPlay={onPlay} />}
      {links && <Links links={links} />}
    </section>
  );
}
