import { content } from "../content";
import { Bloom } from "./Bloom";

/**
 * The first screen after the loader: a quiet Times headline and two lines on what ShopOS does
 * on the left (type after Immersive Garden), and a flower blooming on the right with
 * computer-vision marks reading it. It rises in from the bottom as the loader lifts away.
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
          <a className="sg-btn sg-btn-ink sgb-cta" href={t.cta.href}>
            {t.cta.label}
          </a>
        </div>
      </div>
      <Bloom video={t.bloom.video} />
    </section>
  );
}
