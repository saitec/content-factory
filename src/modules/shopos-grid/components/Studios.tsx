"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef } from "react";

import { content, studios } from "../content";
import { Crosses, Mosaic } from "./Decor";

/** How far a covered card shrinks, and how hard the cards lean and squash with scroll speed. */
const COVER = 0.06;
const LEAN = { per: 0.045, max: 3.5 };
const SQUASH = { per: 0.0016, max: 0.07 };

/**
 * The studios as a stack of rich cards on the page's ruled grid: each card has the studio's
 * picture on one side and the studio on the other. Every scroll brings the next card up over the
 * last; each pops in as it arrives, the one it covers settles back, and while the page moves
 * they lean and squash with its speed, then spring straight when it stops.
 */
export function Studios() {
  const t = content.studios;
  const stack = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = stack.current;
    if (!list) return;
    const cards = [...list.querySelectorAll<HTMLElement>(".sgs-card")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Each card pops in once, as its top comes up into the screen.
    const pop = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          pop.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -18% 0px" },
    );
    cards.forEach((c) => pop.observe(c));
    if (still) return () => pop.disconnect();

    // Only run the frame loop while the stack is on screen.
    let raf = 0;
    let last = window.scrollY;
    let speed = 0;
    const frame = () => {
      const y = window.scrollY;
      speed += (y - last - speed) * 0.18;
      last = y;
      const lean = Math.max(-LEAN.max, Math.min(LEAN.max, speed * LEAN.per));
      const squash = Math.min(SQUASH.max, Math.abs(speed) * SQUASH.per);
      const rects = cards.map((c) => c.getBoundingClientRect());
      cards.forEach((c, i) => {
        // How far the next card has come up over this one, 0 to 1.
        const next = rects[i + 1];
        const covered = next
          ? Math.max(
              0,
              Math.min(1, (rects[i].bottom - next.top) / rects[i].height),
            )
          : 0;
        c.style.setProperty("--covered", covered.toFixed(3));
        c.style.transform = `scale(${1 - covered * COVER}) skewY(${lean.toFixed(2)}deg) scaleY(${(1 - squash).toFixed(3)})`;
      });
      raf = requestAnimationFrame(frame);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = window.scrollY;
        raf = requestAnimationFrame(frame);
      }
    });
    seen.observe(list);
    return () => {
      pop.disconnect();
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="sgs" id="studios">
      <header className="sg-box sgs-head">
        <Crosses />
        <p className="sg-eyebrow">{t.label}</p>
        <h2 className="sgs-title">
          {t.title}
          <sup>{studios.length}</sup>
        </h2>
        <p className="sgs-text">{t.text}</p>
      </header>
      <ol className="sgs-stack" ref={stack}>
        {studios.map((s, i) => (
          <li
            key={s.id}
            className="sgs-card"
            style={{ "--i": i } as CSSProperties}
          >
            <article className="sgs-card-in">
              <Crosses />
              <div
                className="sgs-pic sg-grain"
                style={
                  { "--g1": s.glow[0], "--g2": s.glow[1] } as CSSProperties
                }
              >
                <span className="sgs-poster">
                  {s.video ? (
                    <video
                      poster={s.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                    >
                      <source src={s.video.webm} type="video/webm" />
                      <source src={s.video.mp4} type="video/mp4" />
                    </video>
                  ) : (
                    <Image
                      src={s.poster}
                      alt={s.name}
                      width={1600}
                      height={1000}
                      sizes="(max-width: 820px) 90vw, 50vw"
                    />
                  )}
                </span>
              </div>
              <div className="sgs-about">
                <p className="sgs-meta">
                  <span>
                    {String(i + 1).padStart(2, "0")} /{" "}
                    {String(studios.length).padStart(2, "0")}
                  </span>
                  <span>{s.meta}</span>
                </p>
                <h3 className="sgs-name">{s.name}</h3>
                <p className="sgs-line">{s.line}</p>
                <p className="sgs-detail">{s.detail}</p>
                <Mosaic
                  className="sgs-mosaic"
                  seed={i * 7 + 3}
                  cols={14}
                  rows={3}
                  cell={10}
                  density={0.4}
                />
                {s.link ? (
                  <a
                    className="sg-btn sg-btn-line sgs-visit"
                    href={s.link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t.visit}
                  </a>
                ) : (
                  <span className="sgs-soon">{t.soon}</span>
                )}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
