"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/*
 * One scroll engine for the whole page. Markup opts in with data attributes:
 *   data-p="exit|enter|cross|rise"  writes --progress (0..1) on the element
 *   data-speed="0.1"                parallax: translateY from +N*vh to -N*vh across the viewport (desktop, mouse)
 *   data-t="tx0,tx1,ty0,ty1,r0,r1"  drift + turn across the viewport
 *   data-inview                     adds .is-inview once (tiles)
 *   data-fade                        fades in once (characters)
 *   data-ribbon                     the green ribbon, drawn as you scroll
 *   data-rail="speed,dir"           marquee row
 */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** y for x on a cubic-bezier(x1,y1,x2,y2) curve. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const f = (t: number, a: number, b: number) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (f(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return f((lo + hi) / 2, y1, y2);
  };
}
const slowStart = bezier(0.952, 0.017, 0.744, 0.69);

export function Fx() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".fl");
    if (!root) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover)").matches;
    const q = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));

    const lenis = reduce ? null : new Lenis({ lerp: 0.1 });

    // once-only reveals
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          seen.unobserve(el);
          el.classList.add(el.hasAttribute("data-fade") ? "is-in" : "is-inview");
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    q("[data-inview],[data-fade]").forEach((el) => seen.observe(el));

    const prog = q("[data-p]");
    const speeds = q("[data-speed]");
    const drifts = q("[data-t]").map((el) => ({ el, v: (el.dataset.t ?? "").split(",").map(Number) }));
    const ribbon = root.querySelector<HTMLElement>("[data-ribbon]");
    const strokes = (name: string) => q<SVGPathElement>(`[data-ribbon] [data-s="${name}"]`);
    const draw = (paths: SVGPathElement[], amount: number) => {
      for (const p of paths) {
        p.style.visibility = amount <= 0.0005 ? "hidden" : "visible";
        p.style.strokeDashoffset = String(1 - amount);
      }
    };
    const rails = q("[data-rail]").map((el) => {
      const [speed, dir] = (el.dataset.rail ?? "0.35,1").split(",").map(Number);
      return { el, track: el.firstElementChild as HTMLElement, speed, dir, x: 0, w: 0 };
    });
    const measure = () => {
      for (const r of rails) r.w = (r.track.firstElementChild as HTMLElement).offsetWidth;
    };
    measure();
    addEventListener("resize", measure);

    let raf = 0;
    let lastY = scrollY;
    let scrollDir = 1;
    const frame = (time: number) => {
      lenis?.raf(time);
      const vh = innerHeight;
      const desktop = innerWidth >= 1000;
      if (scrollY !== lastY) scrollDir = scrollY > lastY ? 1 : -1;
      lastY = scrollY;

      for (const el of prog) {
        const r = el.getBoundingClientRect();
        const mode = el.dataset.p;
        let p = 0;
        if (mode === "exit") p = -r.top / r.height;
        else if (mode === "enter") p = (vh - r.top) / r.height;
        else if (mode === "cross") p = (vh - r.top) / (vh + r.height);
        else if (mode === "rise") p = (vh - r.top) / (vh * 0.6);
        el.style.setProperty("--progress", clamp(p).toFixed(4));
      }

      const move = desktop && fine && !reduce;
      for (const el of speeds) {
        if (!move) {
          el.style.transform = "";
          continue;
        }
        const prev = Number(el.dataset.ty ?? 0);
        const r = el.getBoundingClientRect();
        const centre = r.top - prev + r.height / 2;
        const k = clamp((vh / 2 - centre) / ((vh + r.height) / 2), -1, 1);
        const ty = -Number(el.dataset.speed) * vh * k;
        el.dataset.ty = String(ty);
        el.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
      }
      for (const { el, v } of drifts) {
        if (!move) {
          el.style.transform = "";
          continue;
        }
        const r = (el.parentElement as HTMLElement).getBoundingClientRect();
        const top = r.top + (el.offsetTop || 0);
        const p = clamp((vh - top) / (vh + el.offsetHeight));
        const mix = (a: number, b: number) => a + (b - a) * p;
        el.style.transform = `translate(${mix(v[0], v[1]).toFixed(1)}px,${mix(v[2], v[3]).toFixed(1)}px) rotate(${mix(v[4], v[5]).toFixed(2)}deg)`;
      }

      if (ribbon) {
        const r = ribbon.getBoundingClientRect();
        // 0 when the top is 27% of a screen below the fold, 1 when the bottom reaches the fold
        const p = reduce ? 1 : clamp((vh * 1.27 - r.top) / (r.height + vh * 0.27));
        if (desktop) {
          const t = p * 1.9;
          draw(strokes("main"), 0.05 + 0.95 * slowStart(clamp(t / 0.9)));
          draw(strokes("second"), clamp(t - 0.9));
          for (const s of strokes("shade")) s.style.opacity = String(clamp((t - 0.95) / 0.15));
        } else {
          const t = p * 2;
          draw(strokes("m-main"), 0.001 + 0.999 * clamp(t) ** 2);
          draw(strokes("m-end"), clamp(t - 1));
          for (const s of strokes("m-shade")) s.style.opacity = String(clamp((t - 1.05) / 0.15) * 0.5);
        }
      }

      if (!reduce) {
        const boost = 1 + Math.abs(lenis?.velocity ?? 0) * 0.3;
        for (const r of rails) {
          const b = r.el.getBoundingClientRect();
          if (b.bottom < 0 || b.top > vh || !r.w) continue;
          r.x += r.speed * boost * r.dir * scrollDir;
          if (r.x > 0) r.x -= r.w;
          if (r.x < -r.w) r.x += r.w;
          r.track.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // in-page links ride the smooth scroll
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = a && document.querySelector<HTMLElement>(a.getAttribute("href") ?? "");
      if (!a || !target || !lenis) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -100 });
    };
    root.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", measure);
      root.removeEventListener("click", onClick);
      seen.disconnect();
      lenis?.destroy();
    };
  }, []);

  return null;
}
