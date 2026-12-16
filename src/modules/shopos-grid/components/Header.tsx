import { content } from "../content";

/** A thin ruled bar: the ShopOS ink logo, three links and one blue button. */
export function Header() {
  const h = content.header;
  return (
    <header className="sgh">
      <div className="sgh-in">
        <a className="sgh-logo" href="/shopos-website" aria-label="ShopOS home">
          {/* eslint-disable-next-line @next/next/no-img-element -- the brand SVG as it is */}
          <img
            src="/brand/shopos-logo.svg"
            alt="ShopOS"
            width={181}
            height={43}
          />
        </a>
        <nav className="sgh-nav">
          {h.nav.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <a className="sg-btn sg-btn-blue sgh-cta" href={h.cta.href}>
          {h.cta.label}
        </a>
      </div>
    </header>
  );
}
