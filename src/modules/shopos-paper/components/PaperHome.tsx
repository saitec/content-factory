import { spFontVariables } from '../lib/fonts';
import { Footer } from './Footer';
import { Hero } from './Hero';
import { Intro } from './Intro';
import { Nav } from './Nav';
import { Studios } from './Studios';
import { Why } from './Why';
import { WorldModel } from './WorldModel';
import '../shopos-paper.css';

/** The ShopOS home on paper: hero, what we are, why, the studios, the world model, and where we are. */
export function PaperHome() {
  return (
    <div className={`sp ${spFontVariables}`}>
      {/* The crayon wobble every doodle is drawn through. */}
      <svg className="sp-defs" aria-hidden="true" focusable="false">
        <filter id="sp-wobble">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
      </svg>
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Why />
        <Studios />
        <WorldModel />
      </main>
      <Footer />
    </div>
  );
}
