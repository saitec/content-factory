import type { CSSProperties, ReactNode } from "react";
import { ShopOSEgg } from "@/components/site/shopos-egg";
import { Arrow, Cloud, HillBack, HillFront, HillMid, ICONS, PROPS } from "./_components/art";
import { AskForm } from "./_components/ask-form";
import { Fx } from "./_components/fx";
import { Header } from "./_components/header";

const css = (vars: Record<string, string | number | undefined>) => vars as CSSProperties;

function Btn({ href, children, tone = "" }: { href: string; children: ReactNode; tone?: string }) {
  return (
    <a className={`btn ${tone}`} href={href}>
      <span className="btn_i -h"><Arrow /></span>
      <span className="btn_l">{children}</span>
      <span className="btn_i"><Arrow /></span>
    </a>
  );
}

/* The four stops along the ribbon. t/l/r: wide desktop; t2/l2/r2: narrow desktop; mt/mt2: phone/tablet. */
const TILES = [
  {
    id: "services", k: "-a", c: "var(--red)", tone: "-red", pos: { "--t": "11%", "--r": "var(--gs12)", "--t2": "9%", "--r2": "20px", "--mt": "10%", "--mt2": "11%" },
    h: "We own the outcome.", p: "You brief us once. We design, recruit, field and report. You get answers, not another project.", cta: "Get in touch", href: "#lunch",
  },
  {
    id: "agents", k: "-b", c: "var(--yellow)", tone: "-yellow", pos: { "--t": "25%", "--l": "var(--gs12)", "--t2": "22%", "--l2": "20px", "--mt": "25.5%", "--mt2": "26.5%" },
    h: "A swarm on every brief.", p: "Agents recruit, interview, probe and code at once. Panel and big data sit side by side. Weeks of fieldwork fit into days.", cta: "See the checks", href: "#checks",
  },
  {
    id: "voice", k: "-b -three", c: "var(--blue)", tone: "-blue", pos: { "--t": "45%", "--l": "var(--gs52)", "--t2": "44%", "--l2": "var(--gs52)", "--mt": "45.5%", "--mt2": "47%" },
    h: "We listen in their language.", p: "Voice interviews in the language people think in. Agents probe live, the way a moderator would. Every quote links to the tape.", cta: "See the methods", href: "#methods",
  },
  {
    id: "humans", k: "-a", c: "var(--hot)", tone: "-pink", pos: { "--t": "70%", "--r": "var(--gs12)", "--t2": "70%", "--r2": "20px", "--mt": "70%", "--mt2": "72%" },
    h: "Humans have the last word.", p: "Researchers write the questions and watch the evals. Then they sign off the story. No agent works alone.", cta: "How we check", href: "#checks",
  },
];

/* The flat pictures along the ribbon, each whole and clear of the page's edges:
   [file, desktop top/side/width, aspect, phone top/side/width]. */
const CAST: { src: string; v: Record<string, string | number> }[] = [
  { src: "lunchbox", v: { "--t": "9.5%", "--l": "7%", "--w": "31%", "--a": "814/911", "--mt": "3.5%", "--ml": "14%", "--mw": "56%" } },
  { src: "bees", v: { "--t": "22.5%", "--r": "6%", "--w": "34%", "--a": "851/892", "--mt": "18.6%", "--mr": "12%", "--mw": "60%" } },
  { src: "phone", v: { "--t": "36%", "--l": "9%", "--w": "31%", "--a": "946/801", "--mt": "36.5%", "--ml": "8%", "--mw": "62%" } },
  { src: "noodles", v: { "--t": "34%", "--r": "8%", "--w": "25%", "--a": "773/922", "--mt": "58%", "--mr": "12%", "--mw": "52%" } },
  { src: "mic", v: { "--t": "46%", "--l": "7%", "--w": "23%", "--a": "789/887", "--mt": "0", "--ml": "0", "--mw": "0" } },
  { src: "lens", v: { "--t": "57%", "--r": "9%", "--w": "28%", "--a": "811/828", "--mt": "0", "--mr": "0", "--mw": "0" } },
  { src: "clipboard", v: { "--t": "69.5%", "--l": "8%", "--w": "33%", "--a": "871/837", "--mt": "64%", "--ml": "10%", "--mw": "60%" } },
];

