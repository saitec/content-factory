import type { Card } from "./content";
import css from "./squares.module.css";

/** Three to a row, the middle one lower, and what is left under them; four stand side by side. */
export const Deal = ({ cards }: { cards: readonly Card[] }) => (
  <ul className={`${css.sheet} ${css.deal}`} data-count={cards.length}>
    {cards.map(({ name, title, text, picture }) => (
      <li key={title}>
        {name && <span className={css.over}>{name}</span>}
        <span className={css.dealt} style={{ background: picture.ground }} data-print={picture.ground ? "" : undefined} data-squish="">
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
          <img src={picture.src} alt={picture.alt} style={{ objectPosition: picture.focus }} loading="lazy" decoding="async" />
        </span>
        <span className={`${css.room} ${css.told}`}>
          <h3>{title}</h3>
          <p>{text}</p>
        </span>
      </li>
    ))}
  </ul>
);
