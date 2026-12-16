'use client';

import { useEffect, useRef, useState } from 'react';

import { content } from '../content';

/** Banner, logo, page links on the left; the address and a black button on the right. Turns light over the black footer. */
export function Header() {
  const [banner, setBanner] = useState(true);
  const [light, setLight] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const h = content.header;

  useEffect(() => {
    const footer = document.getElementById('xp-footer');
    if (!footer) return;
    const onScroll = () => setLight(footer.getBoundingClientRect().top < 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header ref={ref} className="xph" data-banner={banner} data-theme={light ? 'light' : 'dark'}>
      {banner && (
        <div className="xph-banner">
          <a className="xph-banner-link" href={content.banner.href}>
            <span>{content.banner.label}</span>
          </a>
          <button type="button" className="xph-banner-close" onClick={() => setBanner(false)} aria-label="Close">
            <svg viewBox="0 0 8 8" aria-hidden>
              <path d="M1 1l6 6M7 1L1 7" />
            </svg>
          </button>
        </div>
      )}
      <div className="xph-left">
        <a className="xph-logo" href="/shopos-website">
          {h.logo}
        </a>
        <nav className="xph-pages">
          {h.pages.map((p) => (
            <div key={p.label} className="xph-page-w">
              <a className="xph-page" data-active={p.active} href={p.href}>
                {p.sub && (
                  <>
                    <span>{p.sub}</span>
                    <br />
                  </>
                )}
                {p.label}
              </a>
              {p.hover && <p className="xph-hover">{p.hover}</p>}
            </div>
          ))}
        </nav>
      </div>
      <div className="xph-right">
        <a className="xph-signin" href={h.signIn.href}>
          {h.signIn.label}
        </a>
        <a className="xph-member" href={h.cta.href}>
          <span className="xph-member-w">
            <span>{h.cta.label}</span>
            <span aria-hidden>{h.cta.label}</span>
          </span>
        </a>
      </div>
    </header>
  );
}
