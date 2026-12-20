"use client";

import { useState, type FormEvent, type InvalidEvent } from "react";
import s from "./factory.module.css";

/** Placeholder address, the same one the /book page uses, until the real inbox is set. */
const EMAIL = "hello@contentfactory.example";

/** A few spaces are not an answer. */
const filled = {
  pattern: ".*\\S.*",
  onInvalid: (e: InvalidEvent<HTMLInputElement>) => e.currentTarget.setCustomValidity(e.currentTarget.value && !e.currentTarget.value.trim() ? "Please fill in this field." : ""),
  onInput: (e: FormEvent<HTMLInputElement>) => e.currentTarget.setCustomValidity(""),
};

/** There is no booking backend yet, so the form opens an email with everything filled in. */
export function TalkForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const body = `Name: ${get("name")}\nEmail: ${get("email")}\nBrand: ${get("brand")}\n\n${get("note")}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Content Factory: ${get("brand")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className={s.form}>
      <label>
        Your name
        <input name="name" required {...filled} autoComplete="name" />
      </label>
      <label>
        Work email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Brand or website
        <input name="brand" required {...filled} autoComplete="organization" />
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
        <span className={s.buttonText}>Write the email</span>
      </button>
      <p role="status">{sent && (
          <>
            Your email app should be open with this filled in. Press send there and we will reply. If nothing opened, write to <b>{EMAIL}</b>.
          </>
        )}</p>
    </form>
  );
}
