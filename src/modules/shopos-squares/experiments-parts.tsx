"use client";

import type { CSSProperties } from "react";

import type { Ask } from "./experiments-list";
import own from "./experiments-page.module.css";
import { Marked } from "./marked";
import { placed } from "./piece";
import css from "./squares.module.css";

/** A question on its squares, and under it what there is to do. */
export const Asks = ({ ask: { title, text, tone, at, phone, high, middle }, first }: { ask: Ask; first?: boolean }) => {
  const Title = first ? "h1" : "h2";
  return (
    <div className={`${css.spot} ${own.asks}`} style={{ ...placed({ at, phone }), "--h": high[0], "--ph": high[1] } as CSSProperties} data-middle={middle ? "" : undefined}>
      <Title className={`${css.room} ${own.title}`}>
        <span>
          <Marked text={title} tone={tone} />
        </span>
      </Title>
      {text && (
        <p className={`${css.room} ${own.text}`}>
          <span>{text}</span>
        </p>
      )}
    </div>
  );
};

/** A line to pull a handle along, like the one text is picked out with, and at either end what is there. */
export const Slider = ({ label, ends, value, colour, spoken, onChange }: { label: string; ends: readonly [string, string]; value: number; colour: string; spoken: string; onChange: (value: number) => void }) => (
  <label className={`${css.room} ${own.slider}`}>
    <span aria-hidden>{ends[0]}</span>
    <input type="range" min={0} max={100} value={value} aria-label={label} aria-valuetext={spoken} style={{ "--at": value / 100, "--pick": colour } as CSSProperties} onChange={(e) => onChange(e.target.valueAsNumber)} />
    <span aria-hidden>{ends[1]}</span>
  </label>
);

/** A black block to press, as high and as black as the ones that lead somewhere. */
export const Push = ({ children, onClick, disabled, controls }: { children: string; onClick: () => void; disabled?: boolean; controls?: string }) => (
  <button type="button" className={`${css.bar} ${own.push}`} onClick={onClick} disabled={disabled} aria-controls={controls}>
    {children}
  </button>
);
