'use client';

import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { content, papers, scenes, sceneTimes } from '../content';
import { XpEngine, type FrameInfo } from '../lib/engine';
import { Ambient } from '../lib/sound';
import { fogAmount, lineFade, storyTime, T_END } from '../lib/xp';
import { PoemView } from './PoemView';

/** Reference value: the side text reads through a 432 px window (360 on phones). */
const EDGE = 84;

type Line = { text: string; kind: 'line' | 'from' | 'gap'; stanza: number };

function flatten(): Line[] {
  const out: Line[] = [];
  content.stanzas.forEach((s, i) => {
    if (i > 0) out.push({ text: '', kind: 'gap', stanza: i });
    for (const l of s.lines) out.push(l ? { text: l, kind: 'line', stanza: i } : { text: '', kind: 'gap', stanza: i });
    if (s.from) out.push({ text: s.from, kind: 'from', stanza: i });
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
  /** Scroll y at which each stanza arrives mid-window, paired with the time its painting is best seen. */
  const anchors = useRef<[number, number][]>([]);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const engineRef = useRef<XpEngine | null>(null);
  const hoverRef = useRef<FrameInfo['hover']>(null);
  const soundRef = useRef<Ambient | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  /** Where the story starts on the page, and whether it has reached the screen yet. */
  const top = useRef(0);
  const active = useRef(false);
  const smooth = useRef({ y: 0, t: 0, cx: -100, cy: -100, px: -100, py: -100 });
  const modeRef = useRef<{ full: number | null; poem: boolean }>({ full: null, poem: false });

  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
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
    const half = (windowRef.current?.offsetHeight ?? 432) / 2;
    // A stanza is read from its first lines, so its painting should be up by the time the first
    // line reaches the middle of the window: anchor one line before that.
    const mids = scenes.map((_, i) => {
      const k = LINES.findIndex((l) => l.stanza === i && l.kind === 'line');
      return (lineTops.current[k] ?? 0) - half - 48;
    });
    const textH = flowRef.current?.offsetHeight ?? 0;
    anchors.current = [[0, 0], ...mids.map((y, i): [number, number] => [y, sceneTimes[i]]), [textH, T_END]];
    const sec = sectionRef.current;
    if (sec) top.current = sec.getBoundingClientRect().top + window.scrollY;
  }, []);

  const onFrame = useCallback((info: FrameInfo) => {
    const engine = engineRef.current;
    const flow = flowRef.current;
    if (!engine || !flow) return;
    const s = smooth.current;
    const now = performance.now() / 1000;
    const dt = Math.min(0.1, s.t ? now - s.t : 1 / 60);
    s.t = now;

    // The story is the third part of the page: it runs from where its section starts.
    const vh = window.innerHeight;
    const local = window.scrollY - top.current;
    const y = Math.max(0, local);
    const textH = flow.offsetHeight;
    const on = local > -vh * 0.4;
    if (on !== active.current) {
      active.current = on;
      sectionRef.current?.setAttribute('data-active', String(on));
      if (on && !engine.started) {
        engine.start();
        engine.snap();
      }
    }
    engine.setScroll(storyTime(y, anchors.current), fogAmount(y, textH, vh));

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
    hintRef.current?.classList.toggle('hidden', y > 24 || !on);

    // "Open the painting" labels, one per scene, pinned beside it.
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
    document.documentElement.setAttribute('data-xp', 'in');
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
    void engine.load().then(() => {
      setReady(true);
      measure();
    });
    measure();
    void document.fonts?.ready.then(measure);
    // The sections above the story settle as their pictures load; measure again once they have.
    const settle = new ResizeObserver(measure);
    settle.observe(document.body);
    const onResize = () => {
      engine.resize();
      measure();
      setFullH(engine.fullSize().h);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      settle.disconnect();
      engine.dispose();
      soundRef.current?.dispose();
      engineRef.current = null;
      document.documentElement.removeAttribute('data-xp');
    };
  }, [measure, onFrame]);

  // Hold the page still while it loads, and while a painting or the full text is open.
  useEffect(() => {
    if (!lenis) return;
    if (!gone || full !== null || poem) lenis.stop();
    else lenis.start();
  }, [lenis, gone, full, poem]);

  // The loader counts up and lifts by itself once the paintings are in.
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setGone(true), 700);
    return () => window.clearTimeout(t);
  }, [ready]);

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

  const onClick = () => {
    const hover = hoverRef.current;
    if (hover && modeRef.current.full === null) openFull(hover.scene);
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

  const scene = full !== null ? scenes[full] : null;
  const ring = 290;

  return (
    <section
      ref={sectionRef}
      className="xp-page"
      id="story"
      data-active="false"
      data-full={full !== null}
      data-poem={poem}
    >
      {!gone && (
        <div className="xp-loader" data-done={ready}>
          <div className="xp-loader-middle" data-ready={ready} role="status" aria-label={content.loader.loading}>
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
            <span>{Math.round(loaded * 100)}</span>
          </div>
          <p className="xp-loader-description" data-ready={ready}>
            {content.loader.description}
          </p>
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="xp-canvas"
        onClick={onClick}
      />

      <div className="xp-section">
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

      {scenes.map((s, i) => (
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

      {scene && (
        <div className="xp-full-caption" style={{ top: `calc(50% + ${fullH / 2 + 22}px)` }}>
          <p className="xp-full-name">{scene.title}</p>
          <p className="xp-full-line">{scene.line}</p>
        </div>
      )}

      <div ref={cursorRef} className="xp-cursor" aria-hidden data-painting="false">
        <svg className="xp-cursor-outer" viewBox="0 0 34 34">
          <circle cx="17" cy="17" r="16" />
        </svg>
        <span className="xp-cursor-dot" />
        <span className="xp-cursor-text xp-cursor-hold">{content.cursor.open}</span>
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
