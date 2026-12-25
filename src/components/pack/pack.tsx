"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/logo";
import { type CallState, useCallBack } from "@/components/site/use-call-back";
import { VersionSwitch } from "@/components/site/version-switch";
import { WhatsAppMark, whatsapp } from "@/components/site/whatsapp";
import { siteConfig } from "@/config/site";
import type { Pack as Engine } from "./engine/pack";
import s from "./pack.module.css";

const STOPS = ["Phone", "Factory", "Hundred", "Box", "Brand", "Call"];
const IDS = ["phone", "factory", "hundred", "box", "brand", "call"];
const HI = "Hi! I’d like to know more about Content Factory.";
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

export function Pack() {
  const track = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), engine = useRef<Engine | null>(null);
  const [at, setAt] = useState(0), [shown, setShown] = useState(true), [ready, setReady] = useState(false), [flat, setFlat] = useState(false), [brand, setBrand] = useState("");
  const still = useSyncExternalStore(watchStill, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

  useEffect(() => {
    const el = track.current!, cv = canvas.current!;
    let gone = false, pack: Engine | null = null, x = 0, down = -1;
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
        pack?.drag(e.clientX - x);
        x = e.clientX;
      }
    };
    const press = (e: PointerEvent) => {
      if (e.pointerType === "mouse") cv.setPointerCapture(e.pointerId);
      down = e.pointerId;
      x = e.clientX;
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
    const shot = new URLSearchParams(location.search).get("shot"); // ?shot=stop,seconds draws one exact frame
    void (async () => {
      try {
        const { Pack: P } = await import("./engine/pack");
        if (gone) return;
        pack = new P({ canvas: cv, base: "/pack/", still });
        await pack.load();
        if (gone) return pack.dispose();
        engine.current = pack;
        if (shot) {
          const [a, b = 0] = shot.split(",").map(Number);
          pack.draw(a, b);
        } else {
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
  const on = (i: number) => ({ "data-on": shown && at === i, inert: !(shown && at === i) });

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
          <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
          {flat && (
            // eslint-disable-next-line @next/next/no-img-element -- six fixed pictures that swap in place
            <img src={`/pack/stop-${at}.webp`} alt="" className={s.flat} />
          )}
          {!ready && !flat && <p className={s.wait}>UNPACKING THE FACTORY</p>}

          <header className={s.header}>
            <a href="#phone" onClick={jump(0)} className={s.mark} aria-label="Content Factory, back to the start">
              <Logo title="" />
            </a>
            <span className={s.note}>A FACTORY FOR EVERY PHONE</span>
            <div className={s.tools}>
              <VersionSwitch on="b" />
              <button type="button" popoverTarget="menu" className={s.toggle}>
                Menu <span aria-hidden="true">+</span>
              </button>
            </div>
            <div id="menu" popover="auto" className={s.menu}>
              {STOPS.slice(1, 5).map((l, i) => (
                <a key={l} href={`#${IDS[i + 1]}`} onClick={jump(i + 1)}>
                  {["The factory", "The next hundred", "The box", "Your brand"][i]}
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
              <Lines of={["You made one post.", "We make the next hundred."]} />
            </h1>
            <p className={s.lede}>Bring us your brand. We make the posts, put them out and watch how they do.</p>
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
              <Lines of={["Your phone gets", "its own factory."]} />
            </h2>
            <p className={s.lede}>One arm keeps bringing new posts. The other never stops watching how they do.</p>
          </div>
          <div className={s.words} {...on(2)}>
            <h2>
              <Lines of={["Then the", "next hundred."]} />
            </h2>
            <p className={s.lede}>More phones, more factories. As your brand grows, we add more.</p>
          </div>
          <div className={s.words} {...on(3)}>
            <h2>
              <Lines of={["All of it,", "in one box."]} />
            </h2>
            <p className={s.lede}>Nothing for you to hire, run or keep an eye on.</p>
          </div>
          <div className={s.words} {...on(4)}>
            <h2>
              <Lines of={["The box becomes", "your brand."]} />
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
            <p className={s.lede}>Leave a number or an email. We’ll get back to you within a working day.</p>
            <Call brand={brand} onBrand={name} onState={(st) => engine.current?.setMode(st === "ask" ? "ringing" : st)} />
          </div>

          <footer className={s.foot}>
            <Logo className={s.big} title="" />
            <p>
              Building a factory for your brand.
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
