"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Smooth, weighted scrolling, so the film glides instead of stepping with the wheel. Off for reduced
 * motion. It holds still while the loader is up or the menu is open (html.un-loading / html.un-menu).
 */
/** The smooth scroll now running, if any, so the pager can glide the page with it. */
export const smooth: { lenis: Lenis | null } = { lenis: null };

export function Smooth() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, autoRaf: true, anchors: true });
    smooth.lenis = lenis;
    const sync = () => (html.classList.contains("un-loading") || html.classList.contains("un-menu") ? lenis.stop() : lenis.start());
    sync();
    const watch = new MutationObserver(sync);
    watch.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => {
      watch.disconnect();
      smooth.lenis = null;
      lenis.destroy();
    };
  }, []);
  return null;
}
