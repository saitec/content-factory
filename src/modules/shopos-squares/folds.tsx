import { useRef, type CSSProperties } from "react";

import { hero, notes, rollUp } from "./content";
import { Folders } from "./folders";
import { Lively } from "./letters";
import { Marked } from "./marked";
import { NotePicture, Notes } from "./notes";
import css from "./squares.module.css";
import { useSeen } from "./use-seen";

/** The roll-up in one line, by hand, written a piece at a time as it comes into view. */
function RollUp({ moving }: { moving: boolean }) {
  const root = useRef<HTMLHeadingElement>(null);
  useSeen(root, ":scope > *", moving);
  return (
    <h2 ref={root} className={css.rollUp} aria-label={rollUp.says}>
      {rollUp.lines.map(({ name, wide }) => (
        <span key={name} className={css.scrawl} style={{ "--wide": wide } as CSSProperties}>
          <NotePicture name={name} />
        </span>
      ))}
    </h2>
  );
}

/** What we do, on a line of its own, more of it on the next, and under it the studios that do it, with how the roll-up works between them. */
export function Hero({ moving }: { moving: boolean }) {
  return (
    <section className={css.hero} data-part="hero" data-scene="">
      <div className={css.sheet}>
        <Notes notes={notes.hero} moving={moving} />
        <h1 className={`${css.headline} ${css.room}`} aria-label={hero.lines.flat().join(" ")}>
          <Lively lines={hero.lines} at={0.02} moving={moving} />
        </h1>
        <p className={`${css.lead} ${css.room}`} data-pop="rise" data-at={0.08}>
          <Marked text={hero.text} tone="blue" />
        </p>
        <nav className={css.choice} aria-label="Who are you?" data-pop="rise" data-at={0.12}>
          {hero.choice.map(({ label, href }) => (
            <a key={href} className={css.pill} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className={css.shelf} data-pop="shelf" data-at={0.2}>
          <RollUp moving={moving} />
          <Folders moving={moving} />
        </div>
      </div>
    </section>
  );
}
