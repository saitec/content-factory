"use client";

import { useEffect, useRef } from "react";

const LOOKS = ["lines", "dots", "plus", "none"];

/**
 * What is drawn on the black parts of the page (the hero, the footer) so they are not empty: by
 * default hairlines half a plus mark apart, lined up with the wall of the white page. ?bg=dots,
 * ?bg=plus and ?bg=none show the other looks, to compare.
 */
export function Lines() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const look = new URLSearchParams(window.location.search).get("bg");
    const root = el.current?.closest<HTMLElement>(".sg");
    if (root && look && LOOKS.includes(look)) root.dataset.bg = look;
  }, []);
  return <div ref={el} className="sg-lines" aria-hidden />;
}
