import { chapters, content } from "../content";
import { roman } from "../lib/grid";
import { Crosses, Mosaic } from "./Decor";
import { DitherImage } from "./DitherImage";

/** Why ShopOS, in six classical paintings: each comes up in blue dither and turns to colour as it rises. */
export function Story() {
  const t = content.story;
  return (
    <section className="sgy" id="story">
      <div className="sg-box sgy-head">
        <Crosses />
        <Mosaic
          className="sgy-m"
          seed={53}
          cols={8}
          rows={5}
          palette={["#c9d3fb", "#a9b8f6", "#e3e8fd", "#8ea2f2"]}
        />
        <p className="sg-eyebrow">{t.label}</p>
        <h2 className="sg-h2">{t.title}</h2>
        <p className="sgy-text">{t.text}</p>
      </div>
      {chapters.map((c, i) => (
        <article
          key={c.id}
          className="sg-box sgy-ch"
          data-flip={i % 2 ? "" : undefined}
        >
          <Crosses />
          <div className="sgy-frame">
            <DitherImage src={c.painting} alt={c.alt} />
          </div>
          <div className="sgy-plate">
            <p className="sgy-num">{roman(i + 1)}</p>
            <h3>{c.title}</h3>
            <p className="sgy-lines">{c.lines.join(" ")}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
