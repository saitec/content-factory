"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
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

/** A soft ambient pad made in the browser, off until you turn it on. */
function useAmbient() {
  const graph = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const [on, setOn] = useState(false);

  const toggle = () => {
    if (!graph.current) {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 700;
      filter.connect(gain).connect(ctx.destination);
      for (const [f, d] of [
        [55, 0],
        [82.4, 4],
        [110, -6],
        [164.8, 3],
      ]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        o.detune.value = d;
        const g = ctx.createGain();
        g.gain.value = 0.05;
        o.connect(g).connect(filter);
        o.start();
      }
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const depth = ctx.createGain();
      depth.gain.value = 260;
      lfo.connect(depth).connect(filter.frequency);
      lfo.start();
      graph.current = { ctx, gain };
    }
    const { ctx, gain } = graph.current;
    const next = !on;
    if (next) void ctx.resume();
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(next ? 0.5 : 0, ctx.currentTime, 0.4);
    setOn(next);
  };

  useEffect(() => () => void graph.current?.ctx.close(), []);
  return { on, toggle };
}

/**
 * The fixed frame round every page, all of it at the top: the logo, three round buttons in the middle
 * (home, sound, menu) and the way to the contact page. The menu is a sheet over the whole screen with a
 * short numbered list and a line of links under it.
 */
export function Chrome() {
  const pathname = usePathname();
  const home = pathname === brand.home;
  const contact = `${brand.home}/contact`;
  const manifesto = `${brand.home}/manifesto`;
  const [open, setOpen] = useState(false);
  const sound = useAmbient();

  const homeHref = home ? "#top" : brand.home;
  const links = [
    { href: homeHref, label: "Home", here: home },
    { href: manifesto, label: "Manifesto", here: pathname === manifesto },
    { href: contact, label: "Get in touch", here: pathname === contact },
  ];
  const more = [
    { href: brand.instagram, label: "Instagram" },
    { href: brand.linkedin, label: "LinkedIn" },
    { href: `mailto:${brand.email}`, label: "Email" },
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

        <nav className="dock" aria-label="Site">
          <Go href={homeHref} className="round dock-home" aria-label="Home" onClick={() => setOpen(false)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M2.5 7.5 8 3l5.5 4.5V13a.5.5 0 0 1-.5.5H10V10H6v3.5H3a.5.5 0 0 1-.5-.5z" />
            </svg>
          </Go>
          <button type="button" className="round" aria-pressed={sound.on} onClick={sound.toggle}>
            <span className={`eq ${sound.on ? "is-on" : ""}`} aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="sr">{sound.on ? "Sound off" : "Sound on"}</span>
          </button>
          <button type="button" className="round" aria-expanded={open} aria-controls="un-menu" onClick={() => setOpen((v) => !v)}>
            <span className={`burger ${open ? "is-x" : ""}`} aria-hidden>
              <i />
              <i />
            </span>
            <span className="sr">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </nav>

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
          <p className="menu-more">
            {more.map((l) => (
              <a key={l.label} href={l.href} {...(l.href.startsWith("http") ? { rel: "noreferrer", target: "_blank" } : {})}>
                {l.label} <span aria-hidden>↗</span>
              </a>
            ))}
          </p>
        </nav>
      </div>
    </>
  );
}

/** The foot of the manifesto and contact pages: the logo, a few links and the legal line. The home page ends on the film. */
export function Footer() {
  return (
    <footer className="foot">
      <Lockup className="foot-logo" title={brand.name} />
      <ul className="foot-links">
        <li>
          <Link href={`${brand.home}/manifesto`}>Manifesto</Link>
        </li>
        <li>
          <a href={`mailto:${brand.email}`}>Email us</a>
        </li>
        <li>
          <a href={brand.instagram} rel="noreferrer" target="_blank">
            Instagram
          </a>
        </li>
        <li>
          <a href={brand.linkedin} rel="noreferrer" target="_blank">
            LinkedIn
          </a>
        </li>
      </ul>
      <p className="foot-legal">
        <span>© 2026 {brand.name}</span>
        <Link href="/herdunherd/privacy-policy">Privacy policy</Link>
      </p>
    </footer>
  );
}
