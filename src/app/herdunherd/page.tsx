import type { CSSProperties } from "react";
import Link from "next/link";
import { FlockFilm } from "./_components/flock-film";
import { BASE, connectHref } from "./_components/paths";
import { Chips, Lines, Rise } from "./_components/reveal";
import { services, why } from "./_content/site";

/** Find the one in the flock, then why it's the one, then what we make. The footer waits under it. */
export default function HerdunherdHome() {
  return (
    <>
      <FlockFilm />

      <section className="why" aria-labelledby="hu-why">
        <p className="kicker mono">Why it&apos;s the one</p>
        <Chips
          as="h2"
          id="hu-why"
          size="lg"
          label="Built the other way round."
          words={["Built", "the", "other", { t: "way", tone: "pink" }, { t: "round.", tone: "pink" }]}
        />
        <Lines className="serif-m why-lede">
          AI made content cheap, so now it all looks the same. We start from a memory of your brand and a read on your feed,
          make it with real craft, and a person with taste decides what goes out.
        </Lines>
        <Rise as="ol" className="why-list stagger">
          {why.map((s, k) => (
            <li key={s.name} style={{ "--k": k } as CSSProperties}>
              <span className="mono">{String(k + 1).padStart(2, "0")}</span>
              <h3>{s.name}</h3>
              <p>{s.line}</p>
            </li>
          ))}
        </Rise>
      </section>

      <section className="offer" aria-labelledby="hu-offer">
        <p className="kicker mono">What we make</p>
        <Chips as="h2" id="hu-offer" size="lg" words={["Four", "things,", "done", "properly."]} />
        <Rise as="ul" className="offer-list stagger">
          {services.map((s, k) => (
            <li key={s.n} style={{ "--k": k } as CSSProperties}>
              <Link href={`${BASE}/services#svc-${s.n}`}>
                <span className="mono">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.short}</p>
              </Link>
            </li>
          ))}
        </Rise>
        <Link href={connectHref} className="talk-link">
          Talk to us →
        </Link>
      </section>
    </>
  );
}
