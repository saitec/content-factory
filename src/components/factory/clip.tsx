"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Piece } from "./pieces";
import s from "./factory.module.css";

/** False inside a slide that is not the one showing, so its films wait. */
export const Showing = createContext(true);

/**
 * One content piece filling its box: the still, and for a film the silent loop on top of it. The
 * film is fetched the first time it is on screen, pauses off screen, and never loads under reduced motion.
 */
export function Clip({ piece, sizes, decorative = false }: { piece: Pick<Piece, "src" | "video" | "alt">; sizes: string; decorative?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  const showing = useContext(Showing);

  useEffect(() => {
    const el = box.current;
    if (!el || !piece.video || !showing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (seen) => {
        if (seen[seen.length - 1].isIntersecting) {
          setWanted(true);
          film.current?.play().catch(() => {});
        } else film.current?.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      // Also when the slide leaves, or the page is kept in memory behind another one.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      film.current?.pause();
    };
  }, [piece.video, showing]);

  return (
    <span ref={box} className={s.clip}>
      <Image src={piece.src} alt={decorative ? "" : piece.alt} fill sizes={sizes} className={s.cover} />
      {wanted && piece.video && (
        <video
          ref={film}
          src={piece.video}
          muted
          loop
          autoPlay
          playsInline
          aria-hidden="true"
          tabIndex={-1}
          className={s.film}
          onPlaying={(e) => (e.currentTarget.dataset.on = "true")}
        />
      )}
    </span>
  );
}
