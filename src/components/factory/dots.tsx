import s from "./factory.module.css";

/** A loose patch of signal: small dots, with a play mark here and there that comes and goes. */
export function Dots({ cols, rows, seed, className = "" }: { cols: number; rows: number; seed: number; className?: string }) {
  const G = 32;
  // A fixed shuffle, so the server and the browser draw the same patch.
  const pick = (i: number) => {
    const v = Math.sin((i + 1) * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  return (
    <svg viewBox={`0 0 ${cols * G} ${rows * G}`} width={cols * G} height={rows * G} className={`${s.dots} ${className}`} aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = (i % cols) * G + G / 2;
        const y = Math.floor(i / cols) * G + G / 2;
        const edge = Math.hypot((x / (cols * G) - 0.5) * 2, (y / (rows * G) - 0.5) * 2);
        const v = pick(i);
        if (v < edge * 0.75) return null;
        if (v > 0.93) return <path key={i} d={`M${x - 5} ${y - 7}l12 7l-12 7z`} className={s.dotsPlay} style={{ animationDelay: `${(-pick(i + 99) * 6).toFixed(2)}s` }} />;
        return pick(i + 500) > 0.35 ? <circle key={i} cx={x} cy={y} r={7} /> : <rect key={i} x={x - 6} y={y - 6} width={12} height={12} />;
      })}
    </svg>
  );
}
