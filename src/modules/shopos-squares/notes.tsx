import { useRef } from "react";

import type { Note } from "./content";
import { placed } from "./piece";
import css from "./squares.module.css";
import { useSeen } from "./use-seen";

const Paper = ({ name }: { name: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  <img src={`/images/shopos-squares/wall/${name}.webp`} alt="" loading="lazy" decoding="async" />
);
/** In pencil: drawn three times, side by side in one picture, and shown in turn (tools/wall/notes.js). */
export const NotePicture = ({ name }: { name: string }) => (
  <span className={css.drawn}>
    <Paper name={name} />
  </span>
);

/** Notes on the wall, in pencil and on masking tape. Each is written, or stuck on, once it is in view. */
export function Notes({ notes, moving }: { notes: readonly Note[]; moving: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useSeen(root, ":scope > *", moving);

  return (
    <div ref={root} className={css.notes} aria-hidden>
      {notes.map(({ name, at, mid, phone, stuck, over }) => (
        <span key={name} className={`${css.spot} ${css.jot}`} style={placed({ at, mid, phone })} data-mid={mid ? "" : undefined} data-wide={phone ? undefined : ""} data-stuck={stuck ? "" : undefined} data-over={over ? "" : undefined}>
          {stuck ? <Paper name={name} /> : <NotePicture name={name} />}
        </span>
      ))}
    </div>
  );
}
