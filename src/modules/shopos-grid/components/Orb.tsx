"use client";

import { useEffect, useRef } from "react";

/**
 * Our mark as a living thing: a bead of liquid glass with the ShopOS asterisk glowing inside it
 * like a pair of eyes. The mark looks toward the pointer, the bead leans the same way, and now and
 * then it blinks. One listener serves every orb on the page.
 */
const orbs = new Set<HTMLElement>();
let bound = false;
let px = 0;
let py = 0;
let raf = 0;

function look() {
  raf = 0;
  for (const el of orbs) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    const dx = px - (r.left + r.width / 2);
    const dy = py - (r.top + r.height / 2);
    const far = Math.hypot(dx, dy) || 1;
    // All the way over once the pointer is a few orbs away.
    const pull = Math.min(1, far / (r.width * 2.2));
    el.style.setProperty("--ex", ((dx / far) * pull).toFixed(3));
    el.style.setProperty("--ey", ((dy / far) * pull).toFixed(3));
  }
}

function bind() {
  if (bound) return;
  bound = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(look);
    },
    { passive: true },
  );
}

export function Orb({ className = "", label }: { className?: string; label?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    orbs.add(el);
    bind();
    return () => {
      orbs.delete(el);
    };
  }, []);
  return (
    <span ref={ref} className={`sgi-orb ${className}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <span className="sgi-orb-shade" />
      <span className="sgi-orb-body">
        <span className="sgi-orb-rim" />
        <span className="sgi-orb-pool" />
        <span className="sgi-orb-mark" />
        <span className="sgi-orb-shine" />
      </span>
    </span>
  );
}
