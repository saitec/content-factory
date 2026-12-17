import { content } from '../content';
import { Doodle, Mark } from './Ink';

const INK = '#2547b5';

/** The Warehouse as a scrapbook page: three shots clipped and stamped, with labels in blue pen. */
export function Warehouse() {
  const w = content.warehouse;
  const [a, b, c] = w.shots;
  return (
    <section className="fh-ware" id="warehouse">
      <header className="fh-ware-head" data-reveal>
        <p className="fh-struck">
          {w.struck}
          <Mark how="strike" />
        </p>
        <h2 className="fh-ware-title">
          {w.title}
          <Mark how="under" />
        </h2>
      </header>

      <div className="fh-collage" data-reveal>
        <figure className="fh-snap fh-snap-a">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.src} alt={a.alt} width={a.size[0]} height={a.size[1]} loading="lazy" />
          <Clip />
        </figure>
        <figure className="fh-snap fh-snap-b">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt={b.alt} width={b.size[0]} height={b.size[1]} loading="lazy" />
        </figure>
        <figure className="fh-snap fh-snap-c">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.src} alt={c.alt} width={c.size[0]} height={c.size[1]} loading="lazy" />
        </figure>
        <Postmark />
        <Doodle shape="star" className="fh-blue fh-blue-1" />
        <Doodle shape="sparkle" className="fh-blue fh-blue-2" />
        <Doodle shape="curl" className="fh-blue fh-blue-3" />
        <Doodle shape="heart" className="fh-blue fh-blue-4" />
        <p className="fh-pen fh-ware-note">
          {w.noteTop}
          <Mark how="arrow" />
        </p>
      </div>

      <p className="fh-pen fh-readby" data-reveal>
        <span className="fh-readby-label">
          {w.readBy.label}
          <Mark how="under" />
        </span>{' '}
        {w.readBy.before}{' '}
        <span className="fh-struck-pen">
          {w.readBy.struck}
          <Mark how="strike" />
        </span>
        {w.readBy.after}
      </p>
      <p className="fh-ware-body" data-reveal>
        {w.body}
      </p>
    </section>
  );
}

function Clip() {
  return (
    <svg className="fh-clip" viewBox="0 0 30 80" aria-hidden="true">
      <path d="M10 66V16C10 8 20 8 20 16V60C20 66 14 66 14 60V22" fill="none" stroke="#9aa3ad" strokeWidth="3" strokeLinecap="round" />
      <path d="M10 66C10 76 24 76 24 66V12C24 2 6 2 6 12V54" fill="none" stroke="#c4cbd2" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Postmark() {
  return (
    <svg className="fh-postmark" viewBox="0 0 220 120" aria-hidden="true">
      <defs>
        <path id="fh-ring" d="M60 104A44 44 0 1 1 60.1 104" />
      </defs>
      <circle cx="60" cy="60" r="52" fill="none" stroke={INK} strokeWidth="2.4" />
      <circle cx="60" cy="60" r="34" fill="none" stroke={INK} strokeWidth="1.6" />
      <text fill={INK} fontSize="10.5" letterSpacing="2.2">
        <textPath href="#fh-ring">SHOPOS WAREHOUSE · BENGALURU · </textPath>
      </text>
      <text x="60" y="56" textAnchor="middle" fill={INK} fontSize="11">
        KEPT
      </text>
      <text x="60" y="71" textAnchor="middle" fill={INK} fontSize="9">
        2026
      </text>
      <path
        d="M118 40C130 34 142 46 154 40S178 34 190 40S206 46 216 40M118 60C130 54 142 66 154 60S178 54 190 60S206 66 216 60M118 80C130 74 142 86 154 80S178 74 190 80S206 86 216 80"
        fill="none"
        stroke={INK}
        strokeWidth="2.2"
      />
    </svg>
  );
}
