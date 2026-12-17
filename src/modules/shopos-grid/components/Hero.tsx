import { content } from "../content";
import { Bloom } from "./Bloom";

/**
 * The first screen after the loader, all black: the ShopOS logo and “Let’s talk” at the top,
 * one big Times statement of what ShopOS is, and behind it part of a flower blooming out of the
 * dark, with tracking boxes moving over it. The statement rises in from the bottom as the white
 * loader lifts away.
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
          <span key={line}>{line} </span>
        ))}
      </h1>
      <Bloom {...t.bloom} labels={t.labels} />
    </section>
  );
}
