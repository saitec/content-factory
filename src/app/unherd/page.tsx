import { brand } from "./_brand";
import { Chrome, Loader, Mark } from "./_components/chrome";
import { InviteForm } from "./_components/invite-form";
import { Manifesto } from "./_components/manifesto";
import { Stage } from "./_components/stage";

/** The kind of thing we make, run past in a band. No work shown: the site is the first piece. */
const MAKES = ["Brand films", "Campaigns", "Stunts", "Worlds", "Brands", "Content", "Experiences", "Things we made just because"];

/** Why the agency matters, in three lines. */
const WHY = [
  {
    n: "01",
    h: "We remember",
    p: "What your brand stands for, what worked and what didn't. It stays with us, so every new idea starts somewhere smarter.",
  },
  {
    n: "02",
    h: "We imagine",
    p: "Memory is the floor, not the ceiling. Our people take everything we know and go somewhere nobody has been yet.",
  },
  {
    n: "03",
    h: "We go big",
    p: "One idea, a hundred places it could go: films, campaigns, content, worlds and the odd stunt people talk about for years.",
  },
];

export default function UnherdPage() {
  return (
    <>
      <Loader />
      <Chrome />
      <main>
        <Stage />

        <Manifesto />

        <div className="band" aria-label="What we make">
          <div className="band-run">
            {[0, 1].map((k) => (
              <p key={k} aria-hidden={k === 1}>
                {MAKES.map((m) => (
                  <span key={m}>
                    {m}
                    <i aria-hidden>✶</i>
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>

        <section className="why" id="why" aria-labelledby="why-h">
          <div className="why-head">
            <p className="kick">04/ Why we matter</p>
            <h2 id="why-h" className="h h-l">
              Never introduce
              <br />
              yourself <em>twice</em>
            </h2>
            <p className="para">
              New campaign. New team. New brief. Same old questions. Every time a brand starts over, it pays a memory tax. We don&apos;t
              charge it.
            </p>
          </div>
          <ol className="why-list">
            {WHY.map((w) => (
              <li key={w.n}>
                <span className="why-n">{w.n}</span>
                <h3 className="h h-m">{w.h}</h3>
                <p>{w.p}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="talk" id="talk" aria-labelledby="talk-h">
          <div className="talk-head">
            <p className="kick">05/ Request invite</p>
            <h2 id="talk-h" className="h h-l">
              We have
              <br />
              excellent <em>ears</em>
            </h2>
            <p className="para">{brand.inviteLine}</p>
          </div>
          <InviteForm />
        </section>
      </main>

      <footer className="foot">
        <div className="foot-quote">
          <p className="h">
            We herd, we unherd,
            <br />
            we never <em>forget.</em>
          </p>
          <p className="foot-by">A creative agency, by invite</p>
        </div>
        <div className="foot-links">
          <p className="h h-s">
            Connect
            <br />
            with us
          </p>
          <ul>
            <li>
              <a href="#talk">Request invite ↗</a>
            </li>
            <li>
              <a href={`mailto:${brand.email}`}>Email us ↗</a>
            </li>
            <li>
              <a href={brand.instagram} rel="noreferrer" target="_blank">
                Instagram ↗
              </a>
            </li>
            <li>
              <a href={brand.linkedin} rel="noreferrer" target="_blank">
                LinkedIn ↗
              </a>
            </li>
          </ul>
        </div>
        <div className="foot-legal">
          <span>
            © 2026 • <Mark />
          </span>
          <span>Full site coming soon</span>
          <a href="/herdunherd/privacy-policy">Privacy policy</a>
        </div>
      </footer>
    </>
  );
}
