'use client';

import { useLenis } from 'lenis/react';

import { content } from '../content';

const { after, footer } = content;

/** After the wall, the page turns plain, the way the reference does: the pitch, what you get, questions, and a way back. */
export function After() {
  const lenis = useLenis();
  const restart = () => {
    window.dispatchEvent(new Event('wall:restart'));
    if (lenis) lenis.scrollTo(0, { duration: 2.6 });
    else window.scrollTo({ top: 0 });
  };
  const share = encodeURIComponent(footer.shareUrl);
  return (
    <section className="wl-after" id="work-with-us" aria-labelledby="wl-after-title">
      <div className="wl-after-head">
        <p className="wl-kicker">{after.kicker}</p>
        <h2 id="wl-after-title" className="wl-after-title">
          {after.title}
        </h2>
        <p className="wl-after-body">{after.body}</p>
      </div>

      <div className="wl-gets">
        <h3 className="wl-kicker">{after.getTitle}</h3>
        <ol>
          {after.gets.map((g, i) => (
            <li key={g.t}>
              <span className="wl-get-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="wl-get-t">{g.t}</span>
              <span className="wl-get-d">{g.d}</span>
            </li>
          ))}
        </ol>
        <div className="wl-ctas">
          {after.ctas.map((c) => (
            <div key={c.label} className="wl-cta">
              <span>{c.note}</span>
              <a href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
                {c.label}
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="wl-faq">
        <h2 className="wl-faq-title">
          {after.faqTitle.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </h2>
        <div className="wl-faq-list">
          {after.faq.map((f) => (
            <details key={f.q}>
              <summary>
                <span>{f.q}</span>
                <i aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      <footer className="wl-foot" id="contact">
        <div className="wl-foot-share">
          <span>{footer.share}</span>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${share}`} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={`https://x.com/intent/post?url=${share}`} target="_blank" rel="noreferrer">
            X
          </a>
        </div>
        <p className="wl-foot-sub">{footer.subtitle}</p>
        <p className="wl-foot-title">{footer.title}</p>
        <button type="button" className="wl-restart" onClick={restart}>
          {footer.restart}
        </button>
        <div className="wl-foot-row">
          <nav aria-label="ShopOS elsewhere">
            {footer.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </nav>
          <p>{footer.credit}</p>
          <p className="wl-foot-after">{footer.after}</p>
        </div>
      </footer>
    </section>
  );
}
