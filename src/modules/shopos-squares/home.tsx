"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/lib/motion";

import { Agencies } from "./agencies";
import { Contact } from "./contact";
import { notes, work, type Play, type Topic } from "./content";
import { Ending } from "./ending";
import { Experiments } from "./experiments";
import { Hero } from "./folds";
import { Memory } from "./memory";
import { Menu } from "./menu";
import { Notes } from "./notes";
import { Opening } from "./opening";
import { Player } from "./player";
import { usePops } from "./pops";
import { Project } from "./project";
import css from "./squares.module.css";
import { useSquish } from "./squish";
import { useSeen } from "./use-seen";
import { useStory } from "./use-story";

/** The arrow that follows the pointer over a picture you can open. It waits for the pointer to move. */
function Arrow() {
  const arrow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = arrow.current!;
    let moved = false;
    const over = (e: PointerEvent) => {
      el.dataset.on = moved && e.target instanceof Element && e.target.closest("[data-arrow]") ? "yes" : "no";
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      moved = true;
      el.style.translate = `${e.clientX}px ${e.clientY}px`;
      over(e);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
    };
  }, []);
  return (
    <div ref={arrow} className={css.arrow} data-on="no" aria-hidden>
      <svg viewBox="0 0 108 88" fill="none" stroke="currentColor" strokeWidth="9">
        <path d="M0 44h100M60 4l40 40-40 40" />
      </svg>
    </div>
  );
}

/** All that is picked out, but for what Brand Memory says on its way: it lights that itself. */
const PICKED = 'mark:not([data-memory="words"]:not([data-first]) *)';

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [play, setPlay] = useState<Play>();
  const [topic, setTopic] = useState<Topic>("brand");
  const moving = !useReducedMotion();
  useStory(root, moving);
  usePops(root, moving);
  useSeen(root, PICKED, moving, "-40%");
  useSquish();
  // Next keeps this page's state when the visitor goes elsewhere: coming back should not land on an open menu.
  useLayoutEffect(() => () => setMenuOpen(false), []);

  return (
    <div ref={root} className={css.root} data-moving={moving ? "yes" : "no"} data-menu={menuOpen ? "open" : "shut"}>
      <Menu open={menuOpen} onOpenChange={setMenuOpen} />
      <main inert={menuOpen}>
        <div className={css.screen} data-part="screen" aria-hidden />

        <Opening moving={moving} />
        <Hero moving={moving} />
        <Memory moving={moving} />

        <section id="work" className={css.work} aria-label="Our work">
          <h2 className={`${css.workIntro} ${css.room}`}>{work.intro}</h2>
          <div className={`${css.sheet} ${css.projects}`}>
            <Notes notes={notes.work} moving={moving} />
            {work.projects.map((project) => (
              <Project key={project.id} project={project} moving={moving && !play} onPlay={setPlay} />
            ))}
          </div>
        </section>

        <Agencies onAsk={() => setTopic("agency")} />
        <Experiments moving={moving && !play} />
        <Contact topic={topic} onTopic={setTopic} />
        <Ending moving={moving} />
      </main>
      <div className={css.vignette} data-part="vignette" aria-hidden />
      <Arrow />
      {play && <Player play={play} onClose={() => setPlay(undefined)} />}
    </div>
  );
}
