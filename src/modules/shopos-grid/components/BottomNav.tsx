"use client";

import { useEffect, useState } from "react";

import { content } from "../content";

/**
 * A black bar fixed to the foot of the screen, with rounded shoulders that flare into the edge,
 * set in a mono face. The link for the section in view is white; the rest are grey.
 */
export function BottomNav() {
  const n = content.nav;
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = n.links
      .map((l) => document.getElementById(l.id))
      .filter((s): s is HTMLElement => !!s);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((a) => (a === e.target.id ? null : a));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [n.links]);

  return (
    <nav className="sgn" aria-label="Main">
      <a
        className="sgn-home"
        href={n.home.href}
        aria-current={active ? undefined : "true"}
      >
        {n.home.label}
      </a>
      {n.links.map((l) => (
        <a
          key={l.id}
          href={l.href}
          aria-current={active === l.id ? "true" : undefined}
        >
          {l.label}
        </a>
      ))}
      <a className="sgn-cta" href={n.cta.href}>
        {n.cta.label}
      </a>
    </nav>
  );
}
