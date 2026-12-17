"use client";

import { useEffect, useRef } from "react";

/** Digit cells, in CSS px. */
const CELL = 15;
/** Frames a second for the digits; the scan line itself moves in CSS. */
const FPS = 12;

/**
 * A flower blooming out of focus, with a field of 0s and 1s over it like a scanner reading it.
 * With a film it plays the film (multiplied onto the white page, so its white ground vanishes);
 * until then, blurred CSS petals bloom and turn through the colours. The digits are drawn on a
 * canvas, only near the middle of the bloom, and brighten where the scan line passes.
 */
export function Bloom({ video }: { video?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let bits = new Uint8Array(0);
    let raf = 0;
    let last = 0;
    let visible = true;
    const start = performance.now();

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
      bits = new Uint8Array(cols * rows).map(() =>
        Math.random() < 0.5 ? 1 : 0,
      );
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `500 ${CELL - 3}px ui-monospace, "SF Mono", Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // The scan line sweeps top to bottom every 4.2 s, in step with the CSS one.
      const scanY = (((now - start) / 4200) % 1) * h;
      const cx = w * 0.56;
      const cy = h * 0.56;
      const r = Math.min(w, h) * 0.34;
      for (let y = 0; y < rows; y++) {
        const py = y * CELL + CELL / 2;
        const near = Math.max(0, 1 - Math.abs(py - scanY) / (CELL * 4));
        for (let x = 0; x < cols; x++) {
          const px = x * CELL + CELL / 2;
          // A soft-edged block in the middle of the bloom, like the reference.
          const d = Math.max(
            Math.abs(px - cx) / (r * 0.62),
            Math.abs(py - cy) / r,
          );
          const a =
            Math.max(0, Math.min(1, (1 - d) * 3)) * (0.42 + near * 0.55);
          if (a < 0.03) continue;
          ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          ctx.fillText(bits[y * cols + x] ? "1" : "0", px, py);
        }
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || now - last < 1000 / FPS) return;
      last = now;
      // A few digits flip each frame, so it reads as working, not as noise.
      for (let i = 0; i < bits.length / 14; i++) {
        bits[(Math.random() * bits.length) | 0] ^= 1;
      }
      draw(now);
    };

    size();
    draw(start);
    const ro = new ResizeObserver(() => {
      size();
      draw(performance.now());
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(el);
    if (!still) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div className="sgb-bloom" aria-hidden>
      {video ? (
        <video
          className="sgb-film"
          src={video}
          autoPlay
          muted
          loop
          playsInline
        />
      ) : (
        <div className="sgb-petals">
          <span />
          <span />
          <span />
          <span />
        </div>
      )}
      <canvas ref={canvas} className="sgb-digits" />
      <span className="sgb-scan" />
    </div>
  );
}
