"use client";

import { useEffect, useState } from "react";

import { content } from "../content";

/**
 * A bar fixed to the foot of the screen, with rounded shoulders that flare into the edge: the
 * ShopOS logo and three links in Helvetica Neue. It is white while the black hero is behind
 * it and black over the white page. The link for the section in view is full strength; the
 * rest are grey.
 */
export function BottomNav() {
  const n = content.nav;
  const [active, setActive] = useState<string | null>(null);
  const [onDark, setOnDark] = useState(true);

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

    // What is behind the bar: only the strip at the foot of the screen counts.
    const hero = document.getElementById("top");
    const foot = new IntersectionObserver(
      ([e]) => setOnDark(e.isIntersecting),
      { rootMargin: "-97% 0px 0px 0px" },
    );
    if (hero) foot.observe(hero);
    return () => {
      io.disconnect();
      foot.disconnect();
    };
  }, [n.links]);

  return (
    <nav
      className="sgn"
      aria-label="Main"
      data-on-dark={onDark ? "" : undefined}
    >
      <a className="sgn-home" href={n.home.href} aria-label={n.home.label}>
        <span className="sgn-logo" />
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
    </nav>
  );
}
