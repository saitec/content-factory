'use client';

import { useLenis } from 'lenis/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

import { WALL_LENGTH, content, type Stop } from '../content';
import { paint } from '../lib/art';
import { paintFragment, vertex, wallFragment } from '../lib/shaders';
import { cameraX, paintToward, paintTarget, sampleStep, viewSize, wallProgress } from '../lib/wall';

/** World size of one art unit: a 160-unit painting is 0.88 wall-heights wide. */
const K = 0.0055;
const STEPS = 30;
const HOLD_MS = 850;
const { stops } = content;

interface Opened {
  index: number;
  /** Where the hold landed, as a fraction of the painting, so the work bleeds out from there. */
  fx: number;
  fy: number;
  rect: { left: number; top: number; width: number; height: number };
}

/** Painting centre height: a little above the middle, higher on a tall phone so the words fit under it. */
const centreY = (viewH: number) => (viewH > 1.3 ? 0.22 : 0.1);

export function Wall() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ringRef = useRef<HTMLDivElement>(null);
  const ringArcRef = useRef<SVGCircleElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<Opened | null>(null);
  const rectsRef = useRef<Opened['rect'][]>([]);
  const geomRef = useRef({ unit: 1, viewW: 1.6, viewH: 1, travel: 1 });

  const [load, setLoad] = useState(0);
  const [ready, setReady] = useState(false);
  const [opened, setOpened] = useState<Opened | null>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  const open = useCallback((o: Opened) => {
    openRef.current = o;
    setOpened(o);
    lenisRef.current?.stop();
  }, []);

  const close = useCallback(() => {
    const was = openRef.current;
    openRef.current = null;
    setOpened(null);
    lenisRef.current?.start();
    if (was) blockRefs.current[was.index]?.querySelector<HTMLButtonElement>('.wl-see')?.focus({ preventScroll: true });
  }, []);

  /** Scroll so a stop sits in the middle of the view (used when a keyboard lands on it). */
  const scrollToStop = useCallback((i: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const { viewW, travel } = geomRef.current;
    const p = Math.min(1, Math.max(0, (stops[i].x - viewW / 2) / (WALL_LENGTH - viewW)));
    const top = window.scrollY + section.getBoundingClientRect().top + p * travel;
    if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.2 });
    else window.scrollTo({ top });
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    } catch {
      renderer = null;
    }
    section.dataset.gl = renderer ? 'on' : 'off';

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    const wetCanvas = document.createElement('canvas');
    const wet = wetCanvas.getContext('2d')!;
    const wetTex = new THREE.CanvasTexture(wetCanvas);
    const shared = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uWet: { value: wetTex },
      uMotion: { value: reduce ? 0 : 1 },
    };
    const wallMat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: wallFragment, uniforms: { ...shared } });
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(WALL_LENGTH + 6, 6), wallMat);
    wallMesh.position.set(WALL_LENGTH / 2, 0, 0);
    scene.add(wallMesh);

    const paints: number[] = stops.map(() => (reduce ? 1 : 0));
    const shownStep = stops.map(() => -1);
    const meshes: (THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> | null)[] = stops.map(() => null);
    const disposables: { dispose(): void }[] = [wetTex, wallMat, wallMesh.geometry];

    /* sizes */
    let W = 0;
    let H = 0;
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Phones resize the viewport as the address bar slides; ignore small height-only changes.
      if (w === W && Math.abs(h - H) < 140) return;
      W = w;
      H = h;
      const view = viewSize(W, H);
      const unit = W / view.w;
      const portrait = view.h > 1.3;
      const travel = ((WALL_LENGTH - view.w) / view.w) * H * (portrait ? 0.62 : 1);
      geomRef.current = { unit, viewW: view.w, viewH: view.h, travel };
      section.style.height = `${Math.round(H + travel)}px`;

      camera.left = -view.w / 2;
      camera.right = view.w / 2;
      camera.top = view.h / 2;
      camera.bottom = -view.h / 2;
      camera.updateProjectionMatrix();
      if (renderer) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(W, H, false);
        const buf = renderer.getDrawingBufferSize(new THREE.Vector2());
        shared.uRes.value.copy(buf);
      }
      wetCanvas.width = 256;
      wetCanvas.height = Math.max(64, Math.round((256 * H) / W));
      wet.fillStyle = '#000';
      wet.fillRect(0, 0, wetCanvas.width, wetCanvas.height);

      const cy = centreY(view.h);
      stops.forEach((s, i) => {
        const pw = s.box[0] * K * unit;
        const ph = s.box[1] * K * unit;
        const block = blockRefs.current[i];
        if (block) {
          block.style.top = `${Math.round(H / 2 - cy * unit + ph / 2 + Math.max(14, H * 0.02))}px`;
          block.style.width = `${Math.round(Math.min(Math.max(pw, 300), 640))}px`;
        }
        const slot = slotRefs.current[i];
        if (slot) {
          slot.style.width = `${Math.round(pw)}px`;
          slot.style.height = `${Math.round(ph)}px`;
          slot.style.top = `${Math.round(H / 2 - cy * unit - ph / 2)}px`;
        }
        meshes[i]?.position.set(s.x, cy, 0.01);
      });
    };
    resize();

    /* paint the paintings, one per frame, so the loader can show it happening */
    let cancelled = false;
    let raf = 0;
    let drawRaf = 0;
    const started = performance.now();
    const drawNext = (i: number) => {
      if (cancelled) return;
      if (i >= stops.length) {
        const wait = Math.max(0, (reduce ? 200 : 1100) - (performance.now() - started));
        window.setTimeout(() => !cancelled && setReady(true), wait);
        return;
      }
      const s = stops[i];
      const art = paint(s.art, s.box, 11 + i * 7);
      if (renderer) {
        const tex = new THREE.CanvasTexture(art);
        tex.premultiplyAlpha = true;
        tex.anisotropy = 4;
        const mat = new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: paintFragment,
          uniforms: {
            ...shared,
            uArt: { value: tex },
            uArtPx: { value: new THREE.Vector2(art.width, art.height) },
            uPaint: { value: paints[i] },
            uSeed: { value: i * 3.7 + 1.3 },
          },
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.box[0] * K, s.box[1] * K), mat);
        mesh.position.set(s.x, centreY(geomRef.current.viewH), 0.01);
        scene.add(mesh);
        meshes[i] = mesh;
        disposables.push(tex, mat, mesh.geometry);
      } else {
        // No WebGL: show the finished painting as a picture on plain stone.
        art.className = 'wl-art';
        art.setAttribute('aria-hidden', 'true');
        slotRefs.current[i]?.appendChild(art);
      }
      setLoad((i + 1) / stops.length);
      drawRaf = requestAnimationFrame(() => drawNext(i + 1));
    };

    /* pointer: wets the rock, and holding on a studio opens its work */
    const pointer = { x: -1, y: -1, px: -1, py: -1, moved: false, over: -1, holdAt: 0, holdX: 0, holdY: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.moved = true;
      if (pointer.holdAt && Math.hypot(e.clientX - pointer.holdX, e.clientY - pointer.holdY) > 24) pointer.holdAt = 0;
    };
    const onDown = (e: PointerEvent) => {
      if (openRef.current || e.button > 0) return;
      const i = hit(e.clientX, e.clientY);
      if (i >= 0 && stops[i].studio && paints[i] > 0.9) {
        pointer.holdAt = performance.now();
        pointer.holdX = e.clientX;
        pointer.holdY = e.clientY;
      }
    };
    const onUp = () => {
      pointer.holdAt = 0;
    };
    const hit = (x: number, y: number) => {
      for (let i = 0; i < stops.length; i++) {
        const r = rectsRef.current[i];
        if (r && x >= r.left && x <= r.left + r.width && y >= r.top && y <= r.top + r.height) return i;
      }
      return -1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('blur', onUp);

    let rewinding = false;
    const onRestart = () => {
      rewinding = true;
    };
    window.addEventListener('wall:restart', onRestart);
    window.addEventListener('resize', resize);

    /* the loop */
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.12, (now - last) / 1000);
      last = now;
      const rect = section.getBoundingClientRect();
      const inView = rect.bottom > 0 && rect.top < H;
      const chrome = chromeRef.current;
      if (chrome) chrome.style.opacity = rect.bottom > H * 0.5 ? '1' : '0';
      if (!inView) return;

      const { unit, viewW, viewH } = geomRef.current;
      const progress = wallProgress(rect.top, rect.height, H);
      const camX = cameraX(progress, WALL_LENGTH, viewW);
      camera.position.x = camX;
      if (rewinding && progress < 0.002) {
        rewinding = false;
        if (!reduce) paints.fill(0);
      }

      const cy = centreY(viewH);
      for (let i = 0; i < stops.length; i++) {
        const s = stops[i];
        if (!reduce && !rewinding) paints[i] = paintToward(paints[i], paintTarget(camX, viewW, s.x), dt);
        const m = meshes[i];
        if (m) m.material.uniforms.uPaint.value = paints[i];

        const sx = (s.x - camX) * unit + W / 2;
        const pw = s.box[0] * K * unit;
        const ph = s.box[1] * K * unit;
        rectsRef.current[i] = { left: sx - pw / 2, top: H / 2 - cy * unit - ph / 2, width: pw, height: ph };

        const dist = Math.abs(s.x - camX) / viewW;
        const op = Math.min(1, Math.max(0, 1 - (dist - 0.2) / 0.3));
        const block = blockRefs.current[i];
        if (block) {
          block.style.transform = `translate3d(${sx.toFixed(1)}px, ${((1 - op) * 18).toFixed(1)}px, 0) translateX(-50%)`;
          block.style.opacity = (op * (0.25 + 0.75 * Math.min(1, paints[i] * 1.4))).toFixed(3);
          block.style.pointerEvents = op > 0.6 ? 'auto' : 'none';
        }
        const slot = slotRefs.current[i];
        if (slot) slot.style.transform = `translate3d(${(sx - pw / 2).toFixed(1)}px, 0, 0)`;
        const step = sampleStep(paints[i], STEPS);
        if (step !== shownStep[i] && stepRefs.current[i]) {
          shownStep[i] = step;
          stepRefs.current[i]!.textContent = step >= STEPS ? `painted · ${STEPS} steps` : `denoising · step ${step} / ${STEPS}`;
        }
      }

      // the hint and the walk-along bar
      if (hintRef.current) hintRef.current.dataset.hide = progress > 0.015 ? 'true' : 'false';
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;

      // the hold ring
      const over = openRef.current ? -1 : hit(pointer.x, pointer.y);
      const canHold = over >= 0 && !!stops[over].studio && paints[over] > 0.9;
      const ring = ringRef.current;
      if (ring) {
        ring.dataset.show = canHold ? 'true' : 'false';
        ring.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
        const held = pointer.holdAt ? Math.min(1, (now - pointer.holdAt) / HOLD_MS) : 0;
        ringArcRef.current?.style.setProperty('stroke-dashoffset', String(1 - held));
        if (held >= 1 && canHold) {
          pointer.holdAt = 0;
          const r = rectsRef.current[over];
          open({ index: over, fx: (pointer.x - r.left) / r.width, fy: (pointer.y - r.top) / r.height, rect: r });
        }
      }

      // wet the rock where the pointer passes, and let it dry
      if (!reduce) {
        wet.globalCompositeOperation = 'source-over';
        wet.fillStyle = 'rgba(0,0,0,0.03)';
        wet.fillRect(0, 0, wetCanvas.width, wetCanvas.height);
        if (pointer.moved && pointer.x >= 0) {
          const s = wetCanvas.width / W;
          const x0 = (pointer.px < 0 ? pointer.x : pointer.px) * s;
          const y0 = (pointer.py < 0 ? pointer.y : pointer.py) * s;
          const x1 = pointer.x * s;
          const y1 = pointer.y * s;
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3));
          wet.globalCompositeOperation = 'lighter';
          for (let k = 1; k <= n; k++) {
            const x = x0 + ((x1 - x0) * k) / n;
            const y = y0 + ((y1 - y0) * k) / n;
            const g = wet.createRadialGradient(x, y, 0, x, y, 16);
            g.addColorStop(0, 'rgba(255,255,255,0.09)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            wet.fillStyle = g;
            wet.fillRect(x - 16, y - 16, 32, 32);
          }
          pointer.px = pointer.x;
          pointer.py = pointer.y;
          pointer.moved = false;
        }
        wetTex.needsUpdate = true;
      }
      renderer?.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    drawRaf = requestAnimationFrame(() => drawNext(0));

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(drawRaf);
      window.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('blur', onUp);
      window.removeEventListener('wall:restart', onRestart);
      window.removeEventListener('resize', resize);
      disposables.forEach((d) => d.dispose());
      renderer?.dispose();
    };
  }, [open]);

  // Hold the page still until the wall is ready.
  useEffect(() => {
    if (!lenis) return;
    if (ready) lenis.start();
    else lenis.stop();
  }, [lenis, ready]);

  return (
    <section ref={sectionRef} className="wl-wall" aria-label="The ShopOS wall" data-ready={ready ? 'true' : 'false'} onContextMenu={(e) => e.preventDefault()}>
      <div className="wl-sticky" data-open={opened ? 'true' : 'false'}>
        <canvas ref={canvasRef} className="wl-canvas" aria-hidden="true" />

        {stops.map((s, i) => (
          <div key={s.id} ref={(el) => void (slotRefs.current[i] = el)} className="wl-slot" aria-hidden="true" />
        ))}

        {stops.map((s, i) => (
          <StopBlock
            key={s.id}
            stop={s}
            index={i}
            refBlock={(el) => void (blockRefs.current[i] = el)}
            refStep={(el) => void (stepRefs.current[i] = el)}
            onFocus={() => scrollToStop(i)}
            onSee={() => {
              const r = rectsRef.current[i];
              if (r) open({ index: i, fx: 0.5, fy: 0.5, rect: r });
            }}
          />
        ))}

        {opened && <Work opened={opened} onClose={close} />}

        <div ref={chromeRef} className="wl-chrome">
          <button
            ref={hintRef}
            type="button"
            className="wl-hint"
            data-hide="false"
            onClick={() => lenisRef.current?.scrollTo(window.scrollY + window.innerHeight * 0.9, { duration: 1.4 })}
          >
            <span>{content.scrollHint}</span>
            <svg viewBox="0 0 12 18" aria-hidden="true">
              <path d="M6 1v15M1 11l5 5 5-5" />
            </svg>
          </button>
          <div className="wl-track" aria-hidden="true">
            <div ref={barRef} className="wl-track-fill" />
            {stops.map((s) => (
              <i key={s.id} style={{ left: `${(Math.min(1, Math.max(0, (s.x - 0.8) / (WALL_LENGTH - 1.6))) * 100).toFixed(2)}%` }} />
            ))}
          </div>
        </div>

        <div ref={ringRef} className="wl-ring" data-show="false" aria-hidden="true">
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="29" className="wl-ring-base" />
            <circle ref={ringArcRef} cx="32" cy="32" r="29" className="wl-ring-arc" pathLength={1} />
          </svg>
          <span>hold</span>
        </div>
      </div>

      <div className="wl-loader" data-done={ready ? 'true' : 'false'} aria-hidden={ready}>
        <div className="wl-loader-ring">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="96" className="wl-loader-base" />
            <circle cx="100" cy="100" r="96" className="wl-loader-arc" pathLength={1} style={{ strokeDashoffset: 1 - load }} />
          </svg>
          <span>{ready ? 'Ready' : 'Mixing ochre'}</span>
        </div>
        <p>{content.loader}</p>
      </div>
    </section>
  );
}

