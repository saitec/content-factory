import { manrope, serif } from "../fonts";
import "../grid.css";
import { BottomNav } from "./BottomNav";
import { Contact } from "./Contact";
import { Hero } from "./Hero";
import { Intro } from "./Intro";
import { Loader } from "./Loader";
import { Story } from "./Story";
import { Studios } from "./Studios";

/** The ShopOS home on white: loader, bloom hero, what we do, studios, story, contact, and a nav at the foot. */
export function GridHome() {
  return (
    <div className={`sg ${manrope.variable} ${serif.variable}`}>
      <Loader />
      <main>
        <Hero />
        <div className="sg-main">
          <Intro />
          <Studios />
          <Story />
          <Contact />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
