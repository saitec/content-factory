"use client";

import { Mynerve } from "next/font/google";
import { useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type InputHTMLAttributes } from "react";

// First: what this page has of its own goes over it
import css from "./squares.module.css";
import { letter } from "./contact-content";
import own from "./contact.module.css";
import { contact, type Topic } from "./content";
import { Marked } from "./marked";
import { NotePicture } from "./notes";
import { Onward } from "./onward";
import { Shell } from "./shell";

/** What is written in the letter: the closest there is to the hand on the wall's masking tape. */
const hand = Mynerve({ weight: "400", subsets: ["latin"], variable: "--font-squares-hand", fallback: ["Bradley Hand", "cursive"] });

type Blank = "name" | "company" | "note" | "email";
/** Those the letter cannot do without, in its order. */
const needed = ["name", "company", "email"] as const;
type Wrongs = Partial<Record<Blank, string>>;

const read = (form: HTMLFormElement) => {
  const data = new FormData(form);
  const said = (name: Blank) => String(data.get(name) ?? "").trim();
  return { name: said("name"), company: said("company"), note: said("note"), email: said("email") };
};
type Said = ReturnType<typeof read>;
const wrongIn = (said: Said) => {
  const found: Wrongs = {};
  for (const name of needed) if (!said[name]) found[name] = letter[name].missing;
  if (said.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(said.email)) found.email = letter.email.wrong;
  return found;
};
/** The letter as it stands on the page, for the mail. */
const written = ({ name, company, note, email }: Said, topic: Topic) =>
  [
    letter.dear,
    `${letter.name.before} ${name}, ${letter.company.before} ${company}. ${letter.kinds.before} ${letter.kinds[topic]}.`,
    note && `${letter.note.before} ${note}`,
    `${letter.email.before} ${email}`,
  ]
    .filter(Boolean)
    .join("\n\n")
    // What a mail address wants
    .replace(/\r?\n/g, "\r\n");

const still = () => () => {};
/** Who the link here says it is from (?about=agency, or ?for=agencies). */
const asked = () => {
  const said = new URLSearchParams(window.location.search);
  return said.get("about") ?? { brands: "brand", agencies: "agency" }[said.get("for") ?? ""] ?? null;
};

/**
 * Get in touch, a page of its own: a letter that is all there but for the blanks, under a stamp for who it is from.
 * Nothing is sent from here: it opens the visitor's own mail with the letter in it, and the stamp is cancelled.
 */
export function Contact() {
  const form = useRef<HTMLFormElement>(null);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Wrongs>({});
  const about = useSyncExternalStore(still, asked, () => null);
  const [picked, setPicked] = useState<{ about: string | null; topic: Topic }>();
  const wanted = contact.stamps.find(({ id }) => id === about)?.id ?? "brand";
  // Next keeps this page's state when the visitor goes elsewhere: another link here has its say again.
  const topic = picked?.about === about ? picked.topic : wanted;
  const stamp = contact.stamps.find(({ id }) => id === topic)!;

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const said = read(e.currentTarget);
    const found = wrongIn(said);
    setErrors(found);
    const first = needed.find((name) => found[name]);
    if (first) return e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)!.focus();
    window.location.href = `mailto:${contact.mail}?subject=${encodeURIComponent(`${stamp.label}: ${said.company}`)}&body=${encodeURIComponent(written(said, topic))}`;
    setCopied(false);
    setSent(true);
  };
  /** A complaint goes as soon as there is no more reason for it, and none comes while someone is still writing. */
  const change = (e: FormEvent<HTMLFormElement>) => {
    setSent(false);
    setCopied(false);
    const now = wrongIn(read(e.currentTarget));
    setErrors((then) => Object.fromEntries(Object.entries(then).filter(([name]) => now[name as Blank])));
  };
  const copy = async () => {
    await navigator.clipboard.writeText(written(read(form.current!), topic));
    setCopied(true);
  };

  const blank = (name: (typeof needed)[number], input: InputHTMLAttributes<HTMLInputElement>, more?: string) => (
    <div className={own.said} data-wrong={errors[name] ? "" : undefined}>
      <label className={own.line}>
        <span>
          {letter[name].before}
          {more && <span className={own.unseen}> {more}</span>}
        </span>
        <input name={name} required placeholder={letter[name].hint} aria-invalid={!!errors[name]} aria-describedby={errors[name] && `${name}-wrong`} {...input} />
      </label>
      {errors[name] && (
        <p id={`${name}-wrong`} className={own.wrong}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <Shell choice={[]}>
      {() => (
        <div className={`${css.sheet} ${own.desk} ${hand.variable}`}>
          <div className={own.greeting}>
            <h1 className={css.room}>{contact.title}</h1>
            <div className={css.room}>
              <p>
                <Marked text={letter.text} tone="pink" />
              </p>
              <a href={`mailto:${contact.mail}`}>{contact.mail}</a>
            </div>
            <span className={own.hello} aria-hidden>
              <NotePicture name="hi" />
            </span>
          </div>
          <form ref={form} className={own.letter} noValidate onSubmit={send} onChange={change}>
            {[2, 1].map((nth) => (
              // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
              <img key={nth} className={own.tape} src={`/images/shopos-squares/wall/strip-${nth}.webp`} alt="" />
            ))}
            <span className={own.stamp} aria-hidden>
              <span key={topic} style={{ background: stamp.ground }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                <img src={stamp.print} alt="" />
              </span>
              {sent && (
                <svg className={own.postmark} viewBox="0 0 150 80" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <circle cx="40" cy="40" r="34" />
                  <circle cx="40" cy="40" r="25" />
                  <path d="M24 40h32M78 22q9-7 18 0t18 0 18 0 14 0M78 34q9-7 18 0t18 0 18 0 14 0M78 46q9-7 18 0t18 0 18 0 14 0M78 58q9-7 18 0t18 0 18 0 14 0" />
                </svg>
              )}
            </span>
            <h2>{letter.dear}</h2>
            <div className={own.body}>
              {blank("name", { autoComplete: "name" })}
              {blank("company", { autoComplete: "organization" }, letter.company.more)}
              <div className={`${own.said} ${own.kinds}`} role="radiogroup" aria-labelledby="contact-we">
                <span id="contact-we">{letter.kinds.before}</span>
                {contact.stamps.map(({ id }) => (
                  <label key={id}>
                    <input type="radio" name="about" value={id} checked={topic === id} onChange={() => setPicked({ about, topic: id })} />
                    {letter.kinds[id]}
                    <svg viewBox="0 0 100 40" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                      <path pathLength="1" d="M71 5C48 0 9 3 4 18c-4 15 26 20 50 19 25-1 44-8 42-20C94 5 62 1 34 5" />
                    </svg>
                  </label>
                ))}
              </div>
              <label className={`${own.said} ${own.note}`}>
                <span>{letter.note.before}</span>
                <textarea name="note" rows={3} placeholder={letter.note.hint} />
              </label>
              {blank("email", { type: "email", autoComplete: "email" })}
            </div>
            <div className={own.posting}>
              <button type="submit" className={`${css.bar} ${own.send}`} style={{ "--wide": 3.5, "--narrow": 8 } as CSSProperties}>
                {letter.send}
                <Onward />
              </button>
              <div>
                <p role="status">{copied ? letter.copied : sent ? letter.sent : letter.how}</p>
                {sent && !copied && (
                  <button type="button" onClick={copy}>
                    {letter.copy}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}
    </Shell>
  );
}
