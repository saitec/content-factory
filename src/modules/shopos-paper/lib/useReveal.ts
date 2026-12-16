'use client';

import { useEffect, useRef } from 'react';

/**
 * Marks an element `data-in` once a good part of it has scrolled into view,
 * and leaves it so: what has been drawn or written stays. CSS does the rest.
 */
export function useReveal<T extends HTMLElement | SVGSVGElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.setAttribute('data-in', '');
        io.disconnect();
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}
