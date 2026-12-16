import { folioFontVariables } from '../lib/fonts';
import { About } from './About';
import { Book } from './Book';
import { Footer } from './Footer';
import { Hero } from './Hero';
import { Nav, Rule } from './Nav';
import { Reveal } from './Reveal';
import { Warehouse } from './Warehouse';
import '../folio.css';

/** The ShopOS home as a folio on warm white paper inside a navy frame: hello, about, the studio book, the Warehouse, and a last hello. */
export function FolioHome() {
  return (
    <Reveal className={`fh ${folioFontVariables}`}>
      <div className="fh-frame" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Rule />
        <About />
        <Rule />
        <Book />
        <Rule />
        <Warehouse />
        <Rule />
      </main>
      <Footer />
    </Reveal>
  );
}
