"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import { useReducedMotion } from "@/lib/motion";

import { home, opening, sides } from "./content";
import { Marked } from "./marked";
import { Menu } from "./menu";
import css from "./squares.module.css";
import { useSeen } from "./use-seen";
import { Ways } from "./ways";

const still = () => () => {};
/** The side the link here asked for (?for=agencies). */
const asked = () => new URLSearchParams(window.location.search).get("for");

/** For brands and for agencies, one page: the switch changes what is on it, where it stands. */
export function WorkWithUs() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const now = useSyncExternalStore(still, asked, () => null);
  const [, setNow] = useState(now);
  const { id, title, text, tone, ways } = sides.find((side) => side.id === now) ?? sides[0];
  /** Kept in the address, so that it is still this side after going elsewhere and back, and can be sent to someone. */
  const turnTo = (side: string) => {
    window.history.replaceState(null, "", `?for=${side}`);
    setNow(side);
  };
  const moving = !useReducedMotion();
  useSeen(root, `[data-side="${id}"] mark`, moving);
  useLayoutEffect(() => () => setMenuOpen(false), []);

  return (
    <div ref={root} className={css.root} data-moving={moving ? "yes" : "no"} data-opened="yes" data-menu={menuOpen ? "open" : "shut"}>
      <Menu away open={menuOpen} onOpenChange={setMenuOpen} />
      <main className={css.withUs} inert={menuOpen}>
        <Link className={css.homeward} href={home}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a drawing */}
          <img src={opening.logo.src} width={opening.logo.width} height={opening.logo.height} alt={opening.logo.alt} />
        </Link>
        <div className={css.sides} role="group" aria-label="Who are you?" data-at={id}>
          {sides.map(({ id: side, label }) => (
            <button key={side} type="button" aria-pressed={side === id} onClick={() => turnTo(side)}>
              {label}
            </button>
          ))}
        </div>
        <div key={id} className={css.side} data-side={id}>
          <h1 className={`${css.workIntro} ${css.room}`} data-long="">
            {title}
          </h1>
          <p className={`${css.workText} ${css.room}`}>
            <Marked text={text} tone={tone} />
          </p>
          <Ways ways={ways} />
        </div>
      </main>
      <div className={css.vignette} aria-hidden />
    </div>
  );
}
