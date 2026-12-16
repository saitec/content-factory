import { content } from "../content";
import { Crosses, Mosaic } from "./Decor";

/** The way in: one cobalt panel of grainy light, and a one-line foot. */
export function Contact() {
  const t = content.contact;
  return (
    <section className="sgc" id="contact">
      <div className="sg-box sgc-box">
        <Crosses />
        <div className="sgc-panel sg-grain">
          <Mosaic
            className="sgc-m"
            seed={71}
            cols={10}
            rows={6}
            density={0.5}
            palette={["#ffffff", "#c9d3fb", "#8ea2f2"]}
          />
          <p className="sg-eyebrow">{t.label}</p>
          <h2 className="sg-h2">{t.title}</h2>
          <p className="sgc-text">{t.text}</p>
          <div className="sgc-ctas">
            {t.ctas.map((c) => (
              <a
                key={c.href}
                className={`sg-btn ${c.primary ? "sg-btn-white" : "sg-btn-ghost"}`}
                href={c.href}
              >
                {c.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <footer className="sg-box sgc-foot">
        <span>{content.footer.left}</span>
        <span>{content.footer.right}</span>
      </footer>
    </section>
  );
}
