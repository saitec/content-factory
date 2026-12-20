"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/logo";
import { TalkButton } from "./button";
import s from "./factory.module.css";

const NAV = [
  { href: "/v2#what", label: "What it is" },
  { href: "/v2#output", label: "Output" },
  { href: "/v2#learns", label: "How it learns" },
];

/** Stays put the whole way down. Once the page moves, the logo gets a plate so it reads over anything. */
export function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    // The site scrolls smoothly to anchors. This tells Next to jump when the page itself changes.
    document.documentElement.dataset.scrollBehavior = "smooth";
    const onScroll = () => {
      if (ref.current) ref.current.dataset.down = String(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={ref} className={s.header}>
      <Link href="/v2" aria-label="Content Factory home" className={s.mark}>
        <span aria-hidden="true">
          <Logo title="" className={s.logo} />
        </span>
      </Link>
      <nav aria-label="Main" className={s.nav}>
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href}>{n.label}</a>
            </li>
          ))}
        </ul>
        <TalkButton />
      </nav>
    </header>
  );
}
