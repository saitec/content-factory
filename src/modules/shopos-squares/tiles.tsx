"use client";

import { useEffect, useReducer, useRef, type CSSProperties } from "react";

import css from "./squares.module.css";

/** Where a tile lies, in squares of the page's grid: from the middle line, and down from the top (or the middle) of its part. */
type Place = readonly [x: number, y: number];
/** One picture's ground: the places it goes round, clear of the words and of every other spot. */
export interface Spot {
  at: readonly Place[];
  /** On a phone. Without any it is left out there. */
  phone?: readonly Place[];
}

/** One picture on its square; `turn` counts the ones this spot has had. */
interface Tile {
  turn: number;
  print: number;
  ground: string;
}
interface Out {
  /** How many pictures have been dealt. */
  dealt: number;
  spots: readonly { now: Tile; was?: Tile }[];
}

const deal =
  (prints: number, grounds: readonly string[]) =>
  (out: Out, spot: number): Out => {
    const { now } = out.spots[spot];
    // The first colour, from a different start each time, that no other picture is on.
    const taken = new Set(out.spots.map((other) => other.now.ground));
    const from = grounds.map((_, i) => grounds[(i + out.dealt) % grounds.length]);
    const ground = from.find((colour) => !taken.has(colour)) ?? from.find((colour) => colour !== now.ground)!;
    const next = { turn: now.turn + 1, print: out.dealt % prints, ground };
    return { dealt: out.dealt + 1, spots: out.spots.map((one, i) => (i === spot ? { now: next, was: now } : one)) };
  };

interface TilesProps {
  spots: readonly Spot[];
  /** Dealt in this order, over and over. */
  prints: readonly string[];
  grounds: readonly string[];
  moving: boolean;
}

/**
 * Pictures printed in dots, lying on squares of the page. Now and then one fades, and another comes up on a square nearby.
 */
export function Tiles({ spots, prints, grounds, moving }: TilesProps) {
  const root = useRef<HTMLDivElement>(null);
  const [out, turn] = useReducer(deal(prints.length, grounds), {
    dealt: spots.length,
    spots: spots.map((_, i) => ({ now: { turn: 0, print: i, ground: grounds[i % grounds.length] } })),
  });

  useEffect(() => {
    if (!moving) return;
    const box = root.current!;
    const page = box.closest<HTMLElement>("[data-menu]")!;
    const mouse = window.matchMedia("(hover: hover)");
    let seen = false;
    let beat = 0;
    let timer = 0;
    const watch = new IntersectionObserver((entries) => (seen = entries.at(-1)!.isIntersecting));
    watch.observe(box);
    const next = () => {
      const small = window.matchMedia("(max-width: 1000px)").matches;
      const here = spots.map((_, i) => i).filter((i) => !small || spots[i].phone);
      timer = window.setTimeout(next, small ? 3000 : 2600);
      // Nothing changes any more once the visitor is on the way to the next part
      if (!seen || box.getBoundingClientRect().top < -0.1 * window.innerHeight || document.hidden || page.dataset.opened !== "yes" || page.dataset.menu === "open") return;
      // Not in a row, but every other one, so it moves about the screen.
      const pick = here[(beat * (here.length > 4 ? 5 : 1)) % here.length];
      beat++;
      // One under the pointer stays to be looked at.
      const tile = box.querySelector(`[data-spot="${pick}"]:not([data-turn="out"])`)!;
      if (!(mouse.matches && tile.matches(":hover"))) turn(pick);
    };
    next();
    return () => {
      watch.disconnect();
      window.clearTimeout(timer);
    };
  }, [moving, spots]);

  // The next two are fetched before their turn.
  const { dealt } = out;
  useEffect(() => {
    if (moving) for (const ahead of [0, 1]) new Image().src = prints[(dealt + ahead) % prints.length];
  }, [moving, prints, dealt]);

  return (
    <div ref={root} className={css.tiles} aria-hidden>
      {spots.flatMap(({ at, phone }, i) => {
        const { now, was } = out.spots[i];
        return [was, now].map((tile) => {
          if (!tile) return null;
          const { turn: nth, print, ground } = tile;
          const [x, y] = at[nth % at.length];
          const [px, py] = phone?.[nth % phone.length] ?? [];
          return (
            <div
              key={`${i} ${nth}`}
              className={css.tile}
              data-spot={i}
              data-phone={phone ? undefined : "no"}
              data-turn={tile === was ? "out" : nth === 0 ? "first" : "in"}
              style={{ "--x": x, "--y": y, "--px": px, "--py": py, "--n": i, background: ground } as CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img src={prints[print]} alt="" />
            </div>
          );
        });
      })}
    </div>
  );
}
