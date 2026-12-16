"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Lockup } from "../../herdunherd/_components/logo";
import { brand } from "../_brand";

/** A link that is a plain anchor for a place on this page, and a route link otherwise. */
function Go({ href, children, ...rest }: { href: string; children: ReactNode; className?: string; onClick?: () => void }) {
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
 * The red loading screen: the logo, a ring that fills as the film frames load and a line under it.
 * It leaves once the film is ready, and never stays more than a few seconds.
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

  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className={`loader ${gone ? "is-gone" : ""}`} aria-hidden={gone} role="status">
      <Lockup className="loader-logo" title={brand.name} />
      <div className="loader-ring">
        <svg viewBox="0 0 52 52" aria-hidden>
          <circle cx="26" cy="26" r={r} className="track" />
          <circle cx="26" cy="26" r={r} className="fill" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
        </svg>
        <span>{Math.round(pct * 100)}%</span>
      </div>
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
 * TEMPORARY, while the typeface is being chosen: the families on trial. The number keys 1 to 5 and the
 * small picker at the foot of the page flip between them (the choice holds for the tab). Once one is
 * picked, it becomes the only font in layout.tsx and this picker goes.
 */
const TYPES = [
  { key: "unbounded", name: "Unbounded" },
  { key: "mona", name: "Mona Sans Expanded" },
  { key: "lexend", name: "Lexend Giga" },
  { key: "encode", name: "Encode Sans Expanded" },
  { key: "anybody", name: "Anybody Expanded" },
] as const;
type TypeKey = (typeof TYPES)[number]["key"];
const TYPE_STORE = "unherd:type";

const typeTrial = {
  listeners: new Set<() => void>(),
  subscribe(fn: () => void) {
    typeTrial.listeners.add(fn);
    return () => void typeTrial.listeners.delete(fn);
  },
  get: () => (document.querySelector<HTMLElement>(".un")?.dataset.type as TypeKey) || "unbounded",
  pick(key: TypeKey) {
    const un = document.querySelector<HTMLElement>(".un");
    if (un) un.dataset.type = key;
    window.sessionStorage.setItem(TYPE_STORE, key);
    typeTrial.listeners.forEach((fn) => fn());
  },
};

function useTypeTrial() {
  const type = useSyncExternalStore<TypeKey>(typeTrial.subscribe, typeTrial.get, () => "unbounded");
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("type") ?? window.sessionStorage.getItem(TYPE_STORE);
    const found = TYPES.find((t) => t.key === asked);
    if (found) typeTrial.pick(found.key);
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
      const t = TYPES[Number(e.key) - 1];
      if (t) typeTrial.pick(t.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return { type, pick: typeTrial.pick };
}

/** The fixed frame round every page: logo and menu at the top; sound and the way to the contact page at the foot. */
export function Chrome() {
  const pathname = usePathname();
  const home = pathname === brand.home;
  const contact = `${brand.home}/contact`;
  const onContact = pathname === contact;
  const [open, setOpen] = useState(false);
  const sound = useAmbient();
  const trial = useTypeTrial();

  const links = [
    { href: home ? "#top" : brand.home, label: "Home" },
    { href: `${brand.home}/manifesto`, label: "Manifesto" },
    { href: contact, label: "Get in touch" },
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
        <Go href={links[0].href} className="top-logo">
          <Lockup title={`${brand.name}, home`} />
        </Go>
        <button type="button" className="round" aria-expanded={open} aria-controls="un-menu" onClick={() => setOpen((v) => !v)}>
          <span className={`burger ${open ? "is-x" : ""}`} aria-hidden>
            <i />
            <i />
          </span>
          <span className="sr">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </header>

      <nav id="un-menu" className={`menu ${open ? "is-open" : ""}`} aria-label="Menu" aria-hidden={!open} inert={!open}>
        <ol>
          {links.map((l, i) => (
            <li key={l.label}>
              <Go href={l.href} onClick={() => setOpen(false)}>
                {l.label}
                <span className="num">0{i + 1}/</span>
              </Go>
            </li>
          ))}
        </ol>
      </nav>

      <div className="bar">
        <div className="bar-left">
          <button type="button" className="round round-s" aria-pressed={sound.on} onClick={sound.toggle}>
            <span className={`eq ${sound.on ? "is-on" : ""}`} aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="sr">{sound.on ? "Sound off" : "Sound on"}</span>
          </button>
        </div>
        <div className="trial" role="group" aria-label="Font on trial (temporary)">
          <span aria-hidden>Font</span>
          {TYPES.map((t, i) => (
            <button key={t.key} type="button" aria-pressed={trial.type === t.key} title={t.name} onClick={() => trial.pick(t.key)}>
              {i + 1}
              <span className="sr">{t.name}</span>
            </button>
          ))}
        </div>
        {onContact ? (
          <Link href={brand.home} className="bar-link">
            <span aria-hidden>←</span> Back home
          </Link>
        ) : (
          <Link href={contact} className="bar-link">
            Get in touch <span aria-hidden>↗</span>
          </Link>
        )}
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
