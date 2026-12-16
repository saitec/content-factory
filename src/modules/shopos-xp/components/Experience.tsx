'use client';

import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { content, papers, studios } from '../content';
import { XpEngine, type FrameInfo } from '../lib/engine';
import { Ambient } from '../lib/sound';
import { fogAmount, lineFade, scrollProgress, T_END } from '../lib/xp';
import { PoemView } from './PoemView';

/** Reference values: the side text reads through a 432 px window (360 on phones), 0.3 s makes a hold. */
const HOLD_MS = 300;
const EDGE = 84;

type Line = { text: string; kind: 'line' | 'from' | 'gap' };

function flatten(): Line[] {
  const out: Line[] = [];
  content.stanzas.forEach((s, i) => {
    if (i > 0) out.push({ text: '', kind: 'gap' });
    for (const l of s.lines) out.push(l ? { text: l, kind: 'line' } : { text: '', kind: 'gap' });
    if (s.from) out.push({ text: s.from, kind: 'from' });
  });
  return out;
}
const LINES = flatten();

function TextLines({ refs }: { refs?: React.MutableRefObject<(HTMLDivElement | null)[]> }) {
  return (
    <>
      {LINES.map((l, i) => (
        <div
          key={i}
          ref={refs ? (el) => void (refs.current[i] = el) : undefined}
          className={l.kind === 'gap' ? 'xp-line-break' : l.kind === 'from' ? 'xp-line xp-from' : 'xp-line'}
        >
          {l.text}
        </div>
      ))}
    </>
  );
}

