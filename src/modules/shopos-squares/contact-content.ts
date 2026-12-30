import type { Topic } from "./content";

/** What the page to get in touch from says. The address, the stamps and the title are in content.ts. */
export const letter = {
  text: "Interesting brief? Strange question? Ambitious business? *We’d like to hear about it.*",
  dear: "Dear ShopOS,",
  /** The letter around its blanks; `more` is only read out. */
  name: { before: "My name is", hint: "your name", missing: "We need a name to write back to." },
  company: { before: "from", more: "company or website", hint: "your company or website", missing: "Tell us your company, or its website." },
  kinds: { before: "We’re", brand: "a brand", agency: "an agency", other: "something else" } satisfies Record<Topic | "before", string>,
  note: { before: "We’d love to", hint: "launch something, fix something, try something strange…" },
  email: { before: "Write back to me at", hint: "you@company.com", missing: "We need an email to write back to.", wrong: "That email doesn’t look right. It should be like alex@studio.com." },
  send: "Send us a note",
  how: "It opens in your mail app, ready to send.",
  sent: "Thanks for the introduction. Press send in your mail app, and we’ll be in touch.",
  copy: "Nothing opened? Copy your letter",
  copied: "Copied. Paste it into a mail to hi@shopos.ai.",
};
