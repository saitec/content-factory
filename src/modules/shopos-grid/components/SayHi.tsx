"use client";

import { useLenis } from "lenis/react";
import { useEffect, useState } from "react";

import { content } from "../content";

/**
 * A small pill in the corner, “Get in touch”, that goes to where to write. It comes in once the hero's first
 * statement has been scrolled past, and leaves when the contact itself is on screen.
 */
export function SayHi() {
  const [on, setOn] = useState(false);
  const lenis = useLenis();
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const screen = window.innerHeight;
      const end = document.getElementById("contact")?.getBoundingClientRect().top ?? Infinity;
      setOn(window.scrollY > screen * 0.3 && end > screen * 0.6);
    };
    const soon = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <a
      className="sgh"
      href="#contact"
      data-on={on ? "" : undefined}
      tabIndex={on ? undefined : -1}
      onClick={(e) => {
        // Straight there: easing through the whole page would take too long to read as an answer.
        if (!lenis) return;
        e.preventDefault();
        lenis.scrollTo("#contact", { immediate: true });
      }}
    >
      {content.hi}
    </a>
  );
}
