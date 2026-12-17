"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { content, studios } from "../content";

/**
 * Why ShopOS, told in four steps as you scroll: the lines come in one at a time on the left (the
 * one you are on in ink, the ones before it faded), and the card beside them shows each step as
 * a glass flower in the hero's colours (a bud; the bud drawing its context in; petals gathering
 * round it; the full bloom), with the step's detail along the card's foot: the brand, its
 * context streaming past, the studios, and what comes out with sales going up. The section holds
 * still while the steps change.
 */
export function Why() {
  const t = content.why;
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const [step, setStep] = useState(0);

  // One marker per step down the tall section: the step is whichever marker crosses the middle.
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setStep(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    marks.current.forEach((m) => m && seen.observe(m));
    return () => seen.disconnect();
  }, []);

  const list = [...t.context, ...t.context];

  return (
    <section
      className="sgy"
      id="why"
      style={{ "--steps": t.steps.length } as CSSProperties}
    >
      {t.steps.map((_, i) => (
        <span
          key={i}
          className="sgy-mark"
          data-step={i}
          ref={(el) => {
            marks.current[i] = el;
          }}
          style={{ "--i": i } as CSSProperties}
          aria-hidden
        />
      ))}
      <div className="sgy-stick">
        <div className="sgy-text">
          <p className="sg-eyebrow">{t.label}</p>
          <ol className="sgy-steps">
            {t.steps.map((s, i) => (
              <li
                key={s.title}
                className="sgy-step"
                data-state={i < step ? "past" : i === step ? "now" : "next"}
              >
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="sgy-card" data-step={step} aria-hidden>
          <header className="sgy-card-head">
            <span className="sgy-strokes">
              <i />
              <i />
              <i />
            </span>
            <span>{t.card}</span>
          </header>

          {/* The flower, one stage per step: a bud, the bud drawing its context in, petals
              gathering round it, and the full bloom. */}
          {t.art.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- four stills, cross-faded by CSS
            <img
              key={src}
              className="sgy-art"
              src={src}
              alt=""
              data-on={step === i ? "" : undefined}
            />
          ))}

          {/* Along the bottom, what each step is about. 1. The brand. */}
          <div
            className="sgy-scene sgy-arrive"
            data-on={step === 0 ? "" : undefined}
          >
            <span className="sgy-brand">
              <span className="sgy-brand-mark" />
              {t.brand}
            </span>
          </div>

          {/* 2. Its context, streaming past. */}
          <div
            className="sgy-scene sgy-context"
            data-on={step === 1 ? "" : undefined}
          >
            <ul className="sgy-roll">
              {list.map(([k, v], i) => (
                <li key={i} className="sgy-pill">
                  <span
                    className="sgy-dot"
                    style={{ "--h": (i * 47) % 360 } as CSSProperties}
                  />
                  <b>{k}</b>
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. The studios, one after another. */}
          <div
            className="sgy-scene sgy-studios"
            data-on={step === 2 ? "" : undefined}
          >
            {studios.map((s, i) => (
              <span
                key={s.id}
                className="sgy-chip"
                style={{ "--i": i } as CSSProperties}
              >
                {s.wordmark ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small logos
                  <img
                    src={s.wordmark.src}
                    alt=""
                    style={{ "--r": s.wordmark.ratio } as CSSProperties}
                  />
                ) : (
                  <b>{s.name}</b>
                )}
              </span>
            ))}
          </div>

          {/* 4. What comes out, and sales going up. */}
          <div
            className="sgy-scene sgy-out"
            data-on={step === 3 ? "" : undefined}
          >
            {t.work.map((w, i) => (
              <span
                key={w}
                className="sgy-chip"
                style={{ "--i": i } as CSSProperties}
              >
                <b>{w}</b>
              </span>
            ))}
            <span className="sgy-chart">
              <span>{t.sold}</span>
              <svg viewBox="0 0 200 60" preserveAspectRatio="none">
                <path d="M0 52 C 30 50, 50 46, 70 42 S 110 34, 130 24 S 170 10, 200 4" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
