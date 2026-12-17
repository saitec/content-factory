import Image from "next/image";

import { content } from "../content";
import { Crosses } from "./Decor";

/** What we do: the engraving beside a 2 × 2 of the four things ShopOS is. */
export function Intro() {
  const t = content.intro;
  return (
    <section className="sgi" id="reasons">
      <div className="sg-box sgi-what">
        <Crosses />
        <figure className="sgi-fig">
          <Image
            src={t.engraving.src}
            alt={t.engraving.alt}
            width={1120}
            height={1400}
            sizes="(max-width: 800px) 100vw, 40vw"
          />
          <figcaption>{t.engraving.caption}</figcaption>
        </figure>
        <div className="sgi-grid">
          <p className="sg-eyebrow sgi-label">{t.label}</p>
          {t.cells.map((c, i) => (
            <div
              key={c.title}
              className="sgi-cell"
              data-filled={c.filled ? "" : undefined}
            >
              <p className="sgi-num">
                {String(i + 1).padStart(2, "0")} <span>{"//"}</span> {c.title}
              </p>
              <p className="sgi-cell-text">{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
