import Image from "next/image";
import { brand, inviteHref } from "./_brand";
import { Chrome, Loader, Mark } from "./_components/chrome";
import { Stage } from "./_components/stage";

/** What the studio is making, each shown as a card marked coming soon. */
const MAKING = [
  { title: "Brand films", img: "glasses" },
  { title: "Hybrid shoots", img: "print" },
  { title: "Campaigns", img: "chain" },
  { title: "Mixed media", img: "sneakers" },
  { title: "Creative systems", img: "ear" },
  { title: "Something unherded", img: "walk" },
];

export default function UnherdPage() {
  return (
    <>
      <Loader />
      <Chrome />
      <main>
        <Stage />

        <section className="soon" id="soon" aria-labelledby="soon-h">
          <p className="kick">03/</p>
          <h2 id="soon-h" className="soon-h">
            Coming
            <br />
            soon
          </h2>
          <p className="para">The full studio opens soon. Until then, the door&apos;s open by invite.</p>
          <a className="btn" href={inviteHref}>
            Request invite <span aria-hidden>→</span>
          </a>
        </section>

        <section className="making" id="making" aria-labelledby="making-h">
          <div className="making-head">
            <p className="kick">04/</p>
            <h2 id="making-h" className="h">
              On the
              <br />
              way
            </h2>
          </div>
          <ul className="cards">
            {MAKING.map((m) => (
              <li key={m.title} className="card">
                <Image src={`/unherd/cards/${m.img}.webp`} alt="" width={640} height={800} sizes="(max-width: 700px) 60vw, 18vw" />
                <span className="card-name">{m.title}</span>
                <span className="card-soon">Coming soon</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="foot">
        <div className="foot-quote">
          <p className="h">
            We herd, we unherd,
            <br />
            we never forget.
          </p>
          <p className="foot-by">The elephant in the room</p>
        </div>
        <div className="foot-links">
          <p className="h h-s">
            Connect
            <br />
            with us
          </p>
          <ul>
            <li>
              <a href={inviteHref}>Request invite ↗</a>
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
          <span>A creative studio, by invite</span>
          <a href="/herdunherd/privacy-policy">Privacy policy</a>
        </div>
      </footer>
    </>
  );
}
