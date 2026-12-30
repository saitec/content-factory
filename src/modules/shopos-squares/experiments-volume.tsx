"use client";

import { useState, type CSSProperties } from "react";

import { IMG } from "./content";
import { volume } from "./experiments-list";
import own from "./experiments-page.module.css";
import { Asks, Slider } from "./experiments-parts";
import { placed } from "./piece";
import css from "./squares.module.css";

/** An ad with a volume: what it says, how large, and who says it. */
export function Volume() {
  const [value, setValue] = useState(50);
  const at = Math.round(value / 25);
  const { says, ground } = volume.levels[at];
  return (
    <div className={`${css.sheet} ${own.volume}`}>
      <Asks ask={volume.ask} />
      {/* Within a level it goes on growing a little */}
      <div className={`${css.spot} ${css.shown} ${own.ad}`} style={{ ...placed({ at: [1, 3, 14, 7], phone: [0, 4, 8, 9] }), background: ground, "--more": 1 + (value / 25 - at) * 0.16 } as CSSProperties} data-level={at}>
        <p>{says}</p>
        {volume.levels.map(({ face }, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
          <img key={face} src={`${IMG}/tiles/${face}.webp`} alt={i === at ? `Someone ${face}` : ""} data-on={i === at ? "" : undefined} loading="lazy" decoding="async" />
        ))}
        {volume.bursts.map((burst) => (
          <b key={burst} aria-hidden>
            <span>{burst}</span>
          </b>
        ))}
      </div>
      <div className={`${css.spot} ${own.long}`} style={placed({ at: [3, 10, 10, 1], phone: [0, 13, 8, 1] })}>
        <Slider label={volume.label} ends={volume.ends} value={value} colour="#ff5a00" spoken={says} onChange={setValue} />
      </div>
    </div>
  );
}
