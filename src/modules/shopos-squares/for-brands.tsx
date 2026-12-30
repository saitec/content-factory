"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";

// First: what this page has of its own goes over it
import css from "./squares.module.css";
import { Bar } from "./bar";
import { beginning, difference, disciplines, faces, needs, proof, start } from "./brands-sections";
import { sides, work, type Play } from "./content";
import own from "./for-brands.module.css";
import { Marked, type Tone } from "./marked";
import { Notes } from "./notes";
import { Onward } from "./onward";
import { Links } from "./part";
import { Piece, placed } from "./piece";
import { Shell } from "./shell";
import { Sides } from "./sides";
import { Break, Torn } from "./torn";
import { useSeen } from "./use-seen";

interface Page {
  moving: boolean;
  onPlay: (play: Play) => void;
}
const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** The headline that a section opens with. `two`: it takes two lines. */
const Title = ({ children, tone, two }: { children: string; tone?: Tone; two?: boolean }) => (
  <h2 className={`${css.room} ${own.title}`} data-two={two ? "" : undefined}>
    <Marked text={children} tone={tone} />
  </h2>
);
const Lead = ({ children }: { children: ReactNode }) => <p className={`${css.room} ${own.lead}`}>{children}</p>;

/** Five partners, five faces; then all of them slide into one. A strip under the pointer shows its own again. */
function Faces({ moving }: { moving: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useSeen(root, "[data-strips]", moving, "-12%");
  return (
    <div ref={root} className={`${css.sheet} ${own.faces}`}>
      <Notes notes={faces.notes} moving={moving} />
      <div className={own.strips} role="img" aria-label={faces.alt} data-strips="">
        {faces.strips.map(({ own: other, colour, off, down }, i) => (
          <span key={colour} className={own.strip} style={vars({ "--nth": i, "--off": off, "--down": down[0], "--deep": down[1], background: colour })}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={faces.one} alt="" decoding="async" />
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={other} alt="" decoding="async" data-other="" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** What a brand may need, and the picture of the one that is pointed at. On a phone each has its own. */
function Needs() {
  const [at, setAt] = useState(0);
  return (
    <section className={own.section}>
      <Title two tone="pink">
        {needs.title}
      </Title>
      <Lead>{needs.text}</Lead>
      <ul className={`${css.sheet} ${own.needs}`}>
        {needs.list.map(({ label, href, print, colour }, i) => (
          <li key={label} data-on={i === at ? "" : undefined} style={vars({ "--colour": colour })}>
            <a className={css.room} href={href} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)}>
              <span>{label}</span>
              <Onward />
            </a>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={print} alt="" loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

const Disciplines = ({ moving, onPlay }: Page) => (
  <section className={own.section}>
    <Title tone="blue">{disciplines.title}</Title>
    <Lead>{disciplines.text}</Lead>
    <div className={`${css.sheet} ${own.disciplines}`}>
      <Notes notes={disciplines.notes} moving={moving} />
      {disciplines.list.map(({ id, name, title, text, tone, piece, at, phone, right }) => (
        <article key={id}>
          {/* Where a link to it leads: the article itself has no height */}
          <span id={id} className={`${css.spot} ${own.anchor}`} style={placed(piece)} />
          <Piece piece={piece} moving={moving} onPlay={onPlay} />
          <div className={`${css.spot} ${css.room} ${own.words}`} style={placed({ at, phone })} data-right={right ? "" : undefined}>
            <h3>{name}</h3>
            <b>{title}</b>
            <p>
              <Marked text={text} tone={tone} />
            </p>
          </div>
        </article>
      ))}
    </div>
  </section>
);

const Proof = ({ moving, onPlay }: Page) => (
  <section className={`${css.black} ${css.bare} ${own.proof}`}>
    <Torn />
    <Title tone="yellow">{proof.title}</Title>
    <Lead>{proof.text}</Lead>
    <div className={`${css.sheet} ${own.results}`}>
      {proof.results.map(({ client, href, big, text, colour, at, phone, pieces }) => (
        <article key={client}>
          <h3 className={css.spoken}>{client}</h3>
          {pieces.map((piece) => (
            <Piece key={piece.src} piece={piece} href={href} read={piece.read ? work.read : undefined} moving={moving} onPlay={onPlay} />
          ))}
          <p className={`${css.spot} ${css.shown} ${css.figure}`} style={{ ...placed({ at, phone }), background: colour }}>
            <b>{big}</b>
            <span>{text}</span>
          </p>
        </article>
      ))}
    </div>
    <div className={css.bars}>
      <Bar link={work.all} />
    </div>
    <Torn up />
  </section>
);

const Difference = () => (
  <section id="difference" className={own.section}>
    <Title>{difference.title}</Title>
    <ul className={`${css.sheet} ${own.blocks}`}>
      {difference.blocks.map(({ name, text, print, colour, href, at, phone }) => {
        const inside = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={print} alt="" loading="lazy" decoding="async" />
            <h3>{name}</h3>
            <p>
              {text}
              {href && <Onward />}
            </p>
          </>
        );
        return (
          <li key={name} className={`${css.spot} ${css.shown} ${own.block}`} style={{ ...placed({ at, phone }), background: colour }} data-large={href ? "" : undefined}>
            {href ? <Link href={href}>{inside}</Link> : <div>{inside}</div>}
          </li>
        );
      })}
    </ul>
  </section>
);

function Beginning({ moving }: { moving: boolean }) {
  const { title, letter, team, next, steps, link, notes } = beginning;
  return (
    <section id="enquiry" className={own.section}>
      <Title tone="green">{title}</Title>
      <div className={`${css.sheet} ${own.beginning}`}>
        <svg className={own.way} viewBox="0 0 16 16" aria-hidden>
          <path d="M7 1.6C8.6 1.4 9.6 2 9.3 3S8.6 4.2 9 5M12 6C13.6 5.8 13.6 6.6 13.2 8" />
        </svg>
        <Notes notes={notes} moving={moving} />
        <div className={`${css.spot} ${css.shown} ${own.letter}`} style={placed(letter)} aria-hidden>
          <span>{letter.hello}</span>
          <i style={{ background: letter.colour }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={letter.stamp} alt="" loading="lazy" decoding="async" />
          </i>
        </div>
        <ul className={`${css.spot} ${own.team}`} style={placed(team)}>
          {team.list.map(({ id, title, logo, mark, colour }) => (
            <li key={id} data-of={id} style={{ background: colour }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              {logo || mark ? <img src={logo ?? mark} alt={title} loading="lazy" decoding="async" /> : title}
            </li>
          ))}
        </ul>
        <div className={`${css.spot} ${css.shown} ${own.next}`} style={placed(next)} aria-hidden>
          <span>{next.title}</span>
          <ul>
            {next.known.map((one) => (
              <li key={one}>{one}</li>
            ))}
          </ul>
        </div>
        <ol>
          {steps.map(({ title, text, at, phone }) => (
            <li key={title} className={`${css.spot} ${css.room} ${own.step}`} style={placed({ at, phone })}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <div className={css.spot} style={placed(link)}>
          <Bar link={start} />
        </div>
      </div>
    </section>
  );
}

/** The page for brands: what they get, what they can come with, who does it, what came of it, and how it begins. */
export function ForBrands() {
  const { title, text, tone, choice } = sides.find(({ id }) => id === "brands")!;
  return (
    <Shell choice={choice}>
      {(page) => (
        <>
          <header>
            <div className={own.top}>
              <Sides at="brands" />
            </div>
            <h1 className={`${css.room} ${own.title}`}>{title}</h1>
            <Lead>
              <Marked text={text} tone={tone} />
            </Lead>
            <Links links={[start]} middle />
            <Faces moving={page.moving} />
          </header>
          <Break />
          <Needs />
          <Disciplines {...page} />
          <Proof {...page} />
          <Difference />
          <Break other />
          <Beginning moving={page.moving} />
        </>
      )}
    </Shell>
  );
}
