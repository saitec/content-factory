'use client';

import { useEffect, useRef } from 'react';

import { content, reliefs } from '../content';

const o = content.opening;

/** Words of a statement, each fading up in turn once the statement is on screen. */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i} className="xpo-word" style={{ transitionDelay: `${i * 0.035}s` }}>
          {w}{' '}
        </span>
      ))}
    </>
  );
}

/** A plaster relief set into the stone; it drifts against the scroll at its own speed. */
function Relief({ src, className, speed }: { src: string; className: string; speed: number }) {
  return (
    <div className={`xpo-relief ${className}`} data-speed={speed} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" draggable={false} />
    </div>
  );
}

/**
 * The opening, after immersive-g.com: pale stone, plaster reliefs drifting as you scroll,
 * the name and a line in the middle, then what ShopOS does in large serif type.
 */
export function Opening() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reliefEls = [...el.querySelectorAll<HTMLElement>('.xpo-relief')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const drift = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const r of reliefEls) {
        const rect = r.getBoundingClientRect();
        if (rect.bottom < -vh || rect.top > 2 * vh) continue;
        const d = (rect.top + rect.height / 2 - vh / 2) / vh;
        const k = Number(r.dataset.speed);
        r.style.setProperty('--y', `${(-d * k * 110).toFixed(1)}px`);
        r.style.setProperty('--r', `${(d * k * 4).toFixed(2)}deg`);
      }
    };
    const onScroll = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(drift);
    };
    drift();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute('data-in', 'true');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.25 },
    );
    el.querySelectorAll('[data-in]').forEach((n) => io.observe(n));

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <section ref={root} className="xpo" aria-label={o.mark}>
      <div className="xpo-hero">
        <Relief src={reliefs.hand} className="xpo-relief-hand" speed={0.6} />
        <p className="xpo-mark">{o.mark}</p>
        <h1 className="xpo-tagline">{o.tagline}</h1>
        <a className="xpo-scroll" href="#xpo-statement">
          {o.scroll}
        </a>
        <a className="xpo-all" href="#studios">
          See all studios <span aria-hidden>⋮</span>
        </a>
        <span className="xpo-dot" aria-hidden />
      </div>

      <div className="xpo-statement" id="xpo-statement">
        <Relief src={reliefs.bird} className="xpo-relief-bird" speed={0.8} />
        <p className="xpo-big" data-in="false">
          <Words text={o.statement} />
        </p>
      </div>

      <div className="xpo-approach">
        <Relief src={reliefs.sheep} className="xpo-relief-sheep" speed={0.7} />
        <Relief src={reliefs.shell} className="xpo-relief-shell" speed={1} />
        <p className="xpo-label" data-in="false">
          {o.approachLabel}
        </p>
        <p className="xpo-mid" data-in="false">
          <Words text={o.approach} />
        </p>
      </div>
    </section>
  );
}
