"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { byId, RATIO } from "@/components/factory/pieces";
import { clamp } from "@/lib/motion";
import { Logo } from "@/components/brand/logo";
import { BookForm } from "@/components/site/book-form";
import { LINES, NUMBERS, SET, STOPS } from "./copy";
import type { World } from "./engine/world";
import type { Tier } from "./engine/pipeline";
import { LookPanel, Picture } from "./picture";
import { Sound } from "./sound";
import s from "./world.module.css";

/** null: not decided yet. still: pictures of the hall instead of the hall. */
type Mode = "live" | "still" | null;
const TIER_NAMES = ["low", "medium", "high", "ultra"];
const LEVELS = ["A trickle", "Steady", "Busy", "Flat out"];

/** What this device should get. `?render=still|low|medium|high|ultra` overrides it. */
function choose(): { mode: Mode; tier: Tier; small: boolean; auto?: boolean } {
  const small = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const ask = new URLSearchParams(location.search).get("render");
  const asked = TIER_NAMES.indexOf(ask ?? "");
  if (asked >= 0) return { mode: "live", tier: asked as Tier, small };
  const still = { mode: "still" as const, tier: 0 as Tier, small };
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (ask === "still" || matchMedia("(prefers-reduced-motion: reduce)").matches || net?.saveData || /2g/.test(net?.effectiveType ?? "") || typeof DecompressionStream === "undefined") return still;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return still;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return still;
  const tier: Tier = small ? 1 : /RTX|RX \d{4}|M\d+ (Pro|Max|Ultra)/i.test(gpu) ? 3 : /Intel|UHD|Iris|Mali|Adreno/i.test(gpu) ? 1 : 2;
  return { mode: "live", tier, small, auto: true };
}

