import Link from "next/link";
import type { CSSProperties } from "react";

import type { Way } from "./content";
import { Marked } from "./marked";
import { NotePicture } from "./notes";
import { Onward } from "./onward";
import css from "./squares.module.css";

/** Two ways to work with us, each a sheet of paper with a picture on it, and a card under it that leads on. */
export const Ways = ({ ways }: { ways: readonly Way[] }) => (
  <div className={`${css.sheet} ${css.ways}`}>
    {ways.map(({ title, drawn, picture, text, tone, points, link }) => (
      <article key={title} className={css.way} style={{ "--colour": picture.ground } as CSSProperties}>
        <div className={css.wayPaper}>
          <span className={css.wayDrawn} aria-hidden>
            <NotePicture name={drawn} />
          </span>
          <span className={css.wayPicture} aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={picture.print} alt="" decoding="async" />
          </span>
          <h2>{title}</h2>
          <p>
            <Marked text={text} tone={tone} />
          </p>
          <ul>
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <Link className={css.wayLink} href={link.href}>
          <span>{link.label}</span>
          <Onward />
        </Link>
      </article>
    ))}
    <span className={css.wayAside} aria-hidden>
      <NotePicture name="hmm" />
    </span>
  </div>
);
