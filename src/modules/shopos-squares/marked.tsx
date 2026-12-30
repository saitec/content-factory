import type { CSSProperties, ReactNode } from "react";

import css from "./squares.module.css";

/** What text is picked out in: never the same twice in a row down the page. */
const TONES = { orange: "#ff5a00", pink: "#ff6fae", blue: "#4da3ff", green: "#0fae62", yellow: "#ffc400" } as const;
export type Tone = keyof typeof TONES;
/** `long`: how many letters it goes over, as it always goes at the same speed. */
const inTone = (tone: Tone, long: number) => ({ "--pick": TONES[tone], "--long": Math.max(14, long) }) as CSSProperties;

/** Picked out the way text is on a screen: a bar over it, and a handle at either end. */
export const Picked = ({ className, tone, children }: { className: string; tone: Tone; children: ReactNode }) => (
  <mark className={className} style={inTone(tone, 24)}>
    <i className={css.grip} />
    {children}
    <i className={css.grip} data-end="" />
  </mark>
);

/** Its last word keeps the handle after it, or that could go onto a line of its own. */
const Phrase = ({ text, tone }: { text: string; tone: Tone }) => {
  const last = text.lastIndexOf(" ") + 1;
  return (
    <mark className={css.marker} style={inTone(tone, text.length)}>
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
export const Marked = ({ text, tone = "orange" }: { text: string; tone?: Tone }) => text.split("*").map((part, i) => (i % 2 ? <Phrase key={i} text={part} tone={tone} /> : part));
