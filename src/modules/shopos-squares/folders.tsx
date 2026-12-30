"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useMediaQuery } from "@/lib/motion";

import { companies, type Studio } from "./content";
import { Film } from "./film";
import { Onward } from "./onward";
import css from "./squares.module.css";

function Folder({ studio, open, playing, onOpen, onLeave }: { studio: Studio; open: boolean; playing: boolean; onOpen: () => void; onLeave: () => void }) {
  const { id, href, title, logo, mark, kind, does, tab, colour, film, note, services, picture } = studio;
  return (
    <li className={css.folder} data-folder={id} data-open={open ? "yes" : "no"} style={{ "--colour": colour } as CSSProperties}>
      <Link className={css.cover} href={href} onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()} onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()} onFocus={(e) => e.target.matches(":focus-visible") && onOpen()}>
        <span className={css.sheets} aria-hidden>
          <i />
          <i />
          <i>{tab}</i>
        </span>
        <span className={css.flap}>
          <span className={css.front}>
            <span className={css.logo}>
              {(logo ?? mark) && (
                // eslint-disable-next-line @next/next/no-img-element -- small, and already the right size
                <img src={logo ?? mark} alt={logo ? title : ""} />
              )}
              {!logo && <b>{title}</b>}
            </span>
            <span className={css.kind}>{kind}</span>
            <span className={css.does}>{does}</span>
            <Onward />
          </span>
        </span>
      </Link>
      <div className={css.contents} aria-hidden={!open}>
        <Film picture={film} playing={playing} className={css.film} />
        <p className={css.note}>
          <span>{note}</span>
          <small>{services}</small>
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img className={css.photo} style={{ objectPosition: picture.focus }} src={picture.src} alt={picture.alt} decoding="async" />
      </div>
    </li>
  );
}

/**
 * The studios, as folders: two and two, and one more under them, none quite level with the next. Under the pointer the others go pale, and a
 * film, a note and a picture come out from behind the folder and close up beside it. They are never taller than the
 * folder and always go towards the middle, so nothing is cut off. On a phone they lie under each other, and each comes
 * together as it is scrolled to. A click leads to the page about it.
 */
export function Folders({ moving }: { moving: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<string>();
  const [seen, setSeen] = useState<readonly string[]>([]);
  const phone = useMediaQuery("(max-width: 768px)");
  const closing = useRef(0);

  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        const come = entries.filter((e) => e.isIntersecting).map((e) => (e.target as HTMLElement).dataset.folder!);
        if (!come.length) return;
        setSeen((all) => [...new Set([...all, ...come])]);
        // Nothing to point with: the first one shows what a tap does
        if (!window.matchMedia("(hover: hover)").matches) setOpen((now) => now ?? come[0]);
      },
      { threshold: 0.35 },
    );
    for (const folder of list.current!.children) watch.observe(folder);
    return () => watch.disconnect();
  }, []);
  useEffect(() => () => window.clearTimeout(closing.current), []);

  const show = (id: string) => {
    window.clearTimeout(closing.current);
    setOpen(id);
  };
  const leave = () => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setOpen(undefined), 90);
  };
  return (
    <ul
      ref={list}
      id="companies"
      tabIndex={-1}
      className={css.folders}
      data-busy={open === undefined ? "no" : "yes"}
      aria-label="Our studios"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && leave()}
      onKeyDown={(e) => e.key === "Escape" && setOpen(undefined)}
    >
      {companies.map((studio) => {
        const shown = phone ? seen.includes(studio.id) : open === studio.id;
        return <Folder key={studio.id} studio={studio} open={shown} playing={moving && shown} onOpen={() => show(studio.id)} onLeave={leave} />;
      })}
    </ul>
  );
}
