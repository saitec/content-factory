import { useEffect, useRef, type ReactNode } from "react";

import type { Play } from "./content";
import css from "./squares.module.css";

/** A film over the page, with its sound and the browser's own controls. The Escape key and a click beside it close it. */
export function Player({ play, onClose }: { play: Play; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (!el.open) el.showModal();
    const { style } = document.documentElement;
    const { overflow, scrollbarGutter } = style;
    style.overflow = "hidden";
    style.scrollbarGutter = "stable";
    return () => void Object.assign(style, { overflow, scrollbarGutter });
  }, []);
  return (
    <dialog ref={box} className={css.player} data-tall={play.tall ? "" : undefined} aria-label={play.title} onClose={onClose} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <video src={play.src} controls autoPlay playsInline />
      <form method="dialog">
        <button aria-label="Close the film">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
            <path d="M4 4l12 12M16 4L4 16" />
          </svg>
        </button>
      </form>
    </dialog>
  );
}

/** A picture that opens its film, with how long that is. */
export function PlayButton({ play, className, onPlay, children }: { play: Play; className: string; onPlay: (play: Play) => void; children: ReactNode }) {
  return (
    <button type="button" className={`${className} ${css.plays}`} data-squish="" aria-label={`Play ${play.title}, ${play.spoken}`} onClick={() => onPlay(play)}>
      {children}
      <span className={css.playSign}>
        <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden>
          <path d="M2.5 1.2v11.6L12.5 7z" />
        </svg>
        {play.length}
      </span>
    </button>
  );
}
