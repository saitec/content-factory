import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { FlockStory } from "./_components/flock-story";
import { HerdGame } from "./_components/herd-game";
import { BASE } from "./_components/paths";
import { Chips, Lines, Rise } from "./_components/reveal";
import { getProject, thumbOf } from "./_content/projects";
import { latest, stack, testimonials } from "./_content/site";

export default function HerdunherdHome() {
  return (
    <>
      <FlockStory />

      <section className="intro" aria-labelledby="hu-intro">
        <Chips
          as="h2"
          id="hu-intro"
          size="lg"
          className="intro-title"
          label="Everyone's posting the same thing. We make the other thing."
          words={"Everyone's posting the same thing. We make the other thing.".split(" ")}
        />
        <div className="intro-grid">
          <Lines className="serif-m">
            Founded in 2023, herdunherd is a creative studio for brands that live on social. We keep a running read of
            what your category posts, then make the one thing nobody in your feed is making. Every week, in every
            format, plus the occasional film.
          </Lines>
          <Rise>
            <Link href={`${BASE}/work`} className="reel" aria-label="Watch the reel">
              <Image src={thumbOf(getProject("hush-audio-silent-commute")!)} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
              <span className="play" aria-hidden="true">
                <span>▶ Watch the reel</span>
                <span>01:12</span>
              </span>
            </Link>
          </Rise>
        </div>
      </section>

      <section className="craft" aria-labelledby="hu-craft">
        <div className="craft-head">
          <Chips as="h2" id="hu-craft" size="lg" words={["Real", "craft,", "mixed", "with", { t: "AI.", tone: "pink" }]} />
          <Lines className="serif-m">
            Hybrid shoots: a real set, real people and a real crew, then AI and mixed media where they earn a place. That
            is how brand films and production come out looking like nobody else&apos;s.
          </Lines>
        </div>
        <Rise className="split" aria-hidden="true">
          <Image src={thumbOf(getProject("sora-cycling-commute-diaries")!)} alt="" fill sizes="100vw" />
          <span className="ai">
            <Image src={thumbOf(getProject("sora-cycling-commute-diaries")!)} alt="" fill sizes="100vw" />
          </span>
          <span className="seam" />
          <span className="lab l mono">Shot on set</span>
          <span className="lab r mono">Finished with AI</span>
        </Rise>
        <Rise as="ol" className="stack stagger">
          {stack.map((s, k) => (
            <li key={s.name} style={{ "--k": k } as CSSProperties}>
              <span className="mono">{String(k + 1).padStart(2, "0")}</span>
              <h3>{s.name}</h3>
              <p>{s.line}</p>
            </li>
          ))}
        </Rise>
      </section>

      <section className="herd" aria-labelledby="hu-herd">
        <div className="herd-head">
          <Chips as="h2" id="hu-herd" size="lg" words={["Herd", "the", "sheep."]} />
          <p className="mono">You&apos;re the dog. Push them through the gate.</p>
        </div>
        <HerdGame />
        <Chips
          as="p"
          size="lg"
          align="center"
          className="payoff"
          label="Part of the herd? You never stand out."
          words={["Part", "of", "the", "herd?", { t: "You", tone: "pink" }, { t: "never", tone: "pink" }, { t: "stand", tone: "pink" }, { t: "out.", tone: "pink" }]}
        />
      </section>

      <section className="desk" aria-label="Fresh off the desk, and what brands say">
        <div className="latest">
          <h2>Fresh off the desk</h2>
          <Rise as="ul" className="stagger">
            {latest.map((l, k) => (
              <li key={l.href} style={{ "--k": k } as CSSProperties}>
                <Link href={l.href}>
                  <span>
                    <span className={`tag ${l.tone}`}>{l.tag}</span>
                  </span>
                  <span className="t">{l.text}</span>
                </Link>
              </li>
            ))}
          </Rise>
        </div>
        <div className="kind-words">
          <h2>What brands say.</h2>
          <ul>
            {testimonials.map((t) => (
              <li key={t.name}>
                <blockquote>
                  <p>&ldquo;{t.quote}&rdquo;</p>
                </blockquote>
                <p className="who">
                  <b>{t.name}</b>
                  <span>
                    {t.role}, {t.client}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
