import { content } from "../content";
import { Bloom } from "./Bloom";

/**
 * The first screen after the loader, all black: the ShopOS logo and “Let’s talk” at the top,
 * the statement of what ShopOS is in the middle with a scroll cue under it, and low on the right
 * a flower blooming out of the dark, partly off the screen, with tracking boxes on it. The
 * statement rises in as the loader's columns roll away.
 */
export function Hero() {
  const t = content.hero;
  return (
    <section className="sgb" id="top">
      <header className="sgb-top">
        <a
          className="sgb-home"
          href={t.top.home.href}
          aria-label={t.top.home.label}
        >
          <span className="sgb-logo" />
        </a>
        <a className="sg-btn sg-btn-white sgb-cta" href={t.top.cta.href}>
          {t.top.cta.label}
        </a>
      </header>
      <h1 className="sgb-title">
        {t.title.map((line) => (
          <span key={line}>
            {line
              .split("*")
              .map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}{" "}
          </span>
        ))}
      </h1>
      <p className="sgb-scroll">
        <span>{t.scroll}</span>
        <i aria-hidden />
      </p>
      <Bloom {...t.bloom} labels={t.labels} />
    </section>
  );
}
