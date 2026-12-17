import { content } from "../content";
import { Bloom } from "./Bloom";
import { Lines } from "./Lines";

/**
 * The first screen after the loader, black with a faint grid: the ShopOS logo and “Let’s talk” at the top,
 * what ShopOS is on the left (a big line and a smaller one), and low on the right a flower blooming out of
 * the dark, partly off the screen, with tracking boxes on it. The statement rises in as the
 * loader's columns roll away.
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
          <svg className="sgb-chev" viewBox="0 0 12 12" aria-hidden>
            <path d="M4.5 2.5 8 6l-3.5 3.5" />
          </svg>
        </a>
      </header>
      <div className="sgb-copy">
        <h1 className="sgb-title">{t.title}</h1>
        <p className="sgb-sub">{t.sub}</p>
      </div>
      <Bloom {...t.bloom} labels={t.labels} />
      <Lines />
    </section>
  );
}
