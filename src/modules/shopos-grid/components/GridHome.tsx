import { manrope, serif } from "../fonts";
import "../grid.css";
import { Contact } from "./Contact";
import { Hero } from "./Hero";
import { Intro } from "./Intro";
import { Loader } from "./Loader";
import { Story } from "./Story";
import { Studios } from "./Studios";
import { Wall } from "./Wall";

/** The ShopOS home: loader, a black bloom hero, then on white the wall of studio logos, what we do, studios, story and contact. */
export function GridHome() {
  return (
    <div className={`sg ${manrope.variable} ${serif.variable}`}>
      <Loader />
      <main>
        <Hero />
        <div className="sg-main">
          <Wall />
          <Intro />
          <Studios />
          <Story />
          <Contact />
        </div>
      </main>
    </div>
  );
}
