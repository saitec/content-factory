import { xpFontVariables } from '../lib/fonts';
import { Advantages } from './Advantages';
import { Experience } from './Experience';
import { Header } from './Header';
import { SiteFooter } from './SiteFooter';
import '../xp.css';

/** ShopOS V3: a rebuild of the David Whyte Experience, with ShopOS's words, studios and links. */
export function XpHome() {
  return (
    <div className={`xp ${xpFontVariables}`}>
      <Header />
      <main className="xp-main">
        <Experience />
        <Advantages />
      </main>
      <SiteFooter />
    </div>
  );
}
