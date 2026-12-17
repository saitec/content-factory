import { content } from '../content';

/** A last hello: a line in serif, the chat button, the socials and the credit, over half the wordmark. */
export function Footer() {
  const f = content.footer;
  const { cta, status } = content.hero;
  return (
    <footer className="fh-foot" id="contact">
      <h2 className="fh-foot-title" data-reveal>
        {f.title}
      </h2>
      <p className="fh-foot-line fh-grey" data-reveal>
        {f.line}
      </p>
      <div className="fh-chat" data-reveal>
        <a className="fh-pill" href={cta.href}>
          {cta.label}
        </a>
        <p className="fh-status">
          <span>{status[0]}</span>
          <span className="fh-grey">{status[1]}</span>
        </p>
      </div>
      <ul className="fh-socials" data-reveal>
        {f.socials.map((s) => (
          <li key={s.href}>
            <a href={s.href} target="_blank" rel="noreferrer">
              {s.label} ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="fh-credit">{f.credit}</p>
      <div className="fh-foot-mark" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/glass-home/brand/shopos-wordmark-ink.svg" alt="" width={1116} height={261} />
      </div>
    </footer>
  );
}
