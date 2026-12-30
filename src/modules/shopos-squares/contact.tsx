"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";

import { useReducedMotion } from "@/lib/motion";

import { contact, home, opening, type Topic } from "./content";
import { Marked } from "./marked";
import { Menu } from "./menu";
import { NotePicture } from "./notes";
import css from "./squares.module.css";
import { useSeen } from "./use-seen";

const { fields } = contact;

const still = () => () => {};
/** The stamp the link here asked for (?about=agency). */
const asked = () => new URLSearchParams(window.location.search).get("about");

/**
 * Get in touch, a page of its own: a postcard with the message on the left, and who it is from on the right, under a stamp
 * that says what it is about. Nothing is sent from here: it opens the visitor's own mail with everything filled in, and
 * the stamp is cancelled.
 */
export function Contact() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const about = useSyncExternalStore(still, asked, () => null);
  const [picked, setPicked] = useState<{ about: string | null; topic: Topic }>();
  const wanted = contact.stamps.find(({ id }) => id === about)?.id ?? "brand";
  // Next keeps this page's state when the visitor goes elsewhere: another link here has its say again.
  const topic = picked?.about === about ? picked.topic : wanted;
  const moving = !useReducedMotion();
  useSeen(root, "mark", moving);
  useLayoutEffect(() => () => setMenuOpen(false), []);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const said = (name: string) => String(form.get(name) ?? "").trim();
    const stamp = contact.stamps.find(({ id }) => id === topic)!.label;
    const lines = [said("note"), "", `${fields.name.label}: ${said("name")}`, `${fields.email.label}: ${said("email")}`, `${fields.company.label}: ${said("company")}`, stamp];
    window.location.href = `mailto:${contact.mail}?subject=${encodeURIComponent(`${stamp}: ${said("company")}`)}&body=${encodeURIComponent(lines.join("\r\n").trim())}`;
    setSent(true);
  };

  return (
    <div ref={root} className={css.root} data-moving={moving ? "yes" : "no"} data-opened="yes" data-menu={menuOpen ? "open" : "shut"}>
      <Menu away open={menuOpen} onOpenChange={setMenuOpen} />
      <main className={css.desk} inert={menuOpen}>
        <Link className={css.homeward} href={home}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a drawing */}
          <img src={opening.logo.src} width={opening.logo.width} height={opening.logo.height} alt={opening.logo.alt} />
        </Link>
        <div className={css.greeting}>
          <h1 className={css.room}>{contact.title}</h1>
          <div className={css.room}>
            <p>
              <Marked text={contact.text} tone="pink" />
            </p>
            <a href={`mailto:${contact.mail}`}>{contact.mail}</a>
          </div>
          <span className={css.hello} aria-hidden>
            <NotePicture name="hi" />
          </span>
        </div>
        <form className={css.postcard} onSubmit={send} onChange={() => setSent(false)}>
          <label className={css.letterTo}>
            <span>{fields.note.label}</span>
            <textarea name="note" placeholder={fields.note.hint} />
          </label>
          <div className={css.sender}>
            <fieldset className={css.stamps}>
              <legend>{contact.about}</legend>
              {contact.stamps.map(({ id, label, print, ground }) => (
                <label key={id} className={css.stamp}>
                  <input type="radio" name="about" value={id} checked={topic === id} onChange={() => setPicked({ about, topic: id })} />
                  <span style={{ background: ground }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                    <img src={print} alt="" />
                  </span>
                  {sent && topic === id && (
                    <svg className={css.postmark} viewBox="0 0 150 80" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                      <circle cx="40" cy="40" r="34" />
                      <circle cx="40" cy="40" r="25" />
                      <path d="M24 40h32M78 22q9-7 18 0t18 0 18 0 14 0M78 34q9-7 18 0t18 0 18 0 14 0M78 46q9-7 18 0t18 0 18 0 14 0M78 58q9-7 18 0t18 0 18 0 14 0" />
                    </svg>
                  )}
                  <b>{label}</b>
                </label>
              ))}
            </fieldset>
            <label className={css.field}>
              <span>{fields.name.label}</span>
              <input name="name" required autoComplete="name" placeholder={fields.name.hint} />
            </label>
            <label className={css.field}>
              <span>{fields.email.label}</span>
              <input name="email" type="email" required autoComplete="email" placeholder={fields.email.hint} />
            </label>
            <label className={css.field}>
              <span>{fields.company.label}</span>
              <input name="company" required autoComplete="organization" placeholder={fields.company.hint} />
            </label>
            <div className={css.posting}>
              <p role="status">{sent && contact.sent}</p>
              <button type="submit" className={css.pill}>
                {contact.send}
              </button>
            </div>
          </div>
        </form>
      </main>
      <div className={css.vignette} aria-hidden />
    </div>
  );
}
