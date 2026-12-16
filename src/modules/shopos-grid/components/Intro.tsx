import Image from "next/image";

import { content } from "../content";
import { Crosses, Mosaic } from "./Decor";

/** What ShopOS is: a headline on the ruled grid, then the engraving beside a 2 × 2 of what we do. */
export function Intro() {
  const t = content.intro;
  return (
    <section className="sgi" id="top">
      <div className="sg-box sgi-hero">
        <Crosses />
        <Mosaic className="sgi-m1" seed={11} cols={9} rows={6} />
        <Mosaic className="sgi-m2" seed={29} cols={7} rows={5} density={0.45} />
        <p className="sg-eyebrow">{t.eyebrow}</p>
        <h1 className="sgi-title">{t.title}</h1>
        <p className="sgi-text">{t.text}</p>
        <div className="sgi-ctas">
          {t.ctas.map((c, i) => (
            <a
              key={c.href}
              className={`sg-btn ${i === 0 ? "sg-btn-ink" : "sg-btn-line"}`}
              href={c.href}
            >
              {c.label}
            </a>
          ))}
        </div>
      </div>

      <div className="sg-box sgi-what">
        <Crosses />
        <figure className="sgi-fig">
          <Image
            src={t.engraving.src}
            alt={t.engraving.alt}
            width={1120}
            height={1400}
            sizes="(max-width: 800px) 100vw, 40vw"
            priority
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
