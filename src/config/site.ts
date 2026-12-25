export const siteConfig = {
  name: "Content Factory",
  tagline: "Viral video, made to order.",
  description:
    "Content Factory scripts, produces and ships faceless short-form video for brands. You send the brief, we run the line.",
  url: "https://example.com",
  nav: [
    { label: "Work", href: "#work" },
    { label: "Process", href: "#process" },
    { label: "Case studies", href: "#case-studies" },
    { label: "About", href: "#about" },
  ],
  cta: { label: "Book a call", href: "#contact" },
  /** Where a visitor reaches us. `whatsapp` is the number with its country code, digits only. */
  contact: { whatsapp: "", email: "hello@contentfactory.example" },
  /** Two homepages under test. Shows a small A/B switch on both; set to false for the public. */
  compare: true,
  parent: { name: "shopOS", href: "https://shopos.ai" },
} as const;
