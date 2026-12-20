"use client";

import { useState, type FormEvent } from "react";
import s from "./factory.module.css";

/** Placeholder address, the same one the /book page uses, until the real inbox is set. */
const EMAIL = "hello@contentfactory.example";

/** There is no booking backend yet, so the form opens an email with everything filled in. */
export function TalkForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `Name: ${f.get("name")}\nEmail: ${f.get("email")}\nBrand: ${f.get("brand")}\n\n${f.get("note") || ""}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Content Factory: ${f.get("brand")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className={s.form}>
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Work email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Brand or website
        <input name="brand" required autoComplete="organization" />
      </label>
      <label>
        What do you post today? (optional)
        <textarea name="note" rows={3} />
      </label>
      <button type="submit" className={s.button}>
        <span className={s.fan} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.buttonText}>Talk to us</span>
      </button>
      <p role="status">{sent ? "Your email app should be open with this filled in. Press send there and we will reply." : ""}</p>
    </form>
  );
}
