"use client";

import { useState, type FormEvent } from "react";

import { contact, type Topic } from "./content";
import { Marked } from "./marked";
import css from "./squares.module.css";

const { fields } = contact;

/**
 * Get in touch, on a postcard: the message on the left, who it is from on the right, under a stamp that says what it is
 * about. Nothing is sent from here: it opens the visitor's own mail with everything filled in, and the stamp is cancelled.
 */
export function Contact({ topic, onTopic }: { topic: Topic; onTopic: (topic: Topic) => void }) {
  const [sent, setSent] = useState(false);

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const said = (name: string) => String(form.get(name) ?? "").trim();
    const about = contact.stamps.find(({ id }) => id === topic)!.label;
    const lines = [said("note"), "", `${fields.name.label}: ${said("name")}`, `${fields.email.label}: ${said("email")}`, `${fields.company.label}: ${said("company")}`, about];
    window.location.href = `mailto:${contact.mail}?subject=${encodeURIComponent(`${about}: ${said("company")}`)}&body=${encodeURIComponent(lines.join("\r\n").trim())}`;
    setSent(true);
  };

  return (
    <section id="contact" tabIndex={-1} className={css.experiments} aria-label={contact.title}>
      <h2 className={`${css.workIntro} ${css.room}`}>{contact.title}</h2>
      <p className={`${css.workText} ${css.room}`}>
        <Marked text={contact.text} tone="pink" />
      </p>
      <div className={css.sheet}>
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
                  <input type="radio" name="about" value={id} checked={topic === id} onChange={() => onTopic(id)} />
                  <span style={{ background: ground }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                    <img src={print} alt="" loading="lazy" decoding="async" />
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
      </div>
    </section>
  );
}
