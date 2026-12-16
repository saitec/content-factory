"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { services } from "../_content/site";
import { BASE, connectHref } from "./paths";
import { Chips, Rise } from "./reveal";

/** One picture per service, in the same CGI world as the flock film. */
const PICS: Record<string, string> = {
  "01": "/herdunherd/home/services/herd-reading.jpg",
  "02": "/herdunherd/home/services/social.jpg",
  "03": "/herdunherd/home/services/film.jpg",
  "04": "/herdunherd/home/services/production.jpg",
};

/** Darkest to lightest. */
const RAMP = " .:-=+*#%@";
const CELL = 9;

/**
 * Draws a picture as ASCII over itself, then dissolves the characters cell by cell to show the picture
 * underneath. Each cell has its own random moment, so the image surfaces from the type, not as a wipe.
 */
function AsciiPic({ src, when }: { src: string; when: "now" | "seen" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(when === "now");

  // On touch screens the picture surfaces when its line scrolls into view.
  useEffect(() => {
    const cv = canvas.current;
    if (when !== "seen" || !cv) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.4 });
    io.observe(cv);
    return () => io.disconnect();
  }, [when]);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !on) return;
    let raf = 0;
    let dead = false;
    const img = new window.Image();
    img.src = src;
    img.decode().then(() => {
      if (dead) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(W / CELL);
      const rows = Math.ceil(H / CELL);
      // Sample the picture at one pixel per cell, cropped to cover like the <img> under it.
      const probe = document.createElement("canvas");
      probe.width = cols;
      probe.height = rows;
      const pc = probe.getContext("2d")!;
      const s = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
      pc.drawImage(img, (cols - img.naturalWidth * s) / 2, (rows - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
      const px = pc.getImageData(0, 0, cols, rows).data;
      const at = Array.from({ length: cols * rows }, () => Math.random() * 0.7);
      const mono = getComputedStyle(cv).fontFamily;
      ctx.font = `${CELL + 2}px ${mono}`;
      ctx.textBaseline = "top";
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t0 = performance.now();
      const draw = (now: number) => {
        // Hold the type for a beat, then dissolve it over ~0.7s.
        const t = still ? 2 : (now - t0 - 260) / 700;
        ctx.clearRect(0, 0, W, H);
        let left = 0;
        for (let i = 0; i < cols * rows; i++) {
          if (t > at[i] + 0.3) continue;
          left++;
          const x = (i % cols) * CELL;
          const y = Math.floor(i / cols) * CELL;
          const r = px[i * 4];
          const g = px[i * 4 + 1];
          const b = px[i * 4 + 2];
          const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
          ctx.fillStyle = "#0d0d0e";
          ctx.fillRect(x, y, CELL, CELL);
          // Pink type for pink wool, cream for everything else.
          ctx.fillStyle = r - g > 28 ? "#e83e9c" : "#f1ede7";
          ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(l * RAMP.length))], x, y - 1);
        }
        if (left) raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
    };
  }, [src, on]);

  return (
    <span className="apic">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small hover picture, drawn over by the canvas */}
      <img src={src} alt="" loading="lazy" />
      <canvas ref={canvas} className="mono" aria-hidden="true" />
    </span>
  );
}

/**
 * What we make, as terminal lines: number, name, a dotted leader and an arrow. Pointing at a line shows
 * its picture beside the pointer, surfacing from ASCII. On touch screens each line carries its picture.
 */
export function AsciiServices() {
  const list = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<string | null>(null);

  // The picture trails the pointer a little, so it feels held rather than pinned.
  useEffect(() => {
    const ul = list.current;
    const el = card.current;
    if (!ul || !el || !window.matchMedia("(hover: hover)").matches) return;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(tx - x) * 0.02}deg)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = ul.getBoundingClientRect();
      tx = e.clientX - r.left + 28;
      ty = e.clientY - r.top - 160;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const enter = (e: PointerEvent) => {
      move(e);
      x = tx;
      y = ty;
    };
    ul.addEventListener("pointermove", move);
    ul.addEventListener("pointerenter", enter);
    return () => {
      cancelAnimationFrame(raf);
      ul.removeEventListener("pointermove", move);
      ul.removeEventListener("pointerenter", enter);
    };
  }, []);

  return (
    <section className="offer" aria-labelledby="hu-offer">
      <p className="kicker mono">What we make</p>
      <Chips as="h2" id="hu-offer" size="lg" words={["Four", "things,", { t: "done", tone: "pink" }, { t: "properly.", tone: "pink" }]} />
      <div ref={list} className="al-wrap" onPointerLeave={() => setHot(null)}>
        <Rise as="ul" className="ascii-list stagger">
        {services.map((s, k) => (
          <li key={s.n} style={{ "--k": k } as CSSProperties}>
            <Link href={`${BASE}/services#svc-${s.n}`} onPointerEnter={() => setHot(s.n)} onFocus={() => setHot(s.n)} onBlur={() => setHot(null)}>
              <span className="al-row mono">
                <span className="al-n">[{s.n}]</span>
                <span className="al-t">{s.title}</span>
                <span className="al-dots" aria-hidden="true">
                  {"·".repeat(160)}
                </span>
                <span className="al-go" aria-hidden="true">
                  →
                </span>
              </span>
              <span className="al-d">{s.short}</span>
              <span className="al-inline" aria-hidden="true">
                <AsciiPic src={PICS[s.n]} when="seen" />
              </span>
            </Link>
          </li>
        ))}
        </Rise>
        <div ref={card} className={`al-card${hot ? " is-on" : ""}`} aria-hidden="true">
          {hot && <AsciiPic key={hot} src={PICS[hot]} when="now" />}
        </div>
      </div>
      <Link href={connectHref} className="talk-link">
        Talk to us →
      </Link>
    </section>
  );
}
