import { xpFontVariables } from '../lib/fonts';
import { Advantages } from './Advantages';
import { Experience } from './Experience';
import { Header } from './Header';
import { Opening } from './Opening';
import { SiteFooter } from './SiteFooter';
import { StudiosPage } from './StudiosPage';
import '../xp.css';

/**
 * ShopOS V3, in four parts: an opening on stone that says what ShopOS does (after immersive-g.com),
 * the studios on black, the story walked through as watercolours (after davidwhyte.com/experience),
 * then what you get, questions and the footer.
 */
export function XpHome() {
  return (
    <div className={`xp ${xpFontVariables}`}>
      <Header />
      <main className="xp-main">
        <Opening />
        <StudiosPage />
        <Experience />
        <Advantages />
      </main>
      <SiteFooter />
    </div>
  );
}
