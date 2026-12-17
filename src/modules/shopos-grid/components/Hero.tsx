import { content } from "../content";
import { Bloom } from "./Bloom";

/**
 * The first screen after the loader, after the “We’re growing together” card: a serif headline
 * and a short line on the left, and a blurred flower blooming on the right with a field of
 * scanning digits over it. It rises in from the bottom as the loader lifts away.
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
          <p className="sgb-text">{t.text}</p>
          <div className="sgb-ctas">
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
      </div>
      <Bloom video={t.bloom.video} />
    </section>
  );
}
