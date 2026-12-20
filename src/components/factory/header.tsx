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

/** Steps out of the way while you read down, and comes back as soon as you scroll up. */
export function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      if (ref.current) ref.current.dataset.away = String(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={ref} className={s.header}>
      <Link href="/v2" aria-label="Content Factory home" className={s.mark}>
        <Logo title="" className={s.logo} />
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
