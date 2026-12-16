'use client';

import { useRef, type CSSProperties, type PointerEvent } from 'react';

import { content } from '../content';

/** The first screen: what we do, with the studios’ stickers scattered on the mat to be pushed about. */
export function Hero() {
  const { title, line, hint, stickers } = content.hero;
  return (
    <section id="hello" className="mh-hero" aria-labelledby="mh-hero-title">
      <div className="mh-stickers">
        {stickers.map((s, i) => {
          const studio = content.studios.find((x) => x.id === s.id);
          return studio ? <Sticker key={s.id} src={studio.sticker} x={s.x} y={s.y} py={('py' in s && s.py) || s.y} w={s.w} r={s.r} i={i} /> : null;
        })}
      </div>
      <div className="mh-hero-in">
        <h1 id="mh-hero-title" className="mh-hero-title">
          {title}
        </h1>
        <p className="mh-hero-line">{line}</p>
        <p className="mh-pen mh-hero-hint">{hint}</p>
      </div>
    </section>
  );
}

/** A die-cut sticker that floats a little and can be dragged anywhere on the screen. */
function Sticker({ src, x, y, py, w, r, i }: { src: string; x: number; y: number; py: number; w: number; r: number; i: number }) {
  const ref = useRef<HTMLImageElement>(null);
  const at = useRef({ x: 0, y: 0, px: 0, py: 0, on: false });

  const down = (e: PointerEvent<HTMLImageElement>) => {
    const el = ref.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    at.current = { ...at.current, px: e.clientX, py: e.clientY, on: true };
    el.setAttribute('data-drag', '');
  };
  const move = (e: PointerEvent<HTMLImageElement>) => {
    const a = at.current;
    const el = ref.current;
    if (!a.on || !el) return;
    a.x += e.clientX - a.px;
    a.y += e.clientY - a.py;
    a.px = e.clientX;
    a.py = e.clientY;
    el.style.translate = `${a.x}px ${a.y}px`;
  };
  const up = () => {
    at.current.on = false;
    ref.current?.removeAttribute('data-drag');
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="mh-sticker"
      style={{ '--x': `${x}%`, '--y': `${y}%`, '--py': `${py}%`, '--w': `${w}px`, '--r': `${r}deg`, '--d': `${i * -1.3}s` } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    />
  );
}
