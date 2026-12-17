"use client";

import { type RefObject, useEffect, useRef } from "react";

/** Cells between plus marks, and the length of a plus's arm. */
const PER = 12;
const ARM = 5;
/** How far the pointer reaches, and how far a dot moves away from it. */
const REACH = 120;
const PUSH = 26;
const DOT = "rgba(0, 0, 0, 0.16)";
const CROSS = "rgba(0, 0, 0, 0.3)";

/**
 * The Warehouse sign-in's wall, for the user's own site: one dot per cell, a plus every twelfth
 * cell, and the dots near the pointer move away from it and settle back. It fills its parent; the
 * grid starts on `anchor`'s top-left corner, so a plus sits on each corner of the block of logos,
 * and `cell` (from the parent) sets how far apart the dots are.
 */
export function DotWall({
  anchor,
  cell,
}: {
  anchor: RefObject<HTMLElement | null>;
  cell: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const host = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const g = cell;
    const G = g * PER;
    let W = 0;
    let H = 0;
    let ox = 0;
    let oy = 0;
    let pat: CanvasPattern | null = null;
    // Where the pointer is, where its effect is (a little late), and how strong it is.
    let px = -999;
    let py = -999;
    let sx = -999;
    let sy = -999;
    let pow = 0;
    let inside = false;
    let raf = 0;
    let tPrev = 0;
    const mod = (a: number, n: number) => ((a % n) + n) % n;

    const plus = (c: CanvasRenderingContext2D, x: number, y: number) => {
      c.fillRect(x - ARM, y, ARM * 2 + 1, 1);
      c.fillRect(x, y - ARM, 1, ARM);
      c.fillRect(x, y + 1, 1, ARM);
    };

    // The part that never moves, as one square that repeats.
    const measure = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = host.getBoundingClientRect();
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const a = anchor.current?.getBoundingClientRect();
      ox = a ? mod(a.left - r.left, G) : 0;
      oy = a ? mod(a.top - r.top, G) : 0;
      const t = document.createElement("canvas");
      t.width = t.height = Math.round(G * dpr);
      const c = t.getContext("2d");
      if (!c) return;
      c.scale(dpr, dpr);
      c.fillStyle = DOT;
      for (let y = g / 2; y < G; y += g)
        for (let x = g / 2; x < G; x += g)
          c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
      c.fillStyle = CROSS;
      for (const x of [0, G]) for (const y of [0, G]) plus(c, x, y);
      pat = ctx.createPattern(t, "repeat");
      pat?.setTransform(new DOMMatrix().scale(1 / dpr));
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      if (pat) {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.fillStyle = pat;
        ctx.fillRect(-ox, -oy, W, H);
        ctx.restore();
      }
      if (pow < 0.01) return;
      // Around the pointer the dots are drawn again, moved away from it.
      const c0 = Math.floor((sx - REACH - ox) / g);
      const c1 = Math.ceil((sx + REACH - ox) / g);
      const r0 = Math.floor((sy - REACH - oy) / g);
      const r1 = Math.ceil((sy + REACH - oy) / g);
      const x0 = ox + c0 * g;
      const y0 = oy + r0 * g;
      const w = (c1 - c0) * g;
      const h = (r1 - r0) * g;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, w, h);
      ctx.clip();
      ctx.clearRect(x0, y0, w, h);
      ctx.fillStyle = CROSS;
      for (let x = ox + Math.floor((x0 - ox) / G) * G; x <= x0 + w + G; x += G)
        for (
          let y = oy + Math.floor((y0 - oy) / G) * G;
          y <= y0 + h + G;
          y += G
        )
          plus(ctx, x, y);
      ctx.fillStyle = DOT;
      for (let r = r0; r < r1; r++)
        for (let c = c0; c < c1; c++) {
          const x = ox + c * g + g / 2;
          const y = oy + r * g + g / 2;
          const dx = x - sx;
          const dy = y - sy;
          const d = Math.hypot(dx, dy);
          let f = 0;
          let mx = 0;
          let my = 0;
          if (d < REACH && d > 0.01) {
            f = Math.pow(1 - d / REACH, 2) * pow;
            mx = (dx / d) * f * PUSH;
            my = (dy / d) * f * PUSH;
          }
          const q = 1.4 + f * 1.6;
          ctx.fillRect(x + mx - q / 2, y + my - q / 2, q, q);
        }
      ctx.restore();
    };

    // The pointer's effect follows it a little late and fades when it leaves.
    const tick = (now: number) => {
      raf = 0;
      const want = inside ? 1 : 0;
      const dt = tPrev ? Math.min(3, (now - tPrev) / 16.67) : 1;
      tPrev = now;
      if (pow < 0.01 && inside) {
        sx = px;
        sy = py;
      }
      sx += (px - sx) * (1 - Math.pow(0.78, dt));
      sy += (py - sy) * (1 - Math.pow(0.78, dt));
      pow += (want - pow) * (1 - Math.pow(0.86, dt));
      draw();
      const settling =
        Math.abs(px - sx) > 0.4 ||
        Math.abs(py - sy) > 0.4 ||
        Math.abs(want - pow) > 0.01;
      if (settling && !document.hidden) raf = requestAnimationFrame(tick);
      else tPrev = 0;
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduced.matches) return;
      const r = host.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      inside = true;
      run();
    };
    const leave = () => {
      inside = false;
      run();
    };
    const resize = () => {
      measure();
      draw();
    };

    resize();
    const seen = new ResizeObserver(resize);
    seen.observe(host);
    if (anchor.current) seen.observe(anchor.current);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      seen.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [anchor, cell]);

  return <canvas ref={canvas} className="sg-dotwall" aria-hidden />;
}