export function Stage() {
  const root = useRef<HTMLDivElement>(null);
  const hold = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const sound = useRef<Sound | null>(null);
  const clock = useRef<HTMLTimeElement>(null);
  const load = useRef<HTMLDivElement>(null);
  const look = useRef<() => void>(() => {});
  const knob = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>(null);
  const [ready, setReady] = useState(false);
  const [open3d, setOpen3d] = useState(false);
  const [at, setAt] = useState(0);
  const [panel, setPanel] = useState(false);
  const [loud, setLoud] = useState(false);
  const [dial, setDial] = useState(34);
  const [open, setOpen] = useState<string | null>(null);
  const [say, setSay] = useState<{ who: string; line: string; n: number } | null>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  const said = useRef<Record<string, number>>({});

  // ---- the hall itself
  useEffect(() => {
    const ac = new AbortController();
    let live: World | null = null;
    let seen: IntersectionObserver | null = null;
    let sized: ResizeObserver | null = null;
    const since = performance.now();
    const told = (p: number) => {
      load.current?.style.setProperty("--p", String(p));
      load.current?.setAttribute("aria-valuenow", String(Math.round(p * 100)));
    };
    /** Rolls the shutter up, but never before the logo has had its moment. */
    const lift = async () => {
      told(1);
      await new Promise((r) => setTimeout(r, Math.max(450, 1700 - (performance.now() - since))));
      if (!ac.signal.aborted) setOpen3d(true);
    };
    const late = window.setTimeout(() => setOpen3d(true), 15000); // a very slow line gets the picture, and the hall when it comes
    const start = async () => {
      if (ac.signal.aborted) return;
      const pick = choose();
      setMode(pick.mode);
      if (pick.mode !== "live" || !hold.current) return void lift();
      try {
        const { World } = await import("./engine/world");
        if (ac.signal.aborted) return;
        const canvas = document.createElement("canvas");
        canvas.className = s.canvas;
        hold.current.prepend(canvas);
        ac.signal.addEventListener("abort", () => canvas.remove());
        const giveUp = () => {
          canvas.remove();
          world.current = null;
          setReady(false);
          setMode("still");
          setOpen3d(true);
        };
        live = new World(canvas, { ...pick, signal: ac.signal, onEvent: (e, v) => sound.current?.play(e, v), onLost: giveUp });
        const w = live;
        const size = () => {
          const b = hold.current!.getBoundingClientRect();
          if (b.width && b.height) w.resize(b.width, b.height, window.devicePixelRatio || 1);
        };
        size();
        await w.load((p) => told(p * 0.92));
        if (!ac.signal.aborted) await w.warm();
        if (!ac.signal.aborted) await lift();
        if (ac.signal.aborted) return;
        world.current = w;
        setPanel(new URLSearchParams(location.search).has("look"));
        if (process.env.NODE_ENV !== "production") (window as unknown as { __world: World }).__world = w;
        let t = 0;
        sized = new ResizeObserver(() => {
          clearTimeout(t);
          t = window.setTimeout(size, 120); // a phone's address bar comes and goes; wait for it to settle
        });
        sized.observe(hold.current);
        look.current();
        w.start();
        // the picture stays up until the hall has drawn itself behind it
        requestAnimationFrame(() => requestAnimationFrame(() => !ac.signal.aborted && setReady(true)));
        let on = false;
        const run = () => (on && !document.hidden ? w.start() : w.stop());
        seen = new IntersectionObserver(([e]) => {
          on = e.isIntersecting;
          run();
        });
        seen.observe(hold.current);
        document.addEventListener("visibilitychange", run, { signal: ac.signal });
        window.dispatchEvent(new Event("scroll"));
        // the films can wait until everything else is quiet
        setTimeout(() => !ac.signal.aborted && w.startFilms(), 900);
      } catch (e) {
        if (ac.signal.aborted) return;
        console.warn("The 3D hall could not start; showing stills.", e);
        hold.current?.querySelector("canvas")?.remove();
        live?.dispose();
        live = null;
        setMode("still");
        void lift();
      }
    };
    const id = requestAnimationFrame(() => void start()); // once the loader has painted
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(late);
      ac.abort();
      seen?.disconnect();
      sized?.disconnect();
      world.current = null;
      live?.dispose();
      sound.current?.close();
    };
  }, []);

  // ---- where we are on the walk
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const secs = [...el.querySelectorAll<HTMLElement>("[data-stop]")];
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = window.scrollY + el.getBoundingClientRect().top * -1 - window.scrollY; // how far into the hall
      let i = 0;
      while (i < secs.length - 1 && secs[i + 1].offsetTop <= y) i++;
      const h = secs[i].offsetHeight || 1, v = i + clamp((y - secs[i].offsetTop) / h);
      world.current?.setScroll(v);
      const near = Math.min(secs.length - 1, Math.floor(v + 0.14));
      setAt(near);
      const a = STOPS[i], b = STOPS[Math.min(i + 1, STOPS.length - 1)], hour = (a.hour + (b.hour - a.hour) * (v - i)) % 24;
      if (clock.current) clock.current.textContent = `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.floor((hour % 1) * 6) * 10).padStart(2, "0")}`;
      const spot = v > 5.7 && v < 6.8 && world.current?.dialSpot();
      if (knob.current) {
        knob.current.hidden = !spot || !spot.on;
        if (spot) knob.current.style.cssText = `left:${(spot.x + 1) * 50}%;top:${(1 - spot.y) * 50}%;width:${spot.r * 200}vh;height:${spot.r * 130}vh`;
      }
    };
    look.current = read;
    const onScroll = () => (raf ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const settle = window.setInterval(onScroll, 400); // the camera arrives a little after the scroll does
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ready]);

  useEffect(() => {
    if (world.current) world.current.dialValue = dial / 100;
  }, [dial, ready]);

  // ---- what the workers say: hung over their heads for as long as it takes to read
  const poke = useCallback((who: string) => {
    const n = said.current[who] ?? 0;
    said.current[who] = n + 1;
    world.current?.poke(who);
    setSay({ who, line: LINES[who][n % LINES[who].length], n });
  }, []);
  useEffect(() => {
    if (!say) return;
    let raf = 0;
    const until = performance.now() + 2200 + say.line.length * 35;
    const hang = () => {
      const at = world.current?.bubble(say.who), el = bubble.current;
      if (!at?.on || performance.now() > until) return setSay(null);
      if (el) {
        const room = el.offsetWidth / 2 + 12, W = el.offsetParent?.clientWidth ?? 0, H = hold.current?.clientHeight ?? 0, x = clamp(at.x * W, room, W - room);
        el.style.transform = `translate(${x - el.offsetWidth / 2}px, ${Math.max(76, at.y * H - el.offsetHeight - 14)}px)`;
        el.style.setProperty("--tail", `${at.x * W - x}px`);
      }
      raf = requestAnimationFrame(hang);
    };
    hang();
    return () => cancelAnimationFrame(raf);
  }, [say]);

  // ---- hands on
  const spot = (e: { clientX: number; clientY: number }) => {
    const b = hold.current!.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2] as const;
  };
  const onControl = (t: EventTarget) => t instanceof Element && t.closest("a,button,input,label,details,aside,dialog,[data-knob]");
  const lastMove = useRef(0);
  const onMove = (e: RPointerEvent) => {
    const w = world.current;
    if (!w || e.pointerType === "touch") return;
    const [x, y] = spot(e);
    w.setPointer(x, y);
    if (e.timeStamp - lastMove.current < 40) return;
    lastMove.current = e.timeStamp;
    const off = onControl(e.target), key = off ? null : w.key(x, y), who = off || key ? null : w.who(x, y), hit = off || key || who ? null : w.pick(x, y);
    w.hover(hit?.key ?? null);
    root.current!.style.cursor = key || who || hit ? "pointer" : "";
  };
  /** A key pressed on the telephone in the hall types into the box on the page. */
  const dialKey = (k: string) => {
    const box = root.current?.querySelector<HTMLInputElement>("input[name=reach]");
    if (!box || box.disabled) return;
    box.value = k === "<" ? box.value.slice(0, -1) : (box.value + k).slice(0, box.maxLength);
    box.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const onClick = (e: React.MouseEvent) => {
    const w = world.current;
    if (!w || onControl(e.target) || window.getSelection()?.toString()) return;
    const [x, y] = spot(e), key = w.key(x, y);
    w.setPointer(x, y);
    if (key) return dialKey(key);
    const who = w.who(x, y);
    if (who) return poke(who);
    const hit = w.pick(x, y);
    if (hit) setOpen(hit.post.id);
  };

  const turning = useRef<{ x: number; y: number; a: number } | null>(null);
  const onTurn = (e: RPointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const a = Math.atan2((e.clientY - cy) * (b.width / b.height), e.clientX - cx);
    if (e.type === "pointerdown") {
      e.currentTarget.setPointerCapture(e.pointerId);
      turning.current = { x: cx, y: cy, a };
    } else if (e.type === "pointermove" && turning.current) {
      let d = a - turning.current.a;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      turning.current.a = a;
      setDial((v) => clamp(v + (d / (1.5 * Math.PI)) * 100, 0, 100));
    } else turning.current = null;
  };

  const toggleSound = async () => {
    sound.current ??= new Sound();
    if (loud) sound.current.off();
    else await sound.current.on().catch(() => {});
    setLoud(!loud);
  };
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: mode === "live" ? "smooth" : "auto" });
    history.replaceState(null, "", `#${id}`);
    document.getElementById(`${id}-title`)?.focus({ preventScroll: true });
  };
  // the header and the footer jump by address: hand the keyboard over to the words they jump to
  useEffect(() => {
    const land = () => document.getElementById(`${location.hash.slice(1)}-title`)?.focus({ preventScroll: true });
    window.addEventListener("hashchange", land);
    return () => window.removeEventListener("hashchange", land);
  }, []);
  /** Tabbing into words that aren't up yet brings them up. */
  const bring = (id: string, i: number) => () => {
    if (i !== at) document.getElementById(id)?.scrollIntoView();
  };

  return (
    <div ref={root} className={s.stage} data-mode={mode ?? "wait"} data-ready={ready} onPointerMove={onMove} onClick={onClick}>
      <div ref={hold} className={s.hold} aria-hidden="true">
        {mode !== "still" && (
          <picture>
            <source media="(max-aspect-ratio: 9/10)" srcSet="/world/poster-tall.webp" />
            <img src="/world/poster-wide.webp" alt="" className={s.poster} fetchPriority="high" />
          </picture>
        )}
        {mode === "still" &&
          STOPS.map((x, i) => (
            <picture key={x.id} className={s.stillPic} data-on={i === at}>
              <source media="(max-aspect-ratio: 9/10)" srcSet={`/world/still-${x.still ?? x.id}-tall.webp`} />
              <img src={`/world/still-${x.still ?? x.id}-wide.webp`} alt="" loading={i > 1 ? "lazy" : "eager"} />
            </picture>
          ))}
        <div className={s.shadeLow} data-on={at === 0} />
        <div className={s.shade} data-on={at > 0} />
        <div className={s.shadeForm} data-on={at === STOPS.length - 1} />
      </div>

      {/* the length of the walk: one stretch for each stop, and nothing to see on them */}
      <div className={s.walk}>
        {STOPS.map((x) => (
          <div key={x.id} id={x.id} data-stop className={s.stretch} />
        ))}
      </div>

      {/* the words stay put; only the hall moves */}
      <div className={s.pin}>
        {STOPS.map((x, i) => {
          const H = i ? "h2" : "h1";
          return (
            <section key={x.id} className={`${s.copy} ${x.id === "gate" ? s.gate : x.id === "book" ? s.book : ""}`} data-when={i === at ? "now" : i < at ? "past" : "next"} aria-labelledby={`${x.id}-title`} onFocus={bring(x.id, i)}>
                <div className={s.words}>
                  <H id={`${x.id}-title`} className={s.title} tabIndex={-1}>
                    {x.title.map((l, k) => (
                      <span key={k}>{l} </span>
                    ))}
                  </H>
                  {x.body.map((p) => (
                    <p key={p} className={s.body}>
                      {p}
                    </p>
                  ))}
                  <p className={s.hidden}>{x.alt}</p>
                  {x.id === "gate" && (
                    <p className={s.row}>
                      <a href="#book" className={s.call} onClick={go("book")}>
                        Book a call
                      </a>
                      <a href="#intake" className={s.quiet} onClick={go("intake")}>
                        Walk the floor
                      </a>
                    </p>
                  )}
                  {x.id === "book" && (
                    <div className={s.form}>
                      <BookForm onReach={(v) => world.current?.typed(v)} onState={(c) => world.current?.call(({ ask: "idle", sending: "ring", sent: "up", chat: "tap" } as const)[c])} />
                    </div>
                  )}
                  {x.id === "press" && (
                    <ul className={s.set} aria-label="Four posts made from one serum">
                      {SET.map((id) => (
                        <li key={id}>
                          <button type="button" onClick={() => setOpen(id)} aria-label={`Open the ${byId[id].format.toLowerCase()}`}>
                            <Image src={byId[id].src} alt="" width={96} height={Math.round(96 / RATIO[byId[id].ratio])} sizes="96px" loading="eager" />
                            <span>{byId[id].format}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {x.id === "wall" && (
                    <dl className={s.numbers}>
                      {NUMBERS.map((n) => (
                        <div key={n.label}>
                          <dt>{n.label}</dt>
                          <dd>{n.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {x.id === "dial" && (
                    <>
                      <label className={s.dial}>
                        <span>
                          Output <b>{LEVELS[Math.min(3, Math.floor(dial / 25.01))]}</b>
                        </span>
                        <input type="range" min={0} max={100} value={dial} onChange={(e) => setDial(+e.target.value)} style={{ "--v": `${dial}%` } as CSSProperties} aria-valuetext={LEVELS[Math.min(3, Math.floor(dial / 25.01))]} />
                      </label>
                      <p className={s.row}>
                        <a href="#book" className={s.call} onClick={go("book")}>
                          Book a call
                        </a>
                      </p>
                    </>
                  )}
                </div>
            </section>
          );
        })}
      </div>

      <div className={s.over}>
        <div ref={knob} data-knob hidden aria-hidden="true" className={s.knob} onPointerDown={onTurn} onPointerMove={onTurn} onPointerUp={onTurn} onPointerCancel={onTurn} />
        {say && (
          <p ref={bubble} key={say.who + say.n} className={s.say} aria-hidden="true">
            {say.line}
          </p>
        )}
        <nav className={s.rail} aria-label="Stops on the line">
          <time ref={clock} className={s.clock}>
            06:10
          </time>
          <ol>
            {STOPS.map((x, i) => (
              <li key={x.id}>
                <a href={`#${x.id}`} aria-current={i === at ? "step" : undefined} onClick={go(x.id)}>
                  <span>{x.name}</span>
                </a>
              </li>
            ))}
          </ol>
          {mode === "live" && ready && <Picture world={world} />}
          {mode === "live" && ready && (
            <button type="button" className={s.sound} aria-pressed={loud} onClick={toggleSound}>
              Sound {loud ? "on" : "off"}
            </button>
          )}
          {STOPS[at + 1] && (
            <a href={`#${STOPS[at + 1].id}`} className={s.next} onClick={go(STOPS[at + 1].id)} aria-label={`Next stop: ${STOPS[at + 1].name}`}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v16M5 13l7 7 7-7" />
              </svg>
            </a>
          )}
        </nav>
        {mode === "live" && ready && panel && <LookPanel world={world} />}
      </div>

      <div ref={load} className={s.loader} data-open={open3d} role="progressbar" aria-label="Loading Content Factory" aria-valuemin={0} aria-valuemax={100} aria-hidden={open3d}>
        <div className={s.loaderIn}>
          <div className={s.name}>
            <Logo title="" />
            <Logo title="" />
          </div>
          <div className={s.belt}>
            <i />
          </div>
        </div>
      </div>

      <Lightbox id={open} onClose={useCallback(() => setOpen(null), [])} />
    </div>
  );
}

/** One post, full size. */
function Lightbox({ id, onClose }: { id: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const piece = id ? byId[id] : null;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (id && !d.open) d.showModal();
    if (!id && d.open) d.close();
  }, [id]);
  const brand = piece && piece.id.split("-")[0];
  return (
    <dialog ref={ref} className={s.box} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} aria-label={piece?.alt}>
      {piece && (
        <figure style={{ "--r": RATIO[piece.ratio] } as CSSProperties}>
          {piece.video ? <video key={piece.id} src={piece.video} poster={piece.src} autoPlay muted loop playsInline aria-label={piece.alt} /> : <Image src={piece.src} alt={piece.alt} width={900} height={Math.round(900 / RATIO[piece.ratio])} sizes="(max-width: 700px) 90vw, 700px" />}
          <figcaption>
            <b>{piece.format}</b> for {brand![0].toUpperCase() + brand!.slice(1)}, a brand we made up to show the line.
          </figcaption>
          <button type="button" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </figure>
      )}
    </dialog>
  );
}
