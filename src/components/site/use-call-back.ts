"use client";

import { useState } from "react";

export const HELLO = "Hi! I’d like to talk about Content Factory.";
export type CallState = "ask" | "sending" | "sent" | "chat";

/**
 * Sends "reach" and "brand" from a form to /api/lead, with the version of the homepage it came from.
 * Where that isn't set up it ends in "chat": the same details, ready to go by WhatsApp or email.
 */
export function useCallBack({ version, wait = 0, onState }: { version?: "a" | "b"; /** Never faster than this, so a telephone can be heard to ring. */ wait?: number; onState?: (s: CallState) => void } = {}) {
  const [state, put] = useState<CallState>("ask");
  const [text, setText] = useState(HELLO);
  const setState = (s: CallState) => {
    put(s);
    onState?.(s);
  };
  async function send(form: HTMLFormElement) {
    if (state === "sending" || !form.reportValidity()) return;
    const box = form.elements.namedItem("reach") as HTMLInputElement;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const reach = f.reach.trim(), brand = f.brand.trim();
    const ok = /^\S+@\S+\.\S+$/.test(reach) || (/^[+\d\s().-]+$/.test(reach) && reach.replace(/\D/g, "").length >= 8);
    if (!ok) {
      box.setCustomValidity("That doesn’t look like a phone number or an email.");
      box.reportValidity();
      return;
    }
    setText(`${HELLO}\nReach me at: ${reach}${brand ? `\nBrand: ${brand}` : ""}`);
    setState("sending");
    const least = new Promise((r) => setTimeout(r, wait));
    const got = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reach, brand, site: f.site, version }) }).then((r) => r.ok, () => false);
    await least;
    setState(got ? "sent" : "chat");
  }
  return { state, setState, text, send };
}
