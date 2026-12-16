"use client";

import { useEffect, useRef, useState } from "react";
import { brand, inviteHref } from "../_brand";

/** Sections the bottom bar and the counter follow, in page order. */
const SECTIONS = [
  { id: "studio", label: "Studio" },
  { id: "soon", label: "Coming soon" },
  { id: "making", label: "On the way" },
];

/** The wordmark: herd, a gap, unherd. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`mark ${className}`}>
      <span>{brand.mark[0]}</span>
      <i aria-hidden />
      <span>{brand.mark[1]}</span>
    </span>
  );
}

/**
 * The red loading screen: the wordmark, a ring that fills as the film frames load and a line under it.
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
      <Mark className="loader-mark" />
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

/** The fixed frame round the page: wordmark and menu at the top, sound, nav and counter at the bottom. */
export function Chrome() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const sound = useAmbient();

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const mid = window.innerHeight * 0.5;
      let a = 0;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top < mid) a = i;
      });
      setActive(a);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="top">
        <a href="#studio" className="top-mark" aria-label={`${brand.name}, back to the top`}>
          <Mark />
        </a>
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
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={() => setOpen(false)}>
                <span className="kick">0{i + 1}/</span>
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <a href={inviteHref} onClick={() => setOpen(false)}>
              <span className="kick">04/</span>
              Request invite
            </a>
          </li>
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
        <div className="pill" role="navigation" aria-label="Sections">
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} className={i === active ? "is-on" : ""} aria-current={i === active ? "true" : undefined}>
              {s.label}
            </a>
          ))}
          <a href={inviteHref} className="pill-cta">
            Request invite
          </a>
        </div>
        <p className="bar-count" aria-hidden>
          0{active + 1}
          <span>/0{SECTIONS.length}</span>
        </p>
      </div>
    </>
  );
}
