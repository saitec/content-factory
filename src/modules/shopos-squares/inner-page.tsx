"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/lib/motion";

import { Closing } from "./closing";
import { home, opening, type Play } from "./content";
import { Marked } from "./marked";
import { Menu } from "./menu";
import { Notes } from "./notes";
import type { Sheet } from "./pages";
import { Board, Large, Links, long, Part } from "./part";
import { placed } from "./piece";
import { Player } from "./player";
import css from "./squares.module.css";
import { useSeen } from "./use-seen";

/** A page of its own, in the landing's language: About, Brand Memory and every case study are one of these (pages.ts, cases.ts). */
export function InnerPage({ sheet }: { sheet: Sheet }) {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [play, setPlay] = useState<Play>();
  const moving = !useReducedMotion();
  const { title, text, tone, name, board, notes, links, parts, next } = sheet;
  useSeen(root, "mark", moving, "-22%");
  useLayoutEffect(
    () => () => {
      setMenuOpen(false);
      setPlay(undefined);
    },
    [],
  );
  const pictures = board && <Board board={board} moving={moving && !play} onPlay={setPlay} />;

  return (
    <div ref={root} className={css.root} data-moving={moving ? "yes" : "no"} data-opened="yes" data-menu={menuOpen ? "open" : "shut"}>
      <Menu away open={menuOpen} onOpenChange={setMenuOpen} />
      <main className={css.inner} inert={menuOpen}>
        <Link className={css.homeward} href={home}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a drawing */}
          <img src={opening.logo.src} width={opening.logo.width} height={opening.logo.height} alt={opening.logo.alt} />
        </Link>
        <header className={css.top} data-named={name ? "" : undefined}>
          {name && (
            <div className={css.titled}>
              {pictures}
              <p className={`${css.spot} ${css.title}`} style={placed(name)}>
                {name.text}
              </p>
            </div>
          )}
          <div className={`${css.sheet} ${css.says}`} data-noted={notes ? "" : undefined}>
            <h1 className={`${css.room} ${css.heading}`} style={long(title)}>
              <span>
                <Marked text={title} tone={tone} />
              </span>
            </h1>
            <Large text={text} />
            {notes && <Notes notes={notes} moving={moving} />}
          </div>
          {links && <Links links={links} />}
          {!name && pictures}
        </header>
        {parts.map((part) => (
          <Part key={part.title} part={part} moving={moving && !play} onPlay={setPlay} />
        ))}
        {next && (
          <div className={css.after}>
            <Links links={[next, { label: "All our work", href: `${home}#work` }]} />
          </div>
        )}
        <Closing />
      </main>
      <div className={css.vignette} aria-hidden />
      {play && <Player play={play} onClose={() => setPlay(undefined)} />}
    </div>
  );
}
