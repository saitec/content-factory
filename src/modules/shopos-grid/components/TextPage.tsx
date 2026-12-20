import Link from "next/link";

import { HOME, content, patches, studios } from "../content";
import { fonts } from "../fonts";
import "../grid.css";
import { Letters } from "./Letters";

/** The studios in a list: the felt patch, the name and what it does, going to its site if it has one. */
function Studios() {
  return (
    <ul>
      {studios.map((s) => {
        const patch = patches.find((p) => p.id === s.id);
        const inside = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- cut-outs, sized by CSS */}
            {patch && <img src={patch.src} alt="" />}
            <b>{s.name}</b>
            <span>{s.line}</span>
          </>
        );
        return (
          <li key={s.id}>
            {s.link ? (
              <a href={s.link} target="_blank" rel="noreferrer">
                {inside}
              </a>
            ) : (
              <div>{inside}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** The About page, a plain white one: the mark, which goes home, who we are, then each studio. */
export function About() {
  const t = content.about;
  return (
    <div className={`sg sgt ${fonts}`}>
      <header className="sgt-top">
        <Link href={HOME} aria-label="ShopOS, home">
          <span className="sgb-icon" aria-hidden />
        </Link>
      </header>
      <main className="sgt-main">
        <h1>
          <span className="sg-sr">{t.title}</span>
          <Letters text={t.title} />
        </h1>
        {t.lines.map((l) => (
          <p key={l} className="sgt-line">
            {l}
          </p>
        ))}
        <section className="sgt-studios" aria-labelledby="studios">
          <h2 id="studios">{t.studios}</h2>
          <Studios />
        </section>
      </main>
      <footer className="sgt-foot">
        <span>{content.contact.place}</span>
        <a href={`mailto:${content.contact.mail}`}>{content.contact.mail}</a>
      </footer>
    </div>
  );
}