export function Experience() {
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineTops = useRef<number[]>([]);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const engineRef = useRef<XpEngine | null>(null);
  const hoverRef = useRef<FrameInfo['hover']>(null);
  const soundRef = useRef<Ambient | null>(null);
  const pressRef = useRef<{ at: number; timer: number; long: boolean } | null>(null);
  const smooth = useRef({ y: 0, t: 0, cx: -100, cy: -100, px: -100, py: -100 });
  const modeRef = useRef<{ full: number | null; poem: boolean }>({ full: null, poem: false });

  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [gone, setGone] = useState(false);
  const [full, setFull] = useState<number | null>(null);
  const [fullH, setFullH] = useState(0);
  const [poem, setPoem] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    modeRef.current = { full, poem };
  }, [full, poem]);

  const measure = useCallback(() => {
    lineTops.current = lineRefs.current.map((el) => (el ? el.offsetTop + el.offsetHeight / 2 : 0));
  }, []);

  const onFrame = useCallback((info: FrameInfo) => {
    const engine = engineRef.current;
    const flow = flowRef.current;
    if (!engine || !flow) return;
    const s = smooth.current;
    const now = performance.now() / 1000;
    const dt = Math.min(0.1, s.t ? now - s.t : 1 / 60);
    s.t = now;

    const y = window.scrollY;
    const textH = flow.offsetHeight;
    const vh = window.innerHeight;
    engine.setScroll(scrollProgress(y, textH) * T_END, fogAmount(y, textH, vh));

    // Side text: the lines run up through the window, blurring at its edges.
    s.y += (y - s.y) * (1 - Math.exp(-dt * 6));
    const win = windowRef.current;
    if (trackRef.current && win) {
      trackRef.current.style.transform = `translate3d(0, ${-s.y}px, 0)`;
      const h = win.offsetHeight;
      lineRefs.current.forEach((el, i) => {
        if (!el) return;
        const f = lineFade(lineTops.current[i] - s.y, 0, h, EDGE);
        el.style.opacity = String(f.opacity);
        el.style.filter = f.blur > 0 ? `blur(${f.blur}px)` : '';
      });
    }
    hintRef.current?.classList.toggle('hidden', y > 24);

    // "Open the studio" labels, one per scene, pinned beside the painting.
    const seen = new Set<number>();
    for (const l of info.labels) {
      const el = labelRefs.current[l.scene];
      if (!el || seen.has(l.scene)) continue;
      seen.add(l.scene);
      el.style.transform = `translate3d(${l.x}px, ${l.y}px, 0)`;
      el.dataset.on = 'true';
    }
    labelRefs.current.forEach((el, i) => {
      if (el && !seen.has(i)) el.dataset.on = 'false';
    });

    // Cursor: a ring that trails the pointer and swells over a painting.
    hoverRef.current = info.hover;
    s.cx += (s.px - s.cx) * (1 - Math.exp(-dt * 14));
    s.cy += (s.py - s.cy) * (1 - Math.exp(-dt * 14));
    const c = cursorRef.current;
    if (c) {
      c.style.transform = `translate3d(${s.cx}px, ${s.cy}px, 0)`;
      c.dataset.painting = info.hover ? 'true' : 'false';
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const engine = new XpEngine({
      canvas,
      papers,
      reducedMotion,
      onProgress: (p) => setLoaded(p),
      onFrame: (info) => onFrame(info),
    });
    engineRef.current = engine;
    soundRef.current = new Ambient();
    void engine.load().then(() => setReady(true));
    measure();
    void document.fonts?.ready.then(measure);
    const onResize = () => {
      engine.resize();
      measure();
      setFullH(engine.fullSize().h);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      engine.dispose();
      soundRef.current?.dispose();
      engineRef.current = null;
      document.documentElement.removeAttribute('data-xp');
    };
  }, [measure, onFrame]);

  // Hold the page still until Enter, and while a painting or the full text is open.
  useEffect(() => {
    if (!lenis) return;
    if (!entered || full !== null || poem) lenis.stop();
    else lenis.start();
  }, [lenis, entered, full, poem]);

  // Pointer: feeds the wet trail and the cursor; press and hold on a painting.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const s = smooth.current;
      s.px = e.clientX;
      s.py = e.clientY;
      const overCanvas = e.target === canvasRef.current;
      engineRef.current?.setPointer(e.clientX, e.clientY, overCanvas && !modeRef.current.poem);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const openFull = useCallback((scene: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.openFull(scene);
    setFullH(engine.fullSize().h);
    setFull(scene);
  }, []);

  const closeFull = useCallback(() => {
    engineRef.current?.closeFull();
    setFull(null);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || !hoverRef.current) return;
    const press = { at: performance.now(), timer: 0, long: false };
    press.timer = window.setTimeout(() => {
      press.long = true;
      engineRef.current?.setReal(true);
      cursorRef.current?.setAttribute('data-held', 'true');
    }, HOLD_MS);
    pressRef.current = press;
    cursorRef.current?.setAttribute('data-press', 'true');
  };

  const onPointerUp = () => {
    const press = pressRef.current;
    pressRef.current = null;
    cursorRef.current?.setAttribute('data-press', 'false');
    cursorRef.current?.setAttribute('data-held', 'false');
    if (!press) return;
    window.clearTimeout(press.timer);
    engineRef.current?.setReal(false);
    const hover = hoverRef.current;
    if (!press.long && hover && modeRef.current.full === null) openFull(hover.scene);
  };

  const enter = () => {
    if (!ready || entered) return;
    setEntered(true);
    document.documentElement.setAttribute('data-xp', 'in');
    engineRef.current?.start();
    engineRef.current?.snap();
    soundRef.current?.set(true);
    setSound(true);
    window.setTimeout(() => setGone(true), 900);
  };

  const toggleSound = () => {
    const next = !sound;
    soundRef.current?.set(next);
    setSound(next);
  };

  // Restart from the page's end.
  useEffect(() => {
    const restart = () => lenisRef.current?.scrollTo(0, { duration: 2.4 });
    window.addEventListener('xp:restart', restart);
    return () => window.removeEventListener('xp:restart', restart);
  }, []);

  const studio = full !== null ? studios[full] : null;
  const ring = 290;

  return (
    <section className="xp-page" data-entered={entered} data-full={full !== null} data-poem={poem}>
      {!gone && (
        <div className="xp-loader" data-done={entered}>
          <button
            type="button"
            className="xp-loader-middle"
            data-ready={ready}
            onClick={enter}
            disabled={!ready}
            aria-label={ready ? content.loader.enter : content.loader.loading}
          >
            <svg viewBox="0 0 100 100" aria-hidden>
              <circle className="xp-loader-static" cx="50" cy="50" r="46" />
              <circle
                className="xp-loader-arc"
                cx="50"
                cy="50"
                r="46"
                style={{ strokeDashoffset: ring * (1 - loaded) }}
              />
            </svg>
            <span>{ready ? content.loader.enter : content.loader.loading}</span>
          </button>
          <p className="xp-loader-description" data-ready={ready}>
            {content.loader.description}
          </p>
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="xp-canvas"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onContextMenu={(e) => e.preventDefault()}
      />

      <div className="xp-section" id="studios">
        <div className="xp-text-w">
          {/* Sets the scroll length: the experience lasts as long as its words. */}
          <div ref={flowRef} className="xp-text-flow" aria-hidden>
            <TextLines />
          </div>
        </div>
      </div>

      <div
        ref={windowRef}
        role="button"
        tabIndex={0}
        className="xp-text-window"
        onClick={() => setPoem(true)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setPoem(true)}
        aria-label="Read the words in full"
      >
        <div ref={trackRef} className="xp-text-track">
          <TextLines refs={lineRefs} />
        </div>
      </div>

      <button
        ref={hintRef}
        type="button"
        className="xp-scroll-hint"
        onClick={() => lenisRef.current?.scrollTo(window.innerHeight * 0.9, { duration: 2 })}
      >
        <span>{content.scrollHint}</span>
      </button>

      {studios.map((s, i) => (
        <button
          key={s.id}
          ref={(el) => void (labelRefs.current[i] = el)}
          type="button"
          className="xp-label"
          data-on="false"
          onClick={() => openFull(i)}
        >
          <i aria-hidden />
          {papers.find((p) => p.scene === i && p.title)?.title}
        </button>
      ))}

      <button type="button" className="xp-btn xp-full-back" onClick={closeFull} tabIndex={full === null ? -1 : 0}>
        <span>{content.back}</span>
      </button>

      {studio && (
        <div className="xp-full-caption" style={{ top: `calc(50% + ${fullH / 2 + 22}px)` }}>
          <p className="xp-full-name">{studio.name}</p>
          <p className="xp-full-meta">{studio.meta}</p>
          <p className="xp-full-line">{studio.line}</p>
          {studio.link && (
            <a className="xp-full-link" href={studio.link} target="_blank" rel="noreferrer">
              Visit {studio.name} ↗
            </a>
          )}
        </div>
      )}

      <div ref={cursorRef} className="xp-cursor" aria-hidden data-painting="false">
        <svg className="xp-cursor-outer" viewBox="0 0 34 34">
          <circle cx="17" cy="17" r="16" />
        </svg>
        <span className="xp-cursor-dot" />
        <span className="xp-cursor-text xp-cursor-hold">{content.cursor.hold}</span>
        <span className="xp-cursor-text xp-cursor-read">{content.cursor.text}</span>
      </div>

      <button
        type="button"
        className="xp-sound"
        data-off={!sound}
        onClick={toggleSound}
        aria-label={sound ? 'Sound off' : 'Sound on'}
      >
        <span className="xp-sound-c">
          <svg viewBox="0 0 921.5 41.9" aria-hidden>
            <path d="M0,0.5 c19.1,0,19.1,40.9,37.7,40.9 c19.1,0,19.1,-40.9,37.7,-40.9 c19.1,0,19.1,40.9,37.7,40.9" />
            <path d="M0,0.5 c19.1,0,19.1,40.9,37.7,40.9 c19.1,0,19.1,-40.9,37.7,-40.9 c19.1,0,19.1,40.9,37.7,40.9" />
            <path d="M113,40.9 c19.1,0,19.1-38.1,37.7-38.1 c19.1,0,19.1,33.1,37.7,33.1 c19.1,0,19.1-27.7,37.7-27.7 c19.1,0,19.1,22.7,37.7,22.7 c19.1,0,19.1-17.7,37.7-17.7 c19.1,0,19.1,12.7,37.7,12.7 c19.1,0,19.1-7.7,37.7-7.7 c19.1,0,19.1,5,37.7,5 c19.1,0,19.1-1.8,37.7-1.8 c19.1,0,17.7,0,36.3,0 c19.1,0,13.6,0,32.2,0 c19.1,0,23.6,0,42.7,0 c19.1,0,264.2,0,283.3,0" />
          </svg>
        </span>
      </button>

      {poem && <PoemView lines={LINES} onClose={() => setPoem(false)} />}
    </section>
  );
}
