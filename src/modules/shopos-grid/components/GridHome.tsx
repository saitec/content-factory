import { manrope, serif } from "../fonts";
import "../grid.css";
import { Foot } from "./Foot";
import { Hero } from "./Hero";
import { Loader } from "./Loader";
import { Memory } from "./Memory";
import { Sheet } from "./Sheet";
import { Wall } from "./Wall";
import { Why } from "./Why";

/**
 * The ShopOS home: the loader, a black bloom hero, then one white page on the Warehouse dot wall:
 * the studios' logos, why ShopOS, the brand world model as a card that plays, and the foot.
 */
export function GridHome() {
  return (
    <div className={`sg ${manrope.variable} ${serif.variable}`}>
      <Loader />
      <main>
        <Hero />
        <Sheet>
          <Wall />
          <Why />
          <Memory />
          <Foot />
        </Sheet>
      </main>
    </div>
  );
}
