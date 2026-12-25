"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/logo";
import { type CallState, useCallBack } from "@/components/site/use-call-back";
import { VersionSwitch } from "@/components/site/version-switch";
import { WhatsAppMark, whatsapp } from "@/components/site/whatsapp";
import { siteConfig } from "@/config/site";
import type { Pack as Engine } from "./engine/pack";
import s from "./pack.module.css";

const STOPS = ["Phone", "Niche", "Network", "Box", "Brand", "Call"];
const IDS = ["phone", "factory", "hundred", "box", "brand", "call"];
/** Real soft light needs a real graphics card. Without one the pictures tell it, unless the address asks otherwise. */
const insist = () => /[?&](shot|look|render|bake)\b/.test(location.search);
const canDraw = () => {
  if (insist()) return true;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info"), gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(gpu);
};
const HI = "Hi! I’d like to talk about a network of pages for my brand.";
/** The part of each stretch of scroll where the picture rests, so there is time to read. */
const REST = 0.2;

const watchStill = (f: () => void) => {
  const m = matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

/** Words that slide up into place, line by line. */
function Lines({ of }: { of: string[] }) {
  return of.map((l) => (
    <span key={l} className={s.line}>
      <span>{l}</span>
    </span>
  ));
}

function Call({ brand, onBrand, onState }: { brand: string; onBrand: (v: string) => void; onState: (s: CallState) => void }) {
  const { state, setState, text, send } = useCallBack({ version: "b", wait: 1400, onState });
  if (state === "sent" || state === "chat")
    return (
      <div role="status" className={s.done}>
        <p className={s.lede}>{state === "sent" ? "Got it. We’ll get back to you within a working day." : "One tap left. Your message is written, just send it."}</p>
        {state === "chat" && (
          <a href={whatsapp(text)} target="_blank" rel="noopener" className={s.main}>
            Send on WhatsApp <span aria-hidden="true">↗</span>
          </a>
        )}
        <p className={s.small}>
          {state === "chat" && <a href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent("Get a call back")}&body=${encodeURIComponent(text)}`}>Email it instead</a>}
          <button type="button" onClick={() => setState("ask")}>
            Change details
          </button>
        </p>
      </div>
    );
  return (
    <form className={s.form} onSubmit={(e) => e.preventDefault()}>
      <label>
        <span>Phone or email</span>
        <input id="reach" name="reach" required maxLength={120} autoComplete="email" placeholder="+91 98765 43210" onInput={(e) => e.currentTarget.setCustomValidity("")} />
      </label>
      <label>
        <span>Brand (optional)</span>
        <input name="brand" maxLength={18} autoComplete="organization" placeholder="Your brand" value={brand} onChange={(e) => onBrand(e.target.value)} />
      </label>
      <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
      <div className={s.row}>
        <button
          type="submit"
          className={s.main}
          disabled={state === "sending"}
          onClick={(e) => {
            e.preventDefault();
            if (e.currentTarget.form) void send(e.currentTarget.form);
          }}
        >
          {state === "sending" ? "Sending" : "Get a call back"} <span aria-hidden="true">↗</span>
        </button>
        <a href={whatsapp(HI)} target="_blank" rel="noopener" className={s.side}>
          <WhatsAppMark className={s.wa} /> WhatsApp us
        </a>
      </div>
    </form>
  );
}

const VIEWS: Record<string, Partial<Engine["look"]>> = {
  wide: { free: true, az: -0.62, pol: 70, near: 1.5, up: 0.1 },
  medium: { free: true, az: -0.5, pol: 72, near: 0.92, up: 0 },
  close: { free: true, az: -0.42, pol: 80, near: 0.3, up: 0.02 },
};
const DIALS = [["samples", 16, 512, 16], ["aperture", 0, 3, 0.05], ["light", 0, 2, 0.05], ["fuzz", 0, 1, 0.05], ["exposure", 0.4, 2, 0.05]] as const;
/** ?look: turn the set round, stop it, change the lens and the lamps. */
function Bench({ of }: { of: Engine }) {
  const [look, set] = useState({ ...of.look }), [open, setOpen] = useState(true);
  const change = (v: Partial<Engine["look"]>) => {
    Object.assign(of.look, v);
    of.touch();
    set({ ...of.look });
  };
  return (
    <aside className={s.bench} aria-label="Workbench">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
        Workbench <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <>
          <p>
            <button type="button" onClick={() => change({ play: !look.play })}>{look.play ? "Pause" : "Play"}</button>
            {Object.keys(VIEWS).map((k) => (
              <button type="button" key={k} onClick={() => change(VIEWS[k])}>
                {k}
              </button>
            ))}
          </p>
          {DIALS.map(([k, min, max, step]) => (
            <label key={k}>
              <span>
                {{ samples: "Samples", aperture: "Aperture", light: "Light size", fuzz: "Fuzz", exposure: "Exposure" }[k]} <b>{look[k]}</b>
              </span>
              <input type="range" min={min} max={max} step={step} value={look[k]} onChange={(e) => change({ [k]: +e.target.value })} />
            </label>
          ))}
          <small>Drag to turn, wheel to move closer.</small>
        </>
      )}
    </aside>
  );
}

export function Pack() {
  const track = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), engine = useRef<Engine | null>(null);
  const [at, setAt] = useState(0), [shown, setShown] = useState(true), [ready, setReady] = useState(false), [flat, setFlat] = useState(false), [brand, setBrand] = useState(""), [panel, setPanel] = useState<Engine | null>(null);
  const still = useSyncExternalStore(watchStill, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

  useEffect(() => {
    const el = track.current!, cv = canvas.current!;
    let gone = false, pack: Engine | null = null, x = 0, y = 0, down = -1;
    const read = () => {
      const f = Math.min(1, Math.max(0, (scrollY - el.offsetTop) / Math.max(1, el.offsetHeight - innerHeight))) * (STOPS.length - 1);
      const i = Math.min(STOPS.length - 2, Math.floor(f)), u = Math.min(1, Math.max(0, (f - i - REST) / (1 - REST * 2)));
      const p = i + u;
      setAt(Math.round(p));
      setShown(Math.abs(p - Math.round(p)) < 0.1);
      return p;
    };
    const scroll = () => {
      const p = read();
      pack?.setProgress(p);
    };
    const size = () => {
      pack?.resize();
      scroll();
    };
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      pack?.point(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
      if (down === e.pointerId) {
        pack?.drag(e.clientX - x, e.clientY - y);
        x = e.clientX;
        y = e.clientY;
      }
    };
    const press = (e: PointerEvent) => {
      if (e.pointerType === "mouse") cv.setPointerCapture(e.pointerId);
      down = e.pointerId;
      x = e.clientX;
      y = e.clientY;
      pack?.grab(true);
    };
    const lift = () => {
      down = -1;
      pack?.grab(false);
    };
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", size);
    addEventListener("pointermove", move, { passive: true });
    cv.addEventListener("pointerdown", press);
    addEventListener("pointerup", lift);
    addEventListener("pointercancel", lift);
    read();
    const wheel = (e: WheelEvent) => {
      if (!pack?.look.free) return;
      e.preventDefault();
      pack.zoom(e.deltaY);
    };
    cv.addEventListener("wheel", wheel, { passive: false });
    const ask = new URLSearchParams(location.search), shot = ask.get("shot"); // ?shot=stop,seconds,takes draws one exact frame
    void (async () => {
      try {
        if (!canDraw()) return setFlat(true);
        const { Pack: P } = await import("./engine/pack");
        if (gone) return;
        pack = new P({ canvas: cv, base: "/pack/", still, onSlow: insist() ? undefined : () => { pack?.dispose(); pack = engine.current = null; setFlat(true); } });
        await pack.load();
        if (gone) return pack.dispose();
        engine.current = pack;
        if (ask.has("bake")) await pack.bake();
        else if (shot) {
          const [a, b = 0, n = 64] = shot.split(",").map(Number), v = VIEWS[ask.get("view") ?? ""];
          if (v) Object.assign(pack.look, v);
          await pack.draw(a, b, n);
        } else {
          if (ask.has("look")) {
            Object.assign(pack.look, VIEWS.medium);
            setPanel(pack);
            if (scrollY < 10) scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) / 5, behavior: "instant" });
          }
          pack.jump(read());
          pack.start();
        }
        setReady(true);
      } catch {
        if (!gone) setFlat(true); // no WebGL here: the pictures below tell it instead
      }
    })();
    return () => {
      gone = true;
      removeEventListener("scroll", scroll);
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
      cv.removeEventListener("pointerdown", press);
      cv.removeEventListener("wheel", wheel);
      removeEventListener("pointerup", lift);
      removeEventListener("pointercancel", lift);
      engine.current = null;
      pack?.dispose();
    };
  }, [still]);

  const go = useCallback(
    (i: number, focus?: boolean) => {
      const el = track.current!;
      scrollTo({ top: el.offsetTop + ((el.offsetHeight - innerHeight) * i) / (STOPS.length - 1), behavior: still ? "auto" : "smooth" });
      if (focus) setTimeout(() => document.getElementById("reach")?.focus({ preventScroll: true }), still ? 50 : 1400);
    },
    [still],
  );
  const name = (v: string) => {
    setBrand(v);
    engine.current?.setName(v);
  };
  const jump = (i: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById("menu")?.hidePopover?.();
    go(i, i === 5);
  };
  const on = (i: number) => ({ "data-on": shown && !panel && at === i, inert: !(shown && !panel && at === i) });

  return (
    <div className={s.page}>
      <a href="#call" className={s.skip} onClick={jump(5)}>
        Skip to the form
      </a>
      <section ref={track} className={s.story} data-ready={ready} aria-label="From one phone to your brand">
        {IDS.map((id, i) => (
          <i key={id} id={id} className={s.anchor} style={{ top: `calc((100% - 100svh) * ${i / (STOPS.length - 1)})` }} />
        ))}
        <main className={s.room}>
          <canvas ref={canvas} className={s.canvas} aria-hidden="true" onMouseDown={(e) => e.preventDefault()} />
          {flat && (
            <picture>
              <source media="(max-width: 900px) and (max-aspect-ratio: 6/5)" srcSet={`/pack/stop-${at}-tall.webp`} />
              <img src={`/pack/stop-${at}.webp`} alt="" className={s.flat} />
            </picture>
          )}
          {!ready && !flat && <p className={s.wait}>UNPACKING THE FACTORY</p>}

          {panel && <Bench of={panel} />}
          <header className={s.header}>
            <a href="#phone" onClick={jump(0)} className={s.mark} aria-label="Content Factory, back to the start">
              <Logo title="" />
            </a>
            <span className={s.note}>WE BUILD AND RUN YOUR PAGES</span>
            <div className={s.tools}>
              <VersionSwitch on="b" />
              <button type="button" popoverTarget="menu" className={s.toggle}>
                Menu <span aria-hidden="true">+</span>
              </button>
            </div>
            <div id="menu" popover="auto" className={s.menu}>
              {STOPS.slice(1, 5).map((l, i) => (
                <a key={l} href={`#${IDS[i + 1]}`} onClick={jump(i + 1)}>
                  {["Your niche", "The network", "Run for you", "Your brand"][i]}
                </a>
              ))}
              <a href="#call" onClick={jump(5)}>
                Get a call back
              </a>
              <a href={whatsapp(HI)} target="_blank" rel="noopener">
                WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </div>
          </header>

          <div className={s.words} {...on(0)}>
            <h1>
              <Lines of={["Content is a", "compute problem."]} />
            </h1>
            <p className={s.lede}>So we treat it like one. We build a network of pages around your brand, and more people get curious than one page could ever reach.</p>
            <div className={s.row}>
              <a href="#call" onClick={jump(5)} className={s.main}>
                Get a call back <span aria-hidden="true">↗</span>
              </a>
              <a href="#factory" onClick={jump(1)} className={s.side}>
                See how it works <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <div className={s.words} {...on(1)}>
            <h2>
              <Lines of={["We find your niche", "and build the page."]} />
            </h2>
            <p className={s.lede}>What you sell, what you show, the brand you’re building: the page gives people reasons to trust it. We make the posts and run it for you.</p>
          </div>
          <div className={s.words} {...on(2)}>
            <h2>
              <Lines of={["Then a whole", "network of them."]} />
            </h2>
            <p className={s.lede}>It runs like an RL lab. Every post is a test. What people stop for, we make more of. What they skip, we drop. Each round teaches the next.</p>
          </div>
          <div className={s.words} {...on(3)}>
            <h2>
              <Lines of={["All of it,", "run for you."]} />
            </h2>
            <p className={s.lede}>The niche, the pages, the posts, the testing. It comes as one box, with nothing for you to hire or look after.</p>
          </div>
          <div className={s.words} {...on(4)}>
            <h2>
              <Lines of={["People get curious", "about your brand."]} />
            </h2>
            <label className={s.type}>
              <span>Try it. Type your brand.</span>
              <input value={brand} onChange={(e) => name(e.target.value)} maxLength={18} placeholder="Your brand" autoComplete="off" spellCheck={false} />
            </label>
          </div>
          <div className={s.words} {...on(5)}>
            <h2>
              <Lines of={["Pick up.", "It’s for you."]} />
            </h2>
            <p className={s.lede}>Leave a number or an email. We’ll get back to you within a working day to talk about your niche.</p>
            <Call brand={brand} onBrand={name} onState={(st) => engine.current?.setMode(st === "ask" ? "ringing" : st)} />
          </div>

          <footer className={s.foot}>
            <Logo className={s.big} title="" />
            <p>
              A network of pages for your brand.
              <span>Starting with one phone.</span>
            </p>
            <div className={s.end}>
              <a href="#call" onClick={jump(5)} className={s.touch}>
                GET IN TOUCH <span aria-hidden="true">↗</span>
              </a>
              <nav aria-label="Steps">
                {STOPS.map((l, i) => (
                  <a key={l} href={`#${IDS[i]}`} onClick={jump(i)} aria-current={at === i ? "step" : undefined}>
                    {l}
                  </a>
                ))}
              </nav>
            </div>
          </footer>
        </main>
      </section>
    </div>
  );
}
