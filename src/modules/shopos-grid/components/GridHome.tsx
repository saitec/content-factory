import { display, sans } from "../fonts";
import "../grid.css";
import { Contact } from "./Contact";
import { Cases } from "./Cases";
import { Hero } from "./Hero";
import { Manifesto } from "./Manifesto";
import { Memory } from "./Memory";
import { Outcomes } from "./Outcomes";

/**
 * The ShopOS home: the hero of big overlapping logos (it opens itself); the black that rises over
 * it with the outcomes line; case studies and every brand we've worked with; the manifesto, which
 * turns the page white; Memory; and the building where it ends, with where to say hi.
 */
export function GridHome() {
  return (
    <div className={`sg ${sans.variable} ${display.variable}`}>
      <main>
        <Hero />
        <Outcomes />
        <Cases />
        <Manifesto />
        <Memory />
      </main>
      <Contact />
    </div>
  );
}
