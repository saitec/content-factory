"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { contact, ending, home, menu, together } from "./content";
import css from "./squares.module.css";

/** After the parts of the landing, the pages of their own. */
const pages = [{ label: "About", href: `${home}/about` }, together, { label: contact.title, href: contact.href }];

/** Where on the page a part begins. */
function startOf(id: string) {
  if (id === "top") return 0;
  const part = document.getElementById(id)!;
  return Math.max(0, part.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(part).scrollMarginTop));
}

/** The part the visitor is in: of all that have begun by the middle of the screen, the last. */
function whereNow() {
  const middle = window.scrollY + window.innerHeight / 2;
  const begun = menu.links.map(({ id }) => ({ id, start: startOf(id) })).filter(({ start }) => start <= middle);
  return begun.reduce((a, b) => (b.start > a.start ? b : a)).id;
}

/**
 * Three dots in the corner. They open a pale sheet over the page, which stays behind it out of focus. `away`: it is on the
 * page of its own, from where the parts of the landing are links to there.
 */
export function Menu({ open, onOpenChange, away = false }: { open: boolean; onOpenChange: (open: boolean) => void; away?: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  const [here, setHere] = useState<string>();
  const path = usePathname();

  useEffect(() => {
    if (!open) return;
    const { style } = document.documentElement;
    const { overflow, scrollbarGutter } = style;
    style.overflow = "hidden";
    // The page shows through, so it must not move over when its scrollbar goes.
    style.scrollbarGutter = "stable";
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onOpenChange(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", key);
    return () => {
      Object.assign(style, { overflow, scrollbarGutter });
      window.removeEventListener("keydown", key);
    };
  }, [open, onOpenChange]);

  /** Closes onto a part of the page. The page moves first, behind the sheet. */
  const leaveFor = (id: string) => {
    window.scrollTo({ top: startOf(id), behavior: "instant" });
    // Two frames: one for the page to notice, one to be drawn.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        onOpenChange(false);
        // The Tab key carries on from there.
        requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
      }),
    );
  };

  const nth = (n: number) => ({ "--n": n }) as CSSProperties;
  return (
    <>
      <button
        ref={button}
        type="button"
        className={css.button}
        aria-expanded={open}
        aria-controls="squares-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => {
          if (!away) setHere(whereNow());
          onOpenChange(!open);
        }}
      >
        <span>
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            <circle cx="4" cy="10" r="2" />
            <circle cx="10" cy="10" r="2" />
            <circle cx="16" cy="10" r="2" />
          </svg>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </span>
      </button>
      <div id="squares-menu" className={css.menu} role="dialog" aria-label="Menu" inert={!open} onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}>
        <div className={css.menuList}>
          <nav aria-label="Main">
            {menu.links.map(({ label, id }, i) =>
              away ? (
                <Link key={id} href={id === "top" ? home : `${home}#${id}`} style={nth(i)}>
                  {label}
                </Link>
              ) : (
                <a key={id} href={`#${id}`} style={nth(i)} aria-current={id === here ? "location" : undefined} onClick={(e) => { e.preventDefault(); leaveFor(id); }}>
                  {label}
                </a>
              ),
            )}
            {pages.map(({ label, href }, i) => (
              <Link key={href} href={href} style={nth(menu.links.length + i)} aria-current={path === href ? "page" : undefined} onClick={() => away && onOpenChange(false)}>
                {label}
              </Link>
            ))}
          </nav>
          <div className={css.menuFoot} style={nth(menu.links.length + pages.length)}>
            {menu.social.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                {label}
              </a>
            ))}
            <span>{ending.copyright}</span>
          </div>
        </div>
      </div>
    </>
  );
}