/* Small drawings: [art, desktop top, side, width, z, speed | drift, phone top/side/width or null to hide]. */
type Prop = { a: string; t: string; l?: string; r?: string; w: string; z?: number; s?: number; d?: string; m?: [string, string, string, string] };
const SCATTER: Prop[] = [
  { a: "clock", t: "5%", l: "13%", w: "10%", s: 0.05 },
  { a: "folder", t: "22%", l: "40%", w: "12%", s: 0.02 },
  { a: "blobs", t: "15%", l: "19%", w: "25%" },
  { a: "plane", t: "11%", l: "31%", w: "6%", z: 10, d: "-10,10,-10,60,-10,10", m: ["4.5%", "l", "50%", "12%"] },
  { a: "plane", t: "19%", l: "46%", w: "8%", d: "-30,40,-40,40,10,-10", m: ["8.5%", "r", "1%", "16%"] },
  { a: "sheet", t: "20%", l: "32%", w: "10%", s: 0.05 },
  { a: "bubbleHot", t: "34%", l: "9%", w: "6%", s: 0.05, m: ["36.5%", "l", "16%", "12%"] },
  { a: "bubbleRed", t: "38%", l: "48%", w: "6.5%", s: 0.08 },
  { a: "bubblePink", t: "42%", l: "52%", w: "6.5%", s: 0.15, m: ["43%", "l", "52%", "13.5%"] },
  { a: "cloud", t: "42%", l: "28%", w: "12%" },
  { a: "ball", t: "66%", r: "18%", w: "3%", s: 0.15, m: ["78%", "r", "28%", "9%"] },
  { a: "cloud2", t: "76%", r: "62%", w: "12%", m: ["87.75%", "r", "18%", "27%"] },
];

const CLOUDS = [
  { w: "33%", top: "0%", right: "20%", s: 200, e: -200 },
  { w: "10%", top: "20%", left: "18%", s: 300, e: -300 },
  { w: "18%", top: "30%", left: "-6%", s: 300, e: -100 },
  { w: "8%", top: "46%", right: "-2%", s: 100, e: -300 },
  { w: "5%", top: "49%", left: "23%", s: 200, e: -200 },
];

const CHECKS = [
  { stat: "Real", text: "Panel fraud, bot and duplicate checks on every respondent.", icon: "person", v: { "--bg": "#fff", "--fg": "var(--ink)", "--icb": "var(--blue)", "--icf": "#fff", "--rot": "-10deg" } },
  { stat: "Traced", text: "Every claim links to its quote, clip or data cut.", icon: "quote", v: { "--bg": "var(--yellow)", "--fg": "var(--ink)", "--icb": "#fff", "--icf": "var(--ink)", "--rot": "10deg" } },
  { stat: "Signed", text: "A researcher signs off before anything reaches you.", icon: "check", v: { "--bg": "var(--main)", "--fg": "var(--ink)", "--icb": "#fff", "--icf": "var(--ink)", "--rot": "-10deg" } },
];

const POSTS = [
  { k: "-one", img: "scale", c: "var(--main)", title: "Why better questions beat bigger samples", tags: ["Guide", "Methods"] },
  { k: "-two", img: "record", c: "var(--blue)", title: "How a voice agent probes like a moderator", tags: ["Voice"] },
  { k: "", img: "macarons", c: "var(--cream)", title: "Reading brand lift against norms", tags: ["Brand", "Evals"] },
  { k: "", img: "roundtable", c: "var(--hot)", title: "Where people stay in the loop, and why", tags: ["Humans", "Agents"] },
];

const RAILS: { speed: string; items: string[] }[] = [
  { speed: "0.35,1", items: ["In-depth interviews", "Focus groups", "Diary studies", "Ethnography", "Concept tests", "Ad pre-tests", "Pack tests", "Taste tests"] },
  { speed: "0.35,-1", items: ["Brand tracking", "Brand lift", "Mental availability", "Brand equity", "Conjoint pricing", "MaxDiff", "Segmentation", "Shopper journeys"] },
  { speed: "0.6,1", items: ["Panel plus big data", "Weighting to census", "Significance testing", "Marketing mix models", "Incrementality", "Reach and frequency", "Implicit response time", "Social listening"] },
];
const DOTS = ["var(--red)", "var(--blue)", "var(--hot)", "var(--yellow)", "var(--ink)"];
const SHAPES = ["50%", "0", "50% 50% 0 0", "30%"];

