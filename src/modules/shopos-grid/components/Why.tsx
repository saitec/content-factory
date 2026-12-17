"use client";

import { type CSSProperties } from "react";

import { content } from "../content";
import { useSeen } from "./useSeen";

/**
 * Why ShopOS, as one block cut on the wall's plus marks like the block of logos above: a wide cell
 * with one line on what happens when an agency joins and a smaller one under it, then the four
 * things it gets, a cell each.
 */
export function Why() {
  const t = content.why;
  const cells = useSeen<HTMLDivElement>();
  return (
    <section className="sgy" id="why">
      <div className="sg-col">
        <div className="sgy-cells" ref={cells} data-snap>
          <div
            className="sgy-cell sgy-head"
            style={{ "--n": 0 } as CSSProperties}
          >
            <p className="sg-eyebrow">{t.label}</p>
            <h2 className="sgy-title">{t.title}</h2>
            <p className="sgy-sub">{t.text}</p>
          </div>
          {t.cells.map((c, i) => (
            <div
              key={c.title}
              className="sgy-cell"
              style={{ "--n": i + 1 } as CSSProperties}
            >
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
