import type { CSSProperties } from "react";
import Link from "next/link";
import { FlockDive } from "./_components/flock-dive";
import { BASE, connectHref } from "./_components/paths";
import { Chips, Lines, Rise } from "./_components/reveal";
import { services, why } from "./_content/site";

/** Three parts, nothing else: the sheep, why it matters, and what we make. */
export default function HerdunherdHome() {
  return (
    <>
      <FlockDive />

      <section className="why" aria-labelledby="hu-why">
        <p className="kicker mono">Why it matters</p>
        <Chips
          as="h2"
          id="hu-why"
          size="lg"
          label="The feed is full of sheep. Yours shouldn't be."
          words={["The", "feed", "is", "full", "of", "sheep.", { t: "Yours", tone: "pink" }, { t: "shouldn't", tone: "pink" }, { t: "be.", tone: "pink" }]}
        />
        <Lines className="serif-m why-lede">
          AI made content cheap, so now it all looks the same. We&apos;re built the other way round: a memory of your brand,
          a read on your feed, real craft and a person with taste deciding what goes out.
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
        <p className="kicker mono">What we do</p>
        <Chips as="h2" id="hu-offer" size="lg" words={["Four", "things,", "done", "properly."]} />
        <Rise as="ul" className="offer-list stagger">
          {services.map((s, k) => (
            <li key={s.n} style={{ "--k": k } as CSSProperties}>
              <Link href={`${BASE}/services#svc-${s.n}`}>
                <span className="mono">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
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
