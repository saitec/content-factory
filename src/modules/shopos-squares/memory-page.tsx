"use client";

import { useRef, type CSSProperties } from "react";

// First: what this page has of its own goes over it
import css from "./squares.module.css";
import { Bar } from "./bar";
import { Marked } from "./marked";
import own from "./memory-page.module.css";
import { Bounds, Brief, Files, Print, Say, spot, Tick } from "./memory-scenes";
import { ending, files, keeps, meet, start, talk } from "./memory-sections";
import { Notes } from "./notes";
import { Shell } from "./shell";
import { Break, Tapes, Torn } from "./torn";
import { useSeen } from "./use-seen";

/** What it says on the left, and on the right a nought that is filled up, print by print. */
const Start = () => (
  <header className={`${css.sheet} ${own.start}`}>
    <Say as="h1" says={start} at={[0, 3, 8]} phone={[0, 2]} lines={2} narrow={2} more />
    <div className={own.startLink}>
      <Bar link={start.link} />
    </div>
    <div className={own.nought} aria-hidden>
      <div className={own.hole}>
        {start.inside.map((print, i) => (
          <Print key={print.src} {...print} className={own.inside} style={{ "--n": i } as CSSProperties} />
        ))}
      </div>
    </div>
  </header>
);

const Meet = () => (
  <section className={`${css.sheet} ${own.meet}`}>
    <Say says={meet} at={[2, 0, 12]} phone={[0, 0]} middle />
    <ul className={own.face}>
      {meet.face.map(({ src, ground, at, phone, says }, i) => (
        <li key={src} data-nth={i}>
          <Print src={src} ground={ground} className={own.feature} style={spot(at, phone)} />
          {says && (
            <span className={own.label} data-nth={i} style={{ "--colour": ground } as CSSProperties}>
              {says}
            </span>
          )}
        </li>
      ))}
    </ul>
  </section>
);

/** Five papers, each made differently, taped up one after another. */
function Keeps({ moving }: { moving: boolean }) {
  const root = useRef<HTMLUListElement>(null);
  useSeen(root, ":scope > li", moving, "-12%");
  const { who, people, tried, happened, meeting } = keeps;
  return (
    <section className={`${css.sheet} ${own.keeps}`}>
      <Say says={keeps} at={[0, 0, 8]} phone={[0, 0]} lines={2} narrow={2} />
      <ul ref={root} className={own.papers}>
        <li className={own.who}>
          <Tapes />
          <h3>{who.title}</h3>
          <b aria-hidden>Aa</b>
          <div aria-hidden>
            {who.colours.map((colour) => (
              <i key={colour} style={{ background: colour }} />
            ))}
          </div>
          <p>{who.voice.join(". ")}.</p>
        </li>
        <li className={own.people}>
          <Tapes />
          <Print src={people.print} ground={people.ground} />
          <div>
            <h3>{people.title}</h3>
            <p>{people.said}</p>
          </div>
        </li>
        <li className={own.tried}>
          <Tapes />
          <h3>{tried.title}</h3>
          <ul>
            {tried.lines.map((line) => (
              <li key={line.text} data-kept={"kept" in line ? "" : undefined}>
                <b>{line.text}</b>
                <small>{line.why}</small>
                {"kept" in line && <Tick />}
              </li>
            ))}
          </ul>
        </li>
        <li className={own.happened}>
          <Tapes />
          <h3>{happened.title}</h3>
          <div>
            {happened.bars.map(({ text, far, colour }) => (
              <p key={text}>
                <i style={{ "--far": far, background: colour } as CSSProperties} />
                {text}
              </p>
            ))}
          </div>
        </li>
        <li className={own.meeting}>
          <Tapes />
          <h3>{meeting.title}</h3>
          <small>{meeting.day}</small>
          {meeting.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </li>
      </ul>
      <Notes notes={[{ name: "blue", at: [0.2, 10.2, 3.6, 0.9] }, { name: "ninth", at: [1.6, 12, 3, 3], stuck: true }]} moving={moving} />
    </section>
  );
}

const End = () => (
  <section className={`${css.sheet} ${own.end}`}>
    <h2 className={`${css.room} ${own.last}`}>
      <Marked text={ending.title} tone={ending.tone} />
    </h2>
    <p className={`${css.room} ${own.lastText}`}>
      <Marked text={ending.text} tone="green" />
    </p>
    <div className={own.endLink}>
      <Bar link={talk} />
    </div>
    <Print src={ending.head} ground={ending.ground} alt="A figure with a light bulb for a head" className={own.head} />
  </section>
);

/** Brand Memory, section by section as the content master has it. */
export const MemoryPage = () => (
  <Shell>
    {({ moving }) => (
      <>
        <Start />
        <Meet />
        <Break />
        <Keeps moving={moving} />
        <div className={`${css.black} ${own.dark}`}>
          <Torn />
          <Files says={files} moving={moving} />
          <Torn up />
        </div>
        <Bounds moving={moving} />
        <Break other />
        <Brief moving={moving} />
        <End />
      </>
    )}
  </Shell>
);
