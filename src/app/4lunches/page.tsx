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
    id: "humans", k: "-a", c: "var(--pink)", tone: "-pink", pos: { "--t": "70%", "--r": "var(--gs12)", "--t2": "70%", "--r2": "20px", "--mt": "70%", "--mt2": "72%" },
    h: "Humans have the last word.", p: "Researchers write the questions and watch the evals. Then they sign off the story. No agent works alone.", cta: "How we check", href: "#checks",
  },
];

/* The cast along the ribbon: [file, desktop top/side/width, aspect, z, phone top/side/width]. */
const CAST: { src: string; v: Record<string, string | number> }[] = [
  { src: "carrier", v: { "--t": "10%", "--l": "-3.2%", "--w": "43%", "--a": "1000/1225", "--z": 10, "--mt": "2.8%", "--ml": "-16%", "--mw": "68%" } },
  { src: "swarm", v: { "--t": "19%", "--r": "5%", "--w": "45%", "--a": "1153/1188", "--z": 10, "--mt": "18.4%", "--mr": "-6.5%", "--mw": "72%" } },
  { src: "conductor", v: { "--t": "32%", "--r": "-5%", "--w": "40%", "--a": "1000/1151", "--z": 3, "--mt": "35.5%", "--mr": "-15.5%", "--mw": "68%" } },
  { src: "talker", v: { "--t": "33.4%", "--l": "14%", "--w": "30%", "--a": "808/738", "--z": 10, "--mt": "38%", "--ml": "-7%", "--mw": "56%" } },
  { src: "listener", v: { "--t": "35.5%", "--l": "-2%", "--w": "30%", "--a": "1/1", "--z": 1, "--mt": "41.5%", "--ml": "-4%", "--mw": "54%" } },
  { src: "laptop", v: { "--t": "45.35%", "--l": "1%", "--w": "28%", "--a": "1/1", "--z": 2, "--mt": "55.5%", "--ml": "-3%", "--mw": "72%" } },
  { src: "researcher", v: { "--t": "53%", "--r": "0%", "--w": "34%", "--a": "1000/1271", "--z": 1, "--mt": "61%", "--mr": "0%", "--mw": "68%" } },
  { src: "waiter", v: { "--t": "63%", "--l": "-3.5%", "--w": "56.5%", "--a": "1789/1438", "--z": 1, "--mt": "81%", "--mr": "-5%", "--mw": "100%" } },
];

/* Small drawings: [art, desktop top, side, width, z, speed | drift, phone top/side/width or null to hide]. */
type Prop = { a: string; t: string; l?: string; r?: string; w: string; z?: number; s?: number; d?: string; m?: [string, string, string, string] };
const SCATTER: Prop[] = [
  { a: "clock", t: "5%", l: "13%", w: "10%", s: 0.05 },
  { a: "folder", t: "22%", l: "40%", w: "12%", s: 0.02, m: ["20%", "l", "16%", "20%"] },
  { a: "blobs", t: "15%", l: "19%", w: "25%", m: ["17%", "l", "-18%", "42%"] },
  { a: "plane", t: "11%", l: "31%", w: "6%", z: 10, d: "-10,10,-10,60,-10,10", m: ["4.5%", "l", "50%", "12%"] },
  { a: "plane", t: "19%", l: "46%", w: "8%", d: "-30,40,-40,40,10,-10", m: ["8.5%", "r", "1%", "16%"] },
  { a: "sheet", t: "20%", l: "32%", w: "10%", s: 0.05, m: ["19%", "l", "2%", "18%"] },
  { a: "tall", t: "26%", r: "9%", w: "38%", z: 2, s: 0.15 },
  { a: "bubbleGreen", t: "34%", l: "9%", w: "6%", s: 0.05, m: ["36.5%", "l", "16%", "12%"] },
  { a: "bubbleRed", t: "38%", l: "48%", w: "6.5%", s: 0.08, m: ["40%", "l", "46%", "14%"] },
  { a: "bubblePink", t: "42%", l: "52%", w: "6.5%", s: 0.15, m: ["43%", "l", "52%", "13.5%"] },
  { a: "cloud", t: "42%", l: "28%", w: "12%", m: ["45%", "r", "10%", "25%"] },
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
  { stat: "Real", text: "Panel fraud, bot and duplicate checks on every respondent.", icon: "person", v: { "--bg": "#fff", "--fg": "var(--blue)", "--icb": "var(--blue)", "--icf": "#fff", "--rot": "-10deg" } },
  { stat: "Traced", text: "Every claim links to its quote, clip or data cut.", icon: "quote", v: { "--bg": "var(--green)", "--fg": "#fff", "--icb": "#fff", "--icf": "var(--green)", "--rot": "10deg" } },
  { stat: "Signed", text: "A researcher signs off before anything reaches you.", icon: "check", v: { "--bg": "var(--red)", "--fg": "#fff", "--icb": "#fff", "--icf": "var(--red)", "--rot": "-10deg" } },
];

