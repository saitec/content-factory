"use client";

import { useEffect, useRef } from "react";

/** A ref for a block that gets data-in the first time it comes up into view. */
export function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-in", "");
        seen.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return ref;
}
