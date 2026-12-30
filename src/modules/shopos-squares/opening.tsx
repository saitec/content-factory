import type { CSSProperties } from "react";

import { opening, prints } from "./content";
import { Marked } from "./marked";
import { NotePicture } from "./notes";
import css from "./squares.module.css";
import { Tiles, type Spot } from "./tiles";

/** Counted from the middle of the screen, round the name. */
const SPOTS: readonly Spot[] = [
  { at: [[-8, -5], [-6, -3], [-10, -4]], phone: [[-3, -7], [-4, -4]] },
  { at: [[-1, -5], [-4, -5], [2, -5]] },
  { at: [[5, -4], [7, -5]], phone: [[1, -5], [-1, -4]] },
  { at: [[-9, -1], [-6, 0], [-9, 0]] },
  { at: [[7, 0], [5, -1], [8, -2]] },
  { at: [[0, 3], [-1, 3], [1, 3]] },
];

/** Small and in pencil, in squares no picture ever lies on: [x, y, how large], counted as the pictures are. `side`: only there on a tablet. */
const SCRIBBLES: readonly { name: string; at: readonly [number, number, number]; phone?: readonly [number, number, number]; side?: true }[] = [
  { name: "circles", at: [-3.9, -3, 1.65], phone: [-0.95, -5.95, 1.8] },
  { name: "steps", at: [5.25, 1.15, 1.7], phone: [5.6, 0.8, 1.9], side: true },
];

/**
 * What the page opens on: coloured squares burst out of the middle, one inside the other, until the last is black. On
 * it a square of paper shows the name, waits a second, and opens until the whole screen is paper, with a line in
 * the corner and pictures landing round the name. All of that is
 * CSS, so it starts before any script has run. By then it is the page's own paper: it scrolls on from there (use-story.ts).
 */
export function Opening({ moving }: { moving: boolean }) {
  return (
    <section className={css.opening} data-part="opening">
      <div className={css.burst} data-part="burst">
        {opening.arrive.map((colour, i) => (
          <i key={colour} className={css.arriving} style={{ background: colour, "--nth": i } as CSSProperties} aria-hidden />
        ))}
        <i className={css.arriving} style={{ background: "#000", "--nth": opening.arrive.length } as CSSProperties} aria-hidden />
        <div className={css.scene} data-part="scene">
          <Tiles spots={SPOTS} {...prints.opening} moving={moving} />
          <div className={css.tiles} aria-hidden>
            {SCRIBBLES.map(({ name, at, phone = at, side }, i) => (
              <span
                key={name}
                className={css.scribble}
                style={{ "--x": at[0], "--y": at[1], "--size": at[2], "--px": phone[0], "--py": phone[1], "--psize": phone[2], "--n": i } as CSSProperties}
                data-side={side ? "" : undefined}
              >
                <NotePicture name={name} />
              </span>
            ))}
          </div>
          <p className={`${css.name} ${css.room}`}>
            {/* eslint-disable @next/next/no-img-element -- already sized and compressed */}
            <img src={opening.logo.src} width={opening.logo.width} height={opening.logo.height} alt={opening.logo.alt} fetchPriority="high" />
            <span className={css.lab} role="img" aria-label={opening.lab.says}>
              {opening.lab.letters.map(({ src, width, paper, wide, turn, down, light }, i) => (
                <span key={src} className={css.cut} style={{ "--w": wide, "--turn": `${turn}deg`, "--down": down, "--n": i, "--paper-colour": paper } as CSSProperties}>
                  <span>
                    <img src={src} width={width} height={200} alt="" data-light={light ? "" : undefined} fetchPriority="high" />
                  </span>
                </span>
              ))}
            </span>
            {/* eslint-enable @next/next/no-img-element */}
          </p>
          <div className={css.billboard}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={opening.billboard.src} width={opening.billboard.width} height={opening.billboard.height} alt={opening.billboard.alt} />
          </div>
          <p className={`${css.aside} ${css.room}`}>
            <span>
              <Marked text={opening.text} />
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