function StopBlock({
  stop,
  index,
  refBlock,
  refStep,
  onFocus,
  onSee,
}: {
  stop: Stop;
  index: number;
  refBlock: (el: HTMLDivElement | null) => void;
  refStep: (el: HTMLSpanElement | null) => void;
  onFocus: () => void;
  onSee: () => void;
}) {
  const studioNo = stops.slice(0, index).filter((s) => s.studio).length + 1;
  const Heading = stop.kind === 'title' ? 'h1' : 'h2';
  return (
    <div ref={refBlock} className={`wl-block wl-block--${stop.kind}`} onFocus={onFocus}>
      <span ref={refStep} className="wl-step">
        denoising · step 0 / {STEPS}
      </span>
      {stop.studio && (
        <p className="wl-kicker">
          Studio {String(studioNo).padStart(2, '0')} / 06 · {stop.studio.meta}
        </p>
      )}
      <Heading className="wl-lines">
        {stop.lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </Heading>
      {stop.studio ? (
        <>
          <p className="wl-sub">{stop.studio.line}</p>
          <p className="wl-actions">
            <button type="button" className="wl-see" onClick={onSee}>
              {content.seeWork}
            </button>
            <span className="wl-or">or {content.holdHint}</span>
          </p>
        </>
      ) : (
        stop.sub && <p className="wl-sub">{stop.sub}</p>
      )}
      {stop.kind === 'end' && (
        <p className="wl-actions">
          <a className="wl-see" href={`mailto:${content.top.mail}`}>
            {content.top.mail}
          </a>
        </p>
      )}
    </div>
  );
}

/** The studio's real work, bleeding through the painting from where it was held. */
function Work({ opened, onClose }: { opened: Opened; onClose: () => void }) {
  const stop = stops[opened.index];
  const studio = stop.studio!;
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const { rect } = opened;
  return (
    <div className="wl-work" role="dialog" aria-modal="true" aria-label={studio.name}>
      <div className="wl-work-veil" onClick={onClose} />
      <div
        className="wl-work-pic"
        style={
          {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            '--fx': `${(opened.fx * 100).toFixed(1)}%`,
            '--fy': `${(opened.fy * 100).toFixed(1)}%`,
          } as React.CSSProperties
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={studio.poster} alt={studio.alt} />
      </div>
      <div className="wl-work-card" style={{ left: rect.left + rect.width / 2, top: rect.top + rect.height + 16 }}>
        <p className="wl-kicker">{studio.meta}</p>
        <h2 className="wl-lines">
          <span>{studio.name}</span>
        </h2>
        <p className="wl-sub">{studio.line}</p>
        <p className="wl-actions">
          <button ref={backRef} type="button" className="wl-back" onClick={onClose}>
            ← {content.back}
          </button>
          {studio.link ? (
            <a className="wl-see" href={studio.link} target="_blank" rel="noreferrer">
              Visit {studio.name} ↗
            </a>
          ) : (
            <span className="wl-or">Opening soon</span>
          )}
        </p>
      </div>
    </div>
  );
}
