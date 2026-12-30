import type { ReactNode } from "react";

import css from "./squares.module.css";

/** Picked out the way text is on a screen: a bar over it, and a handle at either end. */
export const Picked = ({ className, children }: { className: string; children: ReactNode }) => (
  <mark className={className}>
    <i className={css.grip} />
    {children}
    <i className={css.grip} data-end="" />
  </mark>
);

/** Its last word keeps the handle after it, or that could go onto a line of its own. */
const Phrase = ({ text }: { text: string }) => {
  const last = text.lastIndexOf(" ") + 1;
  return (
    <mark className={css.marker}>
      <i className={css.grip} />
      {text.slice(0, last)}
      <span className={css.last}>
        {text.slice(last)}
        <i className={css.grip} data-end="" />
      </span>
    </mark>
  );
};

/** Text in which what stands between two asterisks is picked out. */
export const Marked = ({ text }: { text: string }) => text.split("*").map((part, i) => (i % 2 ? <Phrase key={i} text={part} /> : part));
