import { manrope, serif } from "../fonts";
import "../grid.css";
import { Contact } from "./Contact";
import { Header } from "./Header";
import { Intro } from "./Intro";
import { Loader } from "./Loader";
import { Story } from "./Story";
import { Studios } from "./Studios";

/** The ShopOS home on a ruled dot grid: loader, intro, studios, story, contact. */
export function GridHome() {
  return (
    <div className={`sg ${manrope.variable} ${serif.variable}`}>
      <Loader />
      <Header />
      <main className="sg-main">
        <Intro />
        <Studios />
        <Story />
        <Contact />
      </main>
    </div>
  );
}
