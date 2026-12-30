"use client";

import { useState } from "react";

import { lives } from "./experiments-list";
import own from "./experiments-page.module.css";
import { Asks } from "./experiments-parts";
import { Film } from "./film";
import { placed } from "./piece";
import css from "./squares.module.css";

/** One idea in five places: the same frame becomes each of them. */
export function Lives({ moving }: { moving: boolean }) {
  const [now, setNow] = useState(0);
  const [lit, setLit] = useState(false);
  const { id, at, phone } = lives.places[now];
  /** Only the one that is there is read out, or can be pressed. */
  const face = (name: string) => ({ className: own.face, "data-on": id === name ? "" : undefined, inert: id !== name });
  return (
    <div className={`${css.sheet} ${own.lives}`} data-lit={id === "switch" && lit ? "" : undefined}>
      <Asks ask={lives.ask} />
      <div className={own.places} role="group" aria-label="Where the idea goes">
        {lives.places.map((place, i) => (
          <button key={place.id} type="button" aria-pressed={i === now} onClick={() => setNow(i)}>
            {place.name}
          </button>
        ))}
      </div>
      <div className={own.stage}>
        <div className={`${css.spot} ${css.shown} ${own.life}`} style={placed({ at, phone })} data-life={id}>
          <div {...face("poster")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img className={css.media} src={lives.poster.src} alt={lives.poster.alt} loading="lazy" decoding="async" />
          </div>
          <div {...face("phone")}>
            <Film picture={lives.phone} playing={moving && id === "phone"} className={css.media} />
            <p>{lives.phone.says}</p>
          </div>
          <div {...face("shelf")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img className={css.media} src={lives.shelf.src} alt={lives.shelf.alt} loading="lazy" decoding="async" />
            <p>{lives.shelf.says}</p>
          </div>
          <div {...face("stop")}>
            <p>
              {lives.stop.says.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={lives.stop.src} alt={lives.stop.alt} loading="lazy" decoding="async" />
          </div>
          <div {...face("switch")}>
            <button type="button" role="switch" aria-checked={lit} aria-label={lives.switch.label} onClick={() => setLit(!lit)}>
              <i />
            </button>
            <p aria-live="polite">{lit ? lives.switch.on : lives.switch.off}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
