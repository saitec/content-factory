"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { brand } from "../_brand";

const KINDS = ["A film", "A campaign", "A brand", "Something unheard of"] as const;

type Field = "name" | "email" | "company" | "goal" | "consent";

/** What's wrong with a field, or nothing. */
function check(field: Field, f: FormData): string {
  const v = String(f.get(field) ?? "").trim();
  if (field === "email") return /^\S+@\S+\.\S+$/.test(v) ? "" : "Add an email we can reply to.";
  if (field === "consent") return f.get("consent") ? "" : "Tick this so we can reply.";
  if (!v) return { name: "Add your name.", company: "Add your company.", goal: "Tell us a little about it." }[field];
  return "";
}

const FIELDS: Field[] = ["name", "email", "company", "goal", "consent"];

/**
 * The invite request. There is no backend yet: sending opens an email to the agency with everything filled
 * in, and nothing is stored. Fields are checked when you leave them or send, never while you type.
 */
export function InviteForm() {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("A campaign");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState(false);

  const recheck = (form: HTMLFormElement, field: Field, onlyIfShown: boolean) => {
    if (onlyIfShown && !errors[field]) return;
    setErrors((e) => ({ ...e, [field]: check(field, new FormData(form)) }));
  };

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const next = Object.fromEntries(FIELDS.map((k) => [k, check(k, f)])) as Record<Field, string>;
    setErrors(next);
    const first = FIELDS.find((k) => next[k]);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const body = [
      `Name: ${f.get("name")}`,
      `Email: ${f.get("email")}`,
      `Company: ${f.get("company")}`,
      `Website: ${f.get("website") || "-"}`,
      `Looking for: ${kind}`,
      "",
      String(f.get("goal")),
    ].join("\n");
    window.location.href = `mailto:${brand.email}?subject=${encodeURIComponent(`Invite request: ${f.get("company")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  const onGoalKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") e.currentTarget.form?.requestSubmit();
  };

  if (sent) {
    return (
      <div className="if is-sent" role="status">
        <p className="if-done">Your request is ready to send.</p>
        <p className="para">Hit send in your mail app and it reaches us. We read every one.</p>
        <button type="button" className="btn" onClick={() => setSent(false)}>
          <span aria-hidden>←</span> Edit request
        </button>
      </div>
    );
  }

  const err = (k: Field) =>
    errors[k] ? (
      <span className="if-err" id={`if-${k}-err`}>
        {errors[k]}
      </span>
    ) : null;
  const a11y = (k: Field) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `if-${k}-err` : undefined });

  return (
    <form
      className="if"
      noValidate
      onSubmit={onSubmit}
      onBlur={(e) => {
        const name = (e.target as unknown as HTMLInputElement).name as Field;
        if (FIELDS.includes(name) && name !== "consent") recheck(e.currentTarget, name, false);
      }}
      onChange={(e) => {
        const name = (e.target as unknown as HTMLInputElement).name as Field;
        if (FIELDS.includes(name)) recheck(e.currentTarget, name, name !== "consent");
      }}
    >
      <div className="if-pair">
        <label className="if-field">
          <span className="if-label">Your name</span>
          <input name="name" autoComplete="name" placeholder="Alex Rivera" {...a11y("name")} />
          {err("name")}
        </label>
        <label className="if-field">
          <span className="if-label">Email</span>
          <input name="email" type="email" autoComplete="email" placeholder="alex@brand.com" {...a11y("email")} />
          {err("email")}
        </label>
      </div>
      <div className="if-pair">
        <label className="if-field">
          <span className="if-label">Company</span>
          <input name="company" autoComplete="organization" placeholder="Brand Co." {...a11y("company")} />
          {err("company")}
        </label>
        <label className="if-field">
          <span className="if-label">
            Website <em>optional</em>
          </span>
          <input name="website" type="url" autoComplete="url" spellCheck={false} placeholder="https://" />
        </label>
      </div>

      <fieldset className="if-kinds">
        <legend className="if-label">What should we make?</legend>
        <div>
          {KINDS.map((k) => (
            <label key={k} className={`if-chip ${kind === k ? "is-on" : ""}`}>
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
              {k}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="if-field">
        <span className="if-label">What do you want to achieve?</span>
        <textarea name="goal" rows={4} placeholder="The difference you want to make, and the wild idea you haven't told anyone yet." onKeyDown={onGoalKey} {...a11y("goal")} />
        {err("goal")}
      </label>

      <label className="if-check">
        <input type="checkbox" name="consent" {...a11y("consent")} />
        <span>
          Email me back about this request. Nothing else, and see our <a href="/herdunherd/privacy-policy">privacy policy</a>.
        </span>
      </label>
      {err("consent")}

      <button type="submit" className="btn if-send">
        Send request <span aria-hidden>→</span>
      </button>
    </form>
  );
}
