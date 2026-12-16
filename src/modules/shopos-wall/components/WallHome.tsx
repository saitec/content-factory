import { content } from '../content';
import { wallFontVariables } from '../lib/fonts';
import { After } from './After';
import { Wall } from './Wall';
import '../wall.css';

/** ShopOS V3: a rock wall that paints itself as you walk along it, then a plain page underneath. */
export function WallHome() {
  return (
    <div className={`wl ${wallFontVariables}`}>
      <header className="wl-top">
        <a href="#" className="wl-mark" aria-label="ShopOS, back to the start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/shopos-wordmark-ink.svg" alt="" width={96} height={22} />
        </a>
        <a className="wl-say" href={`mailto:${content.top.mail}`}>
          {content.top.say} <span>{content.top.mail}</span>
        </a>
      </header>
      <main>
        <Wall />
        <After />
      </main>
    </div>
  );
}
