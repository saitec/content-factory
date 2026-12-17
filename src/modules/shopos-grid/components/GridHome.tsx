import { manrope, serif } from "../fonts";
import "../grid.css";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Loader } from "./Loader";
import { Memory } from "./Memory";
import { Sheet } from "./Sheet";
import { Wall } from "./Wall";

/**
 * The ShopOS home: the loader, a black bloom hero, then one white page on the Warehouse dot wall
 * (the studios' logos, Memory as a film that plays with what we provide under it, where to
 * write), and a black footer.
 */
export function GridHome() {
  return (
    <div className={`sg ${manrope.variable} ${serif.variable}`}>
      <Loader />
      <main>
        <Hero />
        <Sheet>
          <Wall />
          <Memory />
          <Contact />
        </Sheet>
      </main>
      <Footer />
    </div>
  );
}