const POSTS = [
  { k: "-one", img: "post-1", title: "Why better questions beat bigger samples", tags: ["Guide", "Methods"] },
  { k: "-two", img: "post-2", title: "How a voice agent probes like a moderator", tags: ["Voice"] },
  { k: "", img: "post-3", title: "Reading brand lift against norms", tags: ["Brand", "Evals"] },
  { k: "", img: "post-4", title: "Where people stay in the loop, and why", tags: ["Humans", "Agents"] },
];

const RAILS: { speed: string; items: string[] }[] = [
  { speed: "0.35,1", items: ["In-depth interviews", "Focus groups", "Diary studies", "Ethnography", "Concept tests", "Ad pre-tests", "Pack tests", "Taste tests"] },
  { speed: "0.35,-1", items: ["Brand tracking", "Brand lift", "Mental availability", "Brand equity", "Conjoint pricing", "MaxDiff", "Segmentation", "Shopper journeys"] },
  { speed: "0.6,1", items: ["Panel plus big data", "Weighting to census", "Significance testing", "Marketing mix models", "Incrementality", "Reach and frequency", "Implicit response time", "Social listening"] },
];
const DOTS = ["var(--red)", "var(--blue)", "var(--green)", "var(--yellow)", "var(--pink)", "var(--ink)"];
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
        <svg viewBox="0 0 34 34">
          <circle cx="9" cy="9" r="7" fill="#ff705d" />
          <circle cx="25" cy="9" r="7" fill="#f5e211" />
          <circle cx="9" cy="25" r="7" fill="#2ba0ff" />
          <circle cx="25" cy="25" r="7" fill="#ebc1ff" />
        </svg>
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
                  <div className="rig_canvas">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/4lunches/hero.webp" alt="" />
                    <svg className="rig_stub" viewBox="0 0 900 260"><path d="M30 220C20 140 120 70 260 80C380 20 560 20 660 80C800 70 890 140 870 220C840 330 640 340 450 340C260 340 50 330 30 220z" /></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pw">
            <div className="ribbon" data-ribbon aria-hidden="true">
              <svg className="-d" viewBox="0 0 1944.2 6151.5" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="fl-shade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#8ED462" /><stop offset=".3" stopColor="#378e43" />
                    <stop offset=".7" stopColor="#439745" /><stop offset="1" stopColor="#8ED462" />
                  </linearGradient>
                </defs>
                <path data-s="main" pathLength={1} strokeDasharray="1 2" strokeWidth="500"
                  d="M1085 250C700 250 330 420 330 820C330 1250 1500 1200 1560 1750C1620 2300 900 2250 620 2500C400 2700 420 3100 700 3318" />
                <path data-s="shade" strokeWidth="500" style={{ stroke: "url(#fl-shade)", opacity: 0 }}
                  d="M1250 2200C1000 2330 780 2360 620 2500C540 2570 500 2660 490 2760" />
                <path data-s="second" pathLength={1} strokeDasharray="1 2" strokeWidth="500"
                  d="M679 2510C1100 2400 1650 2700 1600 3300C1550 3900 500 3900 450 4500C400 5100 900 5400 972 6000" />
              </svg>
              <svg className="-m" viewBox="0 0 847.9 4471" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="fl-shade-m" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#8ED462" /><stop offset=".3" stopColor="#368D32" />
                    <stop offset=".7" stopColor="#439739" /><stop offset="1" stopColor="#8ED462" />
                  </linearGradient>
                </defs>
                <path data-s="m-main" pathLength={1} strokeDasharray="1 2" strokeWidth="250"
                  d="M500 130C300 130 240 400 290 700C340 1000 570 1100 550 1500C530 1900 250 2000 260 2400C270 2800 550 2900 530 3300" />
                <path data-s="m-shade" strokeWidth="250" style={{ stroke: "url(#fl-shade-m)", opacity: 0 }}
                  d="M545 3000C550 3100 540 3200 530 3300" />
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
              <div key={c.src} className="abs ch" data-fade aria-hidden="true" style={css(c.v)}>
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
              {[
                { src: "scout", v: { "--b": "2%", "--r": "-8.5%", "--w": "60%", "--a": "1789/1438", "--mb": "2%", "--mr": "-16%", "--mw": "73%" } },
                { src: "rider", v: { "--b": "5%", "--l": "22%", "--w": "54%", "--a": "1694/1594", "--mb": "8%", "--ml": "16%", "--mw": "70%" } },
                { src: "spinner", v: { "--b": "10%", "--l": "-5%", "--w": "44%", "--a": "1/1", "--mb": "4%", "--ml": "-15%", "--mw": "58%" } },
              ].map((c) => (
                <div key={c.src} className="abs ch" data-fade style={css({ ...c.v, "--z": 10, "--t": "auto", "--mt": "auto" })}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/4lunches/${c.src}.webp`} alt="" loading="lazy" />
                </div>
              ))}
              <div className="hill -mid" data-speed="-0.075"><HillMid /></div>
              <div className="hill -front"><HillFront /></div>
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
                <img src="/4lunches/popup.webp" alt="" loading="lazy" />
              </div>
            </div>
          </div>
        </section>

        <section className="photo" aria-label="Two people talking over lunch">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/4lunches/photo.jpg" alt="" loading="lazy" data-speed="-0.1" />
          <svg viewBox="0 0 1512 563" data-speed="-0.05" aria-hidden="true">
            <path id="fl-ring" d="M-60 330C200 60 1100 -10 1580 210" fill="none" stroke="#f5e211" strokeWidth="44" />
            <text dy="10"><textPath href="#fl-ring" startOffset="12%">Good work starts</textPath></text>
            <text dy="10"><textPath href="#fl-ring" startOffset="62%">with better questions</textPath></text>
          </svg>
          <svg className="-front" viewBox="0 0 1512 563" data-speed="-0.05" aria-hidden="true">
            <defs>
              <linearGradient id="fl-ring-g" x1="0" x2="1">
                <stop offset="0" stopColor="#cebd22" /><stop offset=".4" stopColor="#e4d218" /><stop offset="1" stopColor="#f5e211" />
              </linearGradient>
            </defs>
            <path d="M720 610C1000 560 1400 420 1580 210" fill="none" stroke="url(#fl-ring-g)" strokeWidth="44" />
          </svg>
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
                  <div className="post_img">
                    <div className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/4lunches/${p.img}.jpg`} alt="" loading="lazy" />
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
                <Btn href="#ask" tone="-on-yellow">Get in touch</Btn>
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
                    <span className="seats" aria-hidden="true">
                      <i style={{ background: "#ff705d" }} />
                      <i style={{ background: "#2c2e2a" }} />
                      <i style={{ background: "#2ba0ff" }} />
                      <i style={{ background: "#8ed462" }} />
                      <i className="fifth" />
                    </span>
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
