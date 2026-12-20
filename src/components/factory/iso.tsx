/**
 * A small drawing kit for the line-drawn factory. Things are placed in plain 3D units and drawn
 * flat: x runs down to the right, y runs down to the left, z is up. There is no perspective, so
 * any face is one 2D matrix and photos can sit on it exactly.
 */
type P2 = [number, number];
type P3 = [x: number, y: number, z: number];
export type Face = "top" | "front" | "side";

const r1 = (n: number) => Math.round(n * 10) / 10;
const r4 = (n: number) => Math.round(n * 1e4) / 1e4;

export type Camera = ReturnType<typeof camera>;

export function camera(yaw: number, pitch: number, scale = 1, origin: P2 = [0, 0]) {
  const a = (yaw * Math.PI) / 180;
  const p = (pitch * Math.PI) / 180;
  const X: P2 = [Math.cos(a) * scale, Math.sin(a) * Math.sin(p) * scale];
  const Y: P2 = [-Math.sin(a) * scale, Math.cos(a) * Math.sin(p) * scale];
  const Z: P2 = [0, -Math.cos(p) * scale];
  const at = (x: number, y: number, z = 0): P2 => [
    origin[0] + x * X[0] + y * Y[0] + z * Z[0],
    origin[1] + x * X[1] + y * Y[1] + z * Z[1],
  ];
  /** The two directions of a face, as the first four numbers of a CSS or SVG matrix: right, then down. */
  const basis = (face: Face) => {
    const [u, v] = face === "top" ? [X, Y] : face === "front" ? [X, [0, -Z[1]]] : [[-Y[0], -Y[1]], [0, -Z[1]]];
    return [u[0], u[1], v[0], v[1]].map(r4).join(",");
  };
  const matrix = (face: Face, x: number, y: number, z = 0) => `matrix(${basis(face)},${at(x, y, z).map(r1).join(",")})`;
  return { at, basis, matrix, scale };
}

export const INK = "#0b1f12";
export const LIME = "#e7ff07";
const PALE = "#f6f7f1";
const SHADE = "#e9ebe1";

/** Three fills, for the top, the face toward the lower left, and the face toward the lower right. */
export type Tone = "paper" | "lime" | "ink" | "floor";
const TONES: Record<Tone, [string, string, string]> = {
  paper: ["#ffffff", PALE, SHADE],
  lime: [LIME, "#dbf200", "#c4d800"],
  ink: ["#1d3a27", "#12291a", INK],
  floor: ["#fbfcf7", PALE, SHADE],
};

const path = (pts: P2[]) => `M${pts.map((p) => p.map(r1).join(" ")).join("L")}Z`;

export function boxPaths(c: Camera, x: number, y: number, z: number, w: number, d: number, h: number) {
  const p = (...v: P3) => c.at(...v);
  return [
    path([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)]),
    path([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)]),
    path([p(x + w, y + d, z + h), p(x + w, y, z + h), p(x + w, y, z), p(x + w, y + d, z)]),
  ];
}

export type BoxProps = { c: Camera; x: number; y: number; z?: number; w: number; d: number; h: number; tone?: Tone };

export function Box({ c, x, y, z = 0, w, d, h, tone = "paper" }: BoxProps) {
  return (
    <g>
      {boxPaths(c, x, y, z, w, d, h).map((d2, i) => (
        <path key={i} d={d2} fill={TONES[tone][i]} />
      ))}
    </g>
  );
}

/** A flat rounded panel lying on a face: w and h are measured on the face itself. */
export function Panel({ c, face, x, y, z = 0, w, h, r = 0, fill, line = true }: { c: Camera; face: Face; x: number; y: number; z?: number; w: number; h: number; r?: number; fill: string; line?: boolean }) {
  return <rect transform={c.matrix(face, x, y, z)} width={w} height={h} rx={r} fill={fill} stroke={line ? undefined : "none"} />;
}

function hull(pts: P2[]): P2[] {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P2[]) => {
    const out: P2[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(s), ...half(s.reverse())];
}

/** A belt with round ends. `along` is the way it runs; x, y, z is its near-the-back corner, z being the top of the belt. */
export function Belt({ c, along, x, y, z, length, width, t = 44, rollers = 110 }: { c: Camera; along: "x" | "y"; x: number; y: number; z: number; length: number; width: number; t?: number; rollers?: number }) {
  const r = t / 2;
  const ends: P2[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    ends.push([r - r * Math.sin(a), z - r + r * Math.cos(a)], [length - r + r * Math.sin(a), z - r + r * Math.cos(a)]);
  }
  const body = hull(ends.flatMap(([l, h]) => (along === "x" ? [c.at(x + l, y, h), c.at(x + l, y + width, h)] : [c.at(x, y + l, h), c.at(x + width, y + l, h)])));
  // The long side that faces the viewer, with the rollers showing in it.
  const side = along === "x" ? c.matrix("front", x, y + width, z) : c.matrix("side", x + width, y + length, z);
  const count = Math.max(2, Math.round((length - t) / rollers) + 1);
  const rail = along === "x" ? [c.at(x + r, y + 14, z), c.at(x + length - r, y + 14, z), c.at(x + r, y + width - 14, z), c.at(x + length - r, y + width - 14, z)] : [c.at(x + 14, y + r, z), c.at(x + 14, y + length - r, z), c.at(x + width - 14, y + r, z), c.at(x + width - 14, y + length - r, z)];
  return (
    <g>
      <path d={path(body)} fill="#fff" />
      <path d={`M${rail[0].map(r1)}L${rail[1].map(r1)}M${rail[2].map(r1)}L${rail[3].map(r1)}`} fill="none" strokeWidth={1.2} opacity={0.45} />
      <g transform={side}>
        <rect width={length} height={t} rx={r} fill={SHADE} />
        {Array.from({ length: count }, (_, i) => (
          <circle key={i} cx={r + (i * (length - t)) / (count - 1)} cy={r} r={r * 0.56} fill={LIME} />
        ))}
      </g>
    </g>
  );
}

