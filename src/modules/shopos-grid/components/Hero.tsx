import { content } from "../content";
import { Bloom } from "./Bloom";

/**
 * The first screen after the loader, all black: a small Times headline and two lines on what
 * ShopOS does on the left (type after Immersive Garden), and at the far end a flower blooming
 * out of the black, under a technical readout that tracks it. The copy rises in from the bottom
 * as the white loader lifts away.
 */
export function Hero() {
  const t = content.hero;
  return (
    <section className="sgb" id="top">
      <div className="sgb-copy">
        <h1 className="sgb-title">
          {t.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <div className="sgb-foot">
          <p className="sgb-text">
            {t.text.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </p>
          <a className="sg-btn sg-btn-white sgb-cta" href={t.cta.href}>
            {t.cta.label}
          </a>
        </div>
      </div>
      <Bloom {...t.bloom} hud={t.hud} />
    </section>
  );
}
