import type { CSSProperties } from "react";

import { agencies } from "./content";
import { Marked } from "./marked";
import { NotePicture } from "./notes";
import { Onward } from "./onward";
import css from "./squares.module.css";

/** For agencies: the two ways to work with us, each a sheet of paper with a picture on it, and a card under it that leads to the postcard, stamped. */
export function Agencies({ onAsk }: { onAsk: () => void }) {
  const { id, title, text, ways } = agencies;
  return (
    <section id={id} tabIndex={-1} className={css.experiments} aria-label="For agencies">
      <h2 className={`${css.workIntro} ${css.room}`} data-long="">
        {title}
      </h2>
      <p className={`${css.workText} ${css.room}`}>
        <Marked text={text} tone="orange" />
      </p>
      <div className={`${css.sheet} ${css.ways}`}>
        {ways.map(({ title, drawn, picture, text, tone, points, link }) => (
          <article key={title} className={css.way} style={{ "--colour": picture.ground } as CSSProperties}>
            <div className={css.wayPaper}>
              <span className={css.wayDrawn} aria-hidden>
                <NotePicture name={drawn} />
              </span>
              <span className={css.wayPicture} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                <img src={picture.print} alt="" loading="lazy" decoding="async" />
              </span>
              <h3>{title}</h3>
              <p>
                <Marked text={text} tone={tone} />
              </p>
              <ul>
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <a className={css.wayLink} href={link.href} onClick={onAsk}>
              <span>{link.label}</span>
              <Onward />
            </a>
          </article>
        ))}
        <span className={css.wayAside} aria-hidden>
          <NotePicture name="hmm" />
        </span>
      </div>
    </section>
  );
}