/** Thin square posts under a belt or a table. */
export function Legs({ c, at, h, size = 16 }: { c: Camera; at: P2[]; h: number; size?: number }) {
  return (
    <>
      {at.map(([x, y]) => (
        <Box key={`${x},${y}`} c={c} x={x} y={y} w={size} d={size} h={h} />
      ))}
    </>
  );
}

/** A crate with a lime grip on each face you can see. */
export function Crate({ c, x, y, z = 0, s = 150, h = 130 }: { c: Camera; x: number; y: number; z?: number; s?: number; h?: number }) {
  const g = s * 0.34;
  return (
    <g>
      <Box c={c} x={x} y={y} z={z} w={s} d={s} h={h} />
      <Panel c={c} face="front" x={x + (s - g) / 2} y={y + s} z={z + h * 0.72} w={g} h={s * 0.1} r={s * 0.05} fill={LIME} />
      <Panel c={c} face="side" x={x + s} y={y + (s + g) / 2} z={z + h * 0.72} w={g} h={s * 0.1} r={s * 0.05} fill={LIME} />
    </g>
  );
}

/** An upright drum: a circle on the floor, lifted. */
export function Drum({ c, x, y, r, h, tone = "paper" }: { c: Camera; x: number; y: number; r: number; h: number; tone?: Tone }) {
  const ring = (z: number) => Array.from({ length: 40 }, (_, i): P2 => c.at(x + r * Math.cos((i / 20) * Math.PI), y + r * Math.sin((i / 20) * Math.PI), z));
  return (
    <g>
      <path d={path(hull([...ring(0), ...ring(h)]))} fill={TONES[tone][1]} />
      <path d={path(ring(h))} fill={TONES[tone][0]} />
      <path d={path(ring(h).map(([px, py]): P2 => [px, py + 9 * c.scale]))} fill="none" opacity={0.4} strokeWidth={1.2} />
      <path d={path(ring(h))} fill={TONES[tone][0]} />
    </g>
  );
}

/** A wheel standing upright. Its face is toward the lower left, or toward the lower right on the side of a van. */
function Wheel({ c, x, y, r, face = "front" }: { c: Camera; x: number; y: number; r: number; face?: "front" | "side" }) {
  const front = face === "front";
  const ring = (out: number) =>
    Array.from({ length: 40 }, (_, i): P2 => {
      const a = r * Math.cos((i / 20) * Math.PI);
      const z = r + r * Math.sin((i / 20) * Math.PI);
      return front ? c.at(x + a, y + out, z) : c.at(x + out, y + a, z);
    });
  return (
    <g>
      <path d={path(hull([...ring(0), ...ring(34)]))} fill="#c4d800" />
      <g transform={front ? c.matrix("front", x, y + 34, r) : c.matrix("side", x + 34, y, r)}>
        <circle r={r} fill={LIME} />
        <circle r={r * 0.42} fill="#fff" />
      </g>
    </g>
  );
}

/** A delivery van driving toward the lower left. x, y is the back corner of its box; `tail` is how long the box is. */
export function Van({ c, x, y, w, h, tail, children }: { c: Camera; x: number; y: number; w: number; h: number; tail: number; children?: React.ReactNode }) {
  const end = y + tail;
  const cab = h * 0.62;
  return (
    <g>
      <Wheel c={c} face="side" x={x} y={y + 82} r={46} />
      <Wheel c={c} face="side" x={x} y={end + 62} r={46} />
      <Box c={c} x={x} y={y} z={46} w={w} d={tail} h={h - 46} />
      <Box c={c} x={x} y={end} z={46} w={w} d={126} h={cab - 46} tone="lime" />
      <Panel c={c} face="front" x={x + 22} y={end + 126} z={cab - 18} w={w - 44} h={cab * 0.34} r={14} fill={INK} />
      <Panel c={c} face="front" x={x + 22} y={end + 126} z={92} w={44} h={22} r={11} fill="#fff" />
      <Panel c={c} face="front" x={x + w - 66} y={end + 126} z={92} w={44} h={22} r={11} fill="#fff" />
      <Panel c={c} face="side" x={x + w} y={end + 108} z={cab - 18} w={88} h={cab * 0.34} r={14} fill={INK} />
      {children}
      <Wheel c={c} face="side" x={x + w - 30} y={y + 82} r={46} />
      <Wheel c={c} face="side" x={x + w - 30} y={end + 62} r={46} />
    </g>
  );
}

/** A low trolley on lime wheels; children are drawn on its deck. */
export function Cart({ c, x, y, w = 340, d = 210, children }: { c: Camera; x: number; y: number; w?: number; d?: number; children?: React.ReactNode }) {
  return (
    <g>
      <Wheel c={c} x={x + 64} y={y - 6} r={44} />
      <Wheel c={c} x={x + w - 64} y={y - 6} r={44} />
      <Box c={c} x={x} y={y} z={52} w={w} d={d} h={26} />
      {children}
      <Wheel c={c} x={x + 64} y={y + d - 20} r={44} />
      <Wheel c={c} x={x + w - 64} y={y + d - 20} r={44} />
      <Box c={c} x={x} y={y + 10} z={78} w={14} d={14} h={230} />
      <Box c={c} x={x} y={y + d - 24} z={78} w={14} d={14} h={230} />
      <Box c={c} x={x} y={y + 10} z={296} w={14} d={d - 20} h={14} />
    </g>
  );
}
