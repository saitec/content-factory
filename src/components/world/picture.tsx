"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { World } from "./engine/world";
import type { FX, Tier } from "./engine/pipeline";
import s from "./world.module.css";

type Fx = keyof typeof FX;
/** What a visitor may want to switch off, in their words. */
const CHOICES: [Fx, string][] = [["motionBlur", "Motion blur"], ["shake", "Camera shake"], ["lens", "Background blur"], ["grain", "Film grain"], ["aberration", "Colour fringing"]];
const KEEP = "content-factory:picture";

/** The small menu next to the sound switch. Remembers what you chose. */
export function Picture({ world }: { world: RefObject<World | null> }) {
  const box = useRef<HTMLDetailsElement>(null);
  const [off, setOff] = useState<Fx[]>(() => {
    try {
      const kept = JSON.parse(localStorage.getItem(KEEP) ?? "[]");
      return CHOICES.map(([k]) => k).filter((k) => Array.isArray(kept) && kept.includes(k));
    } catch {
      return [];
    }
  });
  useEffect(() => {
    const w = world.current;
    if (w) for (const [k] of CHOICES) w.setFx(k, !off.includes(k));
    try {
      localStorage.setItem(KEEP, JSON.stringify(off));
    } catch {} // private windows may refuse; the choice still holds for this visit
  }, [off, world]);
  useEffect(() => {
    const shut = (e: Event) => {
      const d = box.current;
      if (!d?.open || (e instanceof KeyboardEvent ? e.key !== "Escape" : d.contains(e.target as Node))) return;
      if (e instanceof KeyboardEvent && d.contains(document.activeElement)) d.querySelector("summary")?.focus();
      d.open = false;
    };
    document.addEventListener("pointerdown", shut);
    document.addEventListener("keydown", shut);
    return () => {
      document.removeEventListener("pointerdown", shut);
      document.removeEventListener("keydown", shut);
    };
  }, []);
  return (
    <details ref={box} className={s.picture}>
      <summary>Picture</summary>
      <fieldset>
        <legend>Picture</legend>
        {CHOICES.map(([k, name]) => (
          <label key={k}>
            <input type="checkbox" checked={!off.includes(k)} onChange={(e) => setOff((v) => (e.target.checked ? v.filter((x) => x !== k) : [...v, k]))} />
            {name}
          </label>
        ))}
      </fieldset>
    </details>
  );
}

const NAMES: Record<Fx, string> = { softSun: "Soft sun shadows", contact: "Contact shadows", shade: "Ambient shade", bounce: "Bounced light", reflections: "Screen reflections", air: "Fog and sun shafts", lens: "Depth of field", motionBlur: "Motion blur", bloom: "Bloom", streaks: "Lens streaks", aberration: "Fringing", sharpen: "Sharpen", eye: "Eye adaptation", vignette: "Vignette", grain: "Grain", shake: "Camera shake" };
const VIEWS = ["Picture", "Lit scene", "Ambient shade", "Distance", "Motion", "Air", "Bounced light", "Bloom"];
const TIERS = ["Low", "Medium", "High", "Ultra"];

/** `/?look`: every effect on its own switch, every buffer on show, and what each pass costs. For the people who build this. */
export function LookPanel({ world }: { world: RefObject<World | null> }) {
  const [, redraw] = useState(0);
  const [stats, setStats] = useState<ReturnType<World["stats"]> | null>(null);
  useEffect(() => {
    const w = world.current;
    w?.setTiming(true);
    const id = window.setInterval(() => world.current && setStats(world.current.stats()), 500);
    return () => {
      clearInterval(id);
      w?.setTiming(false);
    };
  }, [world]);
  const set = (f: (w: World) => void) => {
    if (world.current) f(world.current);
    if (world.current) setStats(world.current.stats());
    redraw((n) => n + 1);
  };
  return (
    <aside className={s.look} aria-label="Look panel">
      {stats && (
        <>
          <p>
            <b>{stats.fps} fps</b> {TIERS[stats.tier]}, {stats.inside} drawn, {stats.outside} shown
          </p>
          <p>
            {stats.calls} draw calls, {(stats.triangles / 1000).toFixed(0)}k triangles, {stats.textures} textures
          </p>
          <ul>
            {stats.cost.length ? stats.cost.map(([n, ms]) => (
              <li key={n}>
                {n} <b>{ms.toFixed(2)} ms</b>
              </li>
            )) : <li>This browser does not share GPU timings.</li>}
          </ul>
          <label>
            Quality
            <select value={stats.tier} onChange={(e) => {
              const u = new URL(location.href);
              u.searchParams.set("render", TIERS[+e.target.value as Tier].toLowerCase());
              location.href = u.href;
            }}>
              {TIERS.map((t, i) => (
                <option key={t} value={i}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Show
            <select value={stats.view} onChange={(e) => set((w) => w.setView(+e.target.value))}>
              {VIEWS.map((t, i) => (
                <option key={t} value={i}>{t}</option>
              ))}
            </select>
          </label>
          {(Object.keys(NAMES) as Fx[]).map((k) => (
            <label key={k}>
              <input type="checkbox" checked={stats.fx[k]} onChange={(e) => set((w) => w.setFx(k, e.target.checked))} />
              {NAMES[k]}
            </label>
          ))}
        </>
      )}
    </aside>
  );
}
