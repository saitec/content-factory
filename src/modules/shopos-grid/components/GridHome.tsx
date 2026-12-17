import { manrope, serif } from "../fonts";
import "../grid.css";
import { Contact } from "./Contact";
import { Hero } from "./Hero";
import { Intro } from "./Intro";
import { Loader } from "./Loader";
import { Story } from "./Story";
import { Wall } from "./Wall";
import { Why } from "./Why";

/** The ShopOS home: loader, a black bloom hero, then on white the wall of studio logos, why ShopOS, what we do, the story and contact. */
export function GridHome() {
  return (
    <div className={`sg ${manrope.variable} ${serif.variable}`}>
      <Loader />
      <main>
        <Hero />
        <Wall />
        <Why />
        <div className="sg-main">
          <Intro />
          <Story />
          <Contact />
        </div>
      </main>
    </div>
  );
}
