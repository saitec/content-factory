"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentProps, type CSSProperties } from "react";
import { Lockup } from "../../herdunherd/_components/logo";
import { brand } from "../_brand";

/** A link that is a plain anchor for a place on this page, and a route link otherwise. */
function Go({ href, children, ...rest }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  return href.startsWith("#") ? (
    <a href={href} {...rest}>
      {children}
    </a>
  ) : (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}

/**
 * The red loading screen. The logo is the progress bar: it starts faint and fills from the left as the
 * film's frames load, with the count in large numerals at the foot. It leaves once the film is ready, and
 * never stays more than a few seconds.
 */
export function Loader() {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const t0 = performance.now();
    let target = 0;
    let shown = 0;
    let raf = 0;
    let done = false;
    const onProgress = (e: Event) => (target = Math.max(target, (e as CustomEvent<number>).detail));
    window.addEventListener("unherd:progress", onProgress);
    const tick = () => {
      const t = performance.now() - t0;
      // Never stall: after 6 seconds count up on our own, the film fills in while you scroll.
      const goal = Math.max(target, Math.min(1, Math.max(0, t - 6000) / 1200));
      // Time-based, so a slow or throttled frame rate can't hold the loader up.
      shown = Math.max(shown, Math.min(goal, t / 1400));
      setPct(shown);
      if (shown > 0.995 && !done) {
        done = true;
        setPct(1);
        window.setTimeout(() => setGone(true), 350);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("unherd:progress", onProgress);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("un-loading", !gone);
    return () => document.documentElement.classList.remove("un-loading");
  }, [gone]);

  const n = Math.round(pct * 100);
  return (
    <div className={`loader ${gone ? "is-gone" : ""}`} aria-hidden={gone} role="status" style={{ "--pct": `${(pct * 100).toFixed(1)}%` } as CSSProperties}>
      <div className="loader-mark">
        <Lockup className="loader-logo is-faint" title="" />
        <Lockup className="loader-logo is-fill" title={brand.name} />
      </div>
      <p className="loader-count" aria-label={`${n} percent loaded`}>
        {String(n).padStart(2, "0")}
      </p>
      <p className="loader-line">Rounding up the herd</p>
    </div>
  );
}

/**
 * The fixed frame round every page, all of it at the top: the logo on the left; on the right the way to
 * the contact page and the menu button. The menu is a sheet over the whole screen with a short numbered list.
 */
export function Chrome() {
  const pathname = usePathname();
  const home = pathname === brand.home;
  const contact = `${brand.home}/contact`;
  const manifesto = `${brand.home}/manifesto`;
  const [open, setOpen] = useState(false);

  const homeHref = home ? "#top" : brand.home;
  const links = [
    { href: homeHref, label: "Home", here: home },
    { href: manifesto, label: "Manifesto", here: pathname === manifesto },
    { href: contact, label: "Get in touch", here: pathname === contact },
  ];

  useEffect(() => {
    document.documentElement.classList.toggle("un-menu", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => () => document.documentElement.classList.remove("un-menu"), []);

  return (
    <>
      <header className="top">
        <Go href={homeHref} className="top-logo" onClick={() => setOpen(false)}>
          <Lockup title={`${brand.name}, home`} />
        </Go>

        <div className="top-right">
          {pathname === contact ? (
            <Link href={brand.home} className="btn top-cta">
              <span aria-hidden>←</span>
              <span>Back home</span>
            </Link>
          ) : (
            <Link href={contact} className="btn top-cta">
              <span>Get in touch</span>
              <span aria-hidden>→</span>
            </Link>
          )}
          <button type="button" className="round" aria-expanded={open} aria-controls="un-menu" onClick={() => setOpen((v) => !v)}>
            <span className={`burger ${open ? "is-x" : ""}`} aria-hidden>
              <i />
              <i />
            </span>
            <span className="sr">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </header>

      <div id="un-menu" className={`menu ${open ? "is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <nav aria-label="Menu">
          <ol>
            {links.map((l, i) => (
              <li key={l.label}>
                <Go href={l.href} aria-current={l.here ? "page" : undefined} style={{ transitionDelay: `${i * 40}ms` }} onClick={() => setOpen(false)}>
                  <span>0{i + 1}</span>
                  {l.label}
                </Go>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </>
  );
}
