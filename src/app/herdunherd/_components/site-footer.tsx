"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { BASE, nav, privacyHref } from "./paths";
import { ShopOSCredit } from "./shopos-credit";

const k = (n: number) => ({ "--k": n }) as CSSProperties;

const LINKS = [{ label: "Home", href: BASE }, ...nav, { label: "Privacy Policy", href: privacyHref }];

/**
 * Hot pink, with the one line and the ShopOS Labs credit. It waits under the page: the page slides up off it as you reach the end (sticky on
 * screens tall enough to show it whole). Its text rises in each time it is uncovered.
 */
export function SiteFooter() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const foot = ref.current;
    const main = document.querySelector<HTMLElement>(".hu main");
    if (!foot || !main) return;
    let open = false;
    let frame = 0;
    const check = () => {
      frame = 0;
      const shown = window.innerHeight - main.getBoundingClientRect().bottom;
      const next = shown > Math.min(foot.offsetHeight * 0.3, 240) ? true : shown < 4 ? false : open;
      if (next !== open) foot.classList.toggle("is-open", (open = next));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  let n = 1;
  return (
    <footer ref={ref} className="site-footer">
      <p className="foot-line">
        <span className="fr" style={k(0)}>
          A creative studio for a post-slop world.
        </span>
      </p>

      <div className="foot-cols">
        <ul className="foot-links">
          {LINKS.map((l) => (
            <li key={l.label} className="fr" style={k(n++)}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <ShopOSCredit />
      </div>
    </footer>
  );
}
