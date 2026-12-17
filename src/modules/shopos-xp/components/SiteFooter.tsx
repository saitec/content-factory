import { content } from '../content';

const f = content.footer;

/** The black site footer: big links left, two blocks and small links right, a thin bottom row. */
export function SiteFooter() {
  return (
    <footer id="xp-footer" className="xpft">
      <div className="xpft-top">
        <div className="xpft-left">
          <div className="xpft-links">
            {f.links.map((l) => (
              <a key={l.label} className="xpft-link" href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        </div>
        <div className="xpft-right">
          <div className="xpft-blocks">
            {f.blocks.map((b) => (
              <div key={b.title} className="xpft-block">
                <div>
                  <span className="xpft-block-title">{b.title}</span>
                  <p className="xpft-block-description">{b.description}</p>
                </div>
                <a className="xpft-rect" href={b.cta.href} target={b.cta.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                  {b.cta.label}
                </a>
              </div>
            ))}
          </div>
          <div className="xpft-small">
            {f.smallLinks.map((l) => (
              <a key={l.label} className="xpft-small-link" href={l.href} target="_blank" rel="noreferrer">
                {l.label}
                <span aria-hidden>→</span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="xpft-bottom">
        <div className="xpft-bottom-left">
          <p>{f.copyright}</p>
        </div>
        <div className="xpft-bottom-right">
          <div className="xpft-socials">
            {f.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </div>
          <a className="xpft-mail" href="mailto:hi@shopos.ai">
            hi@shopos.ai
          </a>
        </div>
      </div>
    </footer>
  );
}
