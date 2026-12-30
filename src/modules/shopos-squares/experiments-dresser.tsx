"use client";

import { useState } from "react";

import { IMG } from "./content";
import { dresser } from "./experiments-list";
import own from "./experiments-page.module.css";
import { Asks, Push } from "./experiments-parts";
import { Notes } from "./notes";
import { Piece, placed } from "./piece";
import css from "./squares.module.css";

const { outfits } = dresser;

/** Katalog's mannequin, in two halves: what it has on above goes with whatever it has on below. */
export function Dresser({ moving }: { moving: boolean }) {
  const [top, setTop] = useState(0);
  const [legs, setLegs] = useState(1);
  const next = (nth: number) => (nth + 1) % outfits.length;
  return (
    <div className={`${css.sheet} ${own.dresser}`}>
      <Asks ask={dresser.ask} />
      <div className={own.dressing}>
        <div className={`${css.spot} ${css.shown} ${own.mannequin}`} style={placed({ at: [7, 0, 5, 9], phone: [1, 0, 5, 9] })} role="img" aria-label={`A mannequin in ${outfits[top].top} and ${outfits[legs].legs}`}>
          <div>
            {(["legs", "top"] as const).map((half) =>
              outfits.map(({ id }, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
                <img key={half + id} src={`${IMG}/experiments/${half}-${id}.webp`} alt="" data-half={half} data-on={(half === "top" ? top : legs) === i ? "" : undefined} loading="lazy" decoding="async" />
              )),
            )}
          </div>
        </div>
        <Notes notes={dresser.notes} moving={moving} />
        <div className={css.spot} style={placed({ at: [12, 3, 4, 1], phone: [0, 9, 4, 1] })}>
          <Push onClick={() => setTop(next(top))}>{dresser.jacket}</Push>
        </div>
        <div className={css.spot} style={placed({ at: [12, 6, 4, 1], phone: [4, 9, 4, 1] })}>
          <Push onClick={() => setLegs(next(legs))}>{dresser.trousers}</Push>
        </div>
      </div>
      <Piece piece={dresser.empty} moving={moving} />
      <p className={`${css.spot} ${css.room} ${own.caption}`} style={placed(dresser.emptyText)}>
        {dresser.emptyText.text}
      </p>
    </div>
  );
}