const HeroText = () => (
  <div className="hero_box">
    <div className="hero_text">
      <h1 className="rise" style={css({ "--d": ".2s" })}>Good work starts with better questions.</h1>
      <p className="h-xs rise" style={css({ "--d": ".1s" })}>We run it end to end. We own the outcome.</p>
    </div>
  </div>
);

export default function FourLunches() {
  return (
    <>
      <Fx />
      <div className="pre" aria-hidden="true">
        <span className="logo">4Lunches</span>
      </div>
      <Header />

      <main id="top">
        <section className="hero" data-p="exit">
          <div className="hero_pin"><HeroText /></div>
        </section>

        <section className="tl">
          <div className="intro" data-p="enter">
            <div className="wrap">
              <div className="cols">
                <div className="inner">
                  <div className="intro_text">
                    <p>
                      4Lunches runs your research from brief to boardroom. Agents do the legwork. People answer in their own
                      voice. Researchers check the work before you see it.
                    </p>
                    <Btn href="#lunch">Get in touch</Btn>
                  </div>
                  <div className="intro_ghost" />
                </div>
              </div>
            </div>
            <div className="rig" aria-hidden="true">
              <div className="rig_pin">
                <div className="rig_art">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/4lunches/table.webp" alt="" width={942} height={608} />
                </div>
              </div>
            </div>
          </div>

          <div className="pw">
            <div className="ribbon" data-ribbon aria-hidden="true">
              <svg className="-d" viewBox="0 0 1944.2 6151.5" preserveAspectRatio="none">
                <path data-s="main" pathLength={1} strokeDasharray="1 2" strokeWidth="500"
                  d="M1085 250C700 250 330 420 330 820C330 1250 1500 1200 1560 1750C1620 2300 900 2250 620 2500C400 2700 420 3100 700 3318" />
                <path data-s="second" pathLength={1} strokeDasharray="1 2" strokeWidth="500"
                  d="M679 2510C1100 2400 1650 2700 1600 3300C1550 3900 500 3900 450 4500C400 5100 900 5400 972 6000" />
              </svg>
              <svg className="-m" viewBox="0 0 847.9 4471" preserveAspectRatio="none">
                <path data-s="m-main" pathLength={1} strokeDasharray="1 2" strokeWidth="250"
                  d="M500 130C300 130 240 400 290 700C340 1000 570 1100 550 1500C530 1900 250 2000 260 2400C270 2800 550 2900 530 3300" />
                <path data-s="m-end" pathLength={1} strokeDasharray="1 2" strokeWidth="250"
                  d="M530 3300C510 3700 290 3800 400 4350" />
              </svg>
            </div>

            {SCATTER.map((p, i) => (
              <div
                key={i}
                className="abs"
                aria-hidden="true"
                data-m-hide={p.m ? undefined : ""}
                data-speed={p.s}
                data-t={p.d}
                style={css({
                  "--t": p.t, "--w": p.w, "--z": p.z ?? 1,
                  ...(p.l ? { "--l": p.l } : { "--r": p.r ?? "0" }),
                  ...(p.m ? { "--mt": p.m[0], [p.m[1] === "l" ? "--ml" : "--mr"]: p.m[2], "--mw": p.m[3] } : {}),
                })}
              >
                {PROPS[p.a]}
              </div>
            ))}

            {CAST.map((c) => (
              <div key={c.src} className="abs ch" data-fade data-m-hide={c.v["--mw"] === "0" ? "" : undefined} aria-hidden="true" style={css({ ...c.v, "--z": 2 })}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/4lunches/${c.src}.webp`} alt="" loading="lazy" />
              </div>
            ))}

            {TILES.map((t) => (
              <article key={t.id} id={t.id} className={`tile ${t.k}`} data-speed="0.1" data-inview style={css({ ...t.pos, "--c": t.c })}>
                <div className="tile_in">
                  <span className="tile_bg -c" />
                  <span className="tile_bg -w" />
                  <div className="tile_body">
                    <h3>{t.h}</h3>
                    <p className="b-lg bal">{t.p}</p>
                    <Btn href={t.href} tone={t.tone}>{t.cta}</Btn>
                  </div>
                </div>
              </article>
            ))}

            <div className="end" data-p="cross" aria-hidden="true">
              {CLOUDS.map((c, i) => (
                <div key={i} className="cloud" style={css({ width: c.w, top: c.top, ...(c.left ? { left: c.left } : { right: c.right ?? "0" }), "--s": c.s, "--e": c.e })}>
                  <Cloud />
                </div>
              ))}
              <div className="hill -back" data-speed="-0.15"><HillBack /></div>
              <div className="hill -mid" data-speed="-0.075"><HillMid /></div>
              <div className="hill -front"><HillFront /></div>
              <div className="picnic">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/4lunches/picnic.webp" alt="" loading="lazy" />
              </div>
            </div>
          </div>
        </section>

        <section className="call" id="ready">
          <div className="wrap">
            <div className="cols">
              <div className="inner">
                <h2 className="h-2xl">Hungry for<br />answers?</h2>
                <div className="call_mid">
                  <p className="h-xs bal">Bring the question you keep coming back to. We’ll design the study and run the rest.</p>
                  <Btn href="#lunch">Get in touch</Btn>
                </div>
                <ul className="perks b-md">
                  <li>In the field in days</li>
                  <li>One team owns it</li>
                  <li>Every insight signed off</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="popup" aria-hidden="true">
            <div className="popup_pin">
              <div className="popup_box">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/4lunches/dome.webp" alt="" loading="lazy" />
              </div>
            </div>
          </div>
        </section>

        <section className="spread" aria-hidden="true">
          <svg viewBox="0 0 1512 563">
            <path id="fl-ring" d="M-60 330C200 60 1100 -10 1580 210" fill="none" stroke="var(--yellow)" strokeWidth="44" />
            <text dy="10"><textPath href="#fl-ring" startOffset="12%">Good work starts</textPath></text>
            <text dy="10"><textPath href="#fl-ring" startOffset="62%">with better questions</textPath></text>
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/4lunches/longtable.webp" alt="" loading="lazy" />
        </section>

        <section className="nums" id="checks">
          <div className="wrap">
            <div className="cols">
              <div className="inner nums_grid">
                <div className="nums_left">
                  <h2 className="h-lg">What every insight passes before you <strong className="sq">see it</strong></h2>
                  <p className="b-lg bal">Agents move fast. These checks keep them honest.</p>
                </div>
                <ul className="nums_list">
                  {CHECKS.map((c, i) => (
                    <li key={c.stat} className="num" data-p="rise" style={css({ "--i": i + 1 })}>
                      <div className="num_card" style={css(c.v)}>
                        <span className="num_ic">{ICONS[c.icon]}</span>
                        <p className="num_stat">{c.stat}</p>
                        <p className="b-lg">{c.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <div className="beige">
          <section className="posts" id="posts" aria-label="Food for thought: sample posts">
            <ul className="posts_list">
              {POSTS.map((p) => (
                <li key={p.title} className={`post ${p.k}`}>
                  <div className="post_img" style={css({ "--c": p.c })}>
                    <div className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/4lunches/${p.img}.webp`} alt="" loading="lazy" />
                  </div>
                  <h3 className="b-lg">{p.title}</h3>
                </li>
              ))}
            </ul>
          </section>

          <section className="rails" id="methods">
            <div className="wrap">
              <h2 className="h-md">Methods on the menu</h2>
            </div>
            <div className="rails_rows">
              {RAILS.map((r, ri) => (
                <div key={ri} className="rail" data-rail={r.speed}>
                  <div className="rail_track">
                    {[0, 1, 2, 3].map((copy) => (
                      <ul key={copy} className="rail_set" aria-hidden={copy > 0}>
                        {r.items.map((label, i) => (
                          <li key={label} className="chip">
                            <i style={css({ "--c": DOTS[(i + ri * 2) % DOTS.length], "--sh": SHAPES[(i + ri) % SHAPES.length], "--rt": `${((i * 45) % 90)}deg` })} />
                            {label}
                          </li>
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="foot" id="lunch">
        <div className="wrap">
          <div className="cols">
            <div className="inner foot_top">
              <div className="foot_intro">
                <p>Got a question on your mind? Tell us. We’ll take it from the top.</p>
                <Btn href="#ask">Get in touch</Btn>
              </div>
            </div>
          </div>
        </div>
        <div className="wrap">
          <div className="cols">
            <div className="inner">
              <div className="foot_bot">
                <p className="foot_big h-2xl">Let’s do<br /><span className="sq">lunch.</span></p>
                <div className="foot_ask">
                  <p>What do you keep coming back to?</p>
                  <AskForm />
                </div>
              </div>
              <div className="foot_end">
                <span>© 2026 4Lunches</span>
                <ShopOSEgg
                  lead="There’s a fifth seat at the table."
                  trigger={
                    <i className="fifth" aria-hidden="true" />
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
