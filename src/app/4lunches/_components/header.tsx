import { Arrow } from "./art";

/** Desktop: a white bar with the name, plus a separate call-to-action pill. Small screens: one bar. */
export function Header() {
  return (
    <>
      <header className="hd">
        <div className="hd_bar">
          <a className="logo" href="#top" aria-label="4Lunches home">4Lunches</a>
        </div>
        <a className="hd_cta" href="#lunch">
          <span>Get in touch</span>
          <i><Arrow /></i>
        </a>
      </header>

      <header className="hm">
        <div className="hm_bar">
          <a className="logo" href="#top" aria-label="4Lunches home">4Lunches</a>
          <a className="hm_chip" href="#lunch">Get in touch</a>
        </div>
      </header>
    </>
  );
}
