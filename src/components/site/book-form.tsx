"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import { WhatsAppMark, whatsapp } from "./whatsapp";

const field =
  "h-13 w-full rounded-xl border border-cf-line-3 bg-cf-night-2 px-4 text-lg text-cf-cream placeholder:text-cf-cream-3 outline-none transition-colors focus:border-cf-lime";
const chat = "flex h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-[#25d366] px-6 text-lg font-bold text-[#06210f] transition-colors hover:bg-white";
const HELLO = "Hi! I’d like to talk about Content Factory.";

export type CallState = "ask" | "sending" | "sent" | "chat";
type Props = {
  /** On the homepage a telephone follows along: it hears what is typed and how the call goes. */
  onReach?: (v: string) => void;
  onState?: (s: CallState) => void;
};

/** One thing to fill in, one more if they like. It goes to /api/lead; where that isn't set up, the same details go by WhatsApp. */
export function BookForm({ onReach, onState }: Props = {}) {
  const [state, put] = useState<CallState>("ask");
  const setState = (s: CallState) => {
    put(s);
    onState?.(s);
    if (s === "ask") onReach?.("");
  };
  const [text, setText] = useState(HELLO);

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
    const ring = onState && new Promise((r) => setTimeout(r, 1900)); // long enough to hear it ring
    const got = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reach, brand, site: f.site }) }).then((r) => r.ok, () => false);
    await ring;
    setState(got ? "sent" : "chat");
  }

  if (state === "sent" || state === "chat")
    return (
      <div role="status" className="rounded-2xl border border-cf-line-3 bg-cf-night-2 p-6">
        <p className="font-head text-2xl font-semibold tracking-[-0.03em] text-cf-lime">{state === "sent" ? "Got it." : "One tap left."}</p>
        <p className="mt-2 text-lg text-cf-cream">
          {state === "sent" ? "We’ll get back to you within a working day." : "Send your details to us on WhatsApp. The message is already written."}
        </p>
        {state === "chat" && (
          <a href={whatsapp(text)} target="_blank" rel="noopener" className={`${chat} mt-5`}>
            <WhatsAppMark /> Send on WhatsApp
          </a>
        )}
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-cf-cream-2">
          {state === "chat" && (
            <a href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent("Book a call")}&body=${encodeURIComponent(text)}`} className="underline underline-offset-4 hover:text-cf-cream">
              Email it instead
            </a>
          )}
          <button type="button" onClick={() => setState("ask")} className="cursor-pointer underline underline-offset-4 hover:text-cf-cream">
            Change details
          </button>
        </p>
      </div>
    );

  return (
    <div>
      <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
        <label className="block">
          <span className="mb-1.5 block font-semibold">Phone or email</span>
          <input name="reach" required maxLength={120} autoComplete="email" className={field} placeholder="+91 98765 43210" onInput={(e) => {
            e.currentTarget.setCustomValidity("");
            onReach?.(e.currentTarget.value);
          }} />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-semibold">
            Brand <span className="font-normal text-cf-cream-2">(optional)</span>
          </span>
          <input name="brand" maxLength={120} autoComplete="organization" className={field} placeholder="brand.com" />
        </label>
        {/* people never see this one; form-filling robots do */}
        <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        {/* Sent from the click (Enter clicks it too), not the submit event: embedded previews often block that one */}
        <button type="submit" disabled={state === "sending"} onClick={(e) => {
          e.preventDefault();
          if (e.currentTarget.form) void send(e.currentTarget.form);
        }} className="h-13 w-full cursor-pointer rounded-xl bg-cf-lime px-6 text-lg font-bold text-black transition-colors hover:bg-white">
          {state === "sending" ? (onState ? "Ringing…" : "Sending…") : "Get a call back"}
        </button>
      </form>
      <a href={whatsapp(HELLO)} target="_blank" rel="noopener" className={`${chat} mt-3`}>
        <WhatsAppMark /> Chat on WhatsApp
      </a>
    </div>
  );
}
