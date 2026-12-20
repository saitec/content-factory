import { fonts } from "../fonts";
import "../grid.css";
import { Contact } from "./Contact";
import { Cases } from "./Cases";
import { Hero } from "./Hero";
import { Manifesto } from "./Manifesto";
import { Memory } from "./Memory";
import { SayHi } from "./SayHi";

/**
 * The ShopOS home: the hero, which opens itself and turns over to its second statement one scroll
 * in; the black with the case studies; the manifesto on white; Memory, which closes into black; and
 * where to say hi and who we are, over a last screen of film.
 */
export function GridHome() {
  return (
    <div className={`sg ${fonts}`}>
      <main>
        <Hero />
        <Cases />
        <Manifesto />
        <Memory />
      </main>
      <Contact />
      <SayHi />
    </div>
  );
}
