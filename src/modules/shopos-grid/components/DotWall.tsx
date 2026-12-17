"use client";

import { useEffect, useRef } from "react";

/** Cells between plus marks, and the length of a plus's arm. */
const PER = 12;
const ARM = 5;
/** How far the pointer reaches, and how far a dot moves away from it. */
const REACH = 120;
const PUSH = 26;
const DOT = "rgba(0, 0, 0, 0.16)";
const CROSS = "rgba(0, 0, 0, 0.3)";

/**
 * The Warehouse sign-in's wall, for the user's own site, behind the whole white page: one dot per
 * cell, a plus every twelfth cell, and the dots near the pointer move away from it and settle
 * back. The grid starts on the top-left corner of the block marked data-anchor, so a plus sits on
 * each corner of the block of logos; `cell` sets how far apart the dots are.
 *
 * The wall itself is the page's own background (one square, repeated), so it is as long as the
 * page and scrolls with it. Only the patch round the pointer is drawn live, on a canvas the size
 * of the screen that stays put while the page scrolls.
 */
export function DotWall({ cell }: { cell: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const host = wrap.current?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx) return;
    const anchor = host.querySelector<HTMLElement>("[data-anchor]") ?? host;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const g = cell;
    const G = g * PER;
    let W = 0;
    let H = 0;
    // Where the pointer is on the screen, where its effect is (a little late), how strong it is.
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

    // The part that never moves: one square, set as the page's background from the anchor.
    const lay = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const t = document.createElement("canvas");
      t.width = t.height = Math.round(G * dpr);
      const c = t.getContext("2d");
      if (c) {
        c.scale(dpr, dpr);
        c.fillStyle = DOT;
        for (let y = g / 2; y < G; y += g)
          for (let x = g / 2; x < G; x += g)
            c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
        c.fillStyle = CROSS;
        for (const x of [0, G]) for (const y of [0, G]) plus(c, x, y);
        host.style.backgroundImage = `url(${t.toDataURL()})`;
        host.style.backgroundSize = `${G}px ${G}px`;
      }
    };
    const place = () => {
      const r = host.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      host.style.backgroundPosition = `${a.left - r.left}px ${a.top - r.top}px`;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const v = cv.getBoundingClientRect();
      W = v.width;
      H = v.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Round the pointer the wall is painted over and its dots drawn again, moved away from it.
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      if (pow < 0.01) return;
      const v = cv.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      const ox = mod(a.left - v.left, G);
      const oy = mod(a.top - v.top, G);
      const mx0 = sx - v.left;
      const my0 = sy - v.top;
      const c0 = Math.floor((mx0 - REACH - ox) / g);
      const c1 = Math.ceil((mx0 + REACH - ox) / g);
      const r0 = Math.floor((my0 - REACH - oy) / g);
      const r1 = Math.ceil((my0 + REACH - oy) / g);
      const x0 = ox + c0 * g;
      const y0 = oy + r0 * g;
      const w = (c1 - c0) * g;
      const h = (r1 - r0) * g;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, w, h);
      ctx.clip();
      ctx.fillStyle = "#fff";
      ctx.fillRect(x0, y0, w, h);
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
          const dx = x - mx0;
          const dy = y - my0;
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
      px = e.clientX;
      py = e.clientY;
      inside = true;
      run();
    };
    const leave = () => {
      inside = false;
      run();
    };
    // The page moves under a still pointer: keep the patch on the wall's own dots.
    const scroll = () => {
      if (pow >= 0.01) run();
    };
    const resize = () => {
      place();
      draw();
    };

    lay();
    resize();
    const seen = new ResizeObserver(resize);
    seen.observe(host);
    seen.observe(anchor);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      seen.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [cell]);

  return (
    <div ref={wrap} className="sg-dotwall" aria-hidden>
      <canvas ref={canvas} />
    </div>
  );
}
