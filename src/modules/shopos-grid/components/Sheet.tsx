"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { PER } from "../lib/grid";
import { DotWall } from "./DotWall";

/**
 * How the white page is cut for a screen this wide: how far apart the dots are, and how many plus
 * marks wide its one column is. Wide screens get dots 12px apart and a column six marks wide;
 * narrower ones shrink the dots so six marks still fit; a phone's column is two marks wide.
 */
function cut(width: number) {
  if (width >= 1060) return { cell: 12, cols: 6 };
  if (width >= 600)
    return { cell: Math.floor((width - 40) / 6) / PER, cols: 6 };
  return { cell: Math.floor((width - 32) / 2) / PER, cols: 2 };
}

/**
 * Everything after the hero: one pure white page with the Warehouse dot wall behind all of it,
 * and one column (.sg-col) that every section keeps to, so nothing gets wider or narrower on the
 * way down. The wall starts on the block of logos ([data-anchor]); a block marked data-snap is
 * moved (with its section) to the nearest line of plus marks, so its corners land on them too.
 */
export function Sheet({ children }: { children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const [lay, setLay] = useState({ cell: 12, cols: 6 });

  useEffect(() => {
    const fit = () =>
      setLay((was) => {
        const now = cut(document.documentElement.clientWidth);
        return now.cell === was.cell && now.cols === was.cols ? was : now;
      });
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // The black parts above and below (the hero, the footer) draw their grid at the same size.
  useEffect(() => {
    const root = el.current?.closest<HTMLElement>(".sg");
    root?.style.setProperty("--G", `${lay.cell * PER}px`);
    root?.style.setProperty("--cols", `${lay.cols}`);
  }, [lay]);

  useEffect(() => {
    const host = el.current;
    const anchor = host?.querySelector<HTMLElement>("[data-anchor]");
    if (!host || !anchor) return;
    const G = lay.cell * PER;
    let raf = 0;
    const snap = () => {
      raf = 0;
      for (const s of host.querySelectorAll<HTMLElement>("[data-snap]")) {
        // The block's whole section moves, so what is written above the block stays close to it.
        const part = s.closest<HTMLElement>("section, footer") ?? s;
        part.style.paddingTop = "";
        const base = parseFloat(getComputedStyle(part).paddingTop) || 0;
        const down =
          s.getBoundingClientRect().top - anchor.getBoundingClientRect().top;
        // To the nearest line of marks, up or down, but never closer than a third of the gap.
        let move = Math.round(down / G) * G - down;
        if (base + move < base * 0.66) move += G;
        part.style.paddingTop = `${base + move}px`;
      }
    };
    const soon = () => {
      if (!raf) raf = requestAnimationFrame(snap);
    };
    snap();
    const seen = new ResizeObserver(soon);
    seen.observe(host);
    return () => {
      seen.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [lay]);

  return (
    <div
      ref={el}
      className="sg-sheet"
      data-cols={lay.cols}
      style={
        {
          "--G": `${lay.cell * PER}px`,
          "--cols": lay.cols,
        } as CSSProperties
      }
    >
      <DotWall cell={lay.cell} />
      {children}
    </div>
  );
}
