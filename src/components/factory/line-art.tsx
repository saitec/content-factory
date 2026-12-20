import { Belt, Box, boxPaths, INK, LIME, Panel } from "./iso";
import { DROP, lineCamera, turn, WIDTH, type Line } from "./line";
import s from "./factory.module.css";

const draw = { fill: "#fff", stroke: INK, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** What the posts travel on. */
export function LineBack({ line: l }: { line: Line }) {
  const c = lineCamera(l);
  const { bx, by, cx, cy } = turn(l);
  const y = cy + l.c + 22;
  return (
    <svg viewBox={`0 0 ${l.w} ${l.h}`} className={s.lineArt} aria-hidden="true">
      <g {...draw} strokeWidth={l.scale < 1 ? 1.4 : 2}>
        <Belt c={c} along="y" x={0} y={-l.a - 400} z={0} length={l.a + 400} width={WIDTH} t={52} />
        <Belt c={c} along="x" x={bx} y={by} z={-DROP} length={l.b - bx} width={WIDTH} t={52} />
        <Belt c={c} along="y" x={cx} y={cy} z={-2 * DROP} length={l.c} width={WIDTH} t={52} />
        {/* The stack of finished posts. */}
        <Box c={c} x={cx - 6} y={y - 12} z={-2 * DROP - 190} w={WIDTH + 12} d={WIDTH + 24} h={22} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Box key={i} c={c} x={cx + 24 + (i % 2) * 6} y={y + 8 - (i % 2) * 6} z={-2 * DROP - 168 + i * 20.5} w={WIDTH - 54} d={WIDTH - 24} h={20.5} tone={i === 2 ? "lime" : "paper"} />
        ))}
      </g>
    </svg>
  );
}

/** The press that turns blanks into posts. It is drawn over them, so the change happens inside. */
export function LineFront({ line: l }: { line: Line }) {
  const c = lineCamera(l);
  const d = 400;
  const y0 = -l.press - d / 2;
  const [top, , side] = boxPaths(c, -36, y0, -26, WIDTH + 72, d, 214);
  const face = y0 + d;
  // The front stands astride the belt: under the slot it is open, so a post comes out over the belt, not from behind.
  const at = (x: number, z: number) => c.at(x, face, z).map((n) => Math.round(n * 10) / 10).join(" ");
  const front = `M${at(-36, 188)}L${at(WIDTH + 36, 188)}L${at(WIDTH + 36, -26)}L${at(WIDTH - 4, -26)}L${at(WIDTH - 4, 0)}L${at(4, 0)}L${at(4, -26)}L${at(-36, -26)}Z`;
  return (
    <svg viewBox={`0 0 ${l.w} ${l.h}`} className={s.lineArt} aria-hidden="true">
      <g {...draw} strokeWidth={l.scale < 1 ? 1.4 : 2}>
        <path d={front} fill="#fff" />
        <path d={side} fill="#e9ebe1" />
        <path d={top} fill={LIME} />
        {/* Slot the posts come out of. */}
        <Panel c={c} face="front" x={8} y={face} z={70} w={WIDTH - 16} h={70} r={14} fill={INK} />
        <Panel c={c} face="front" x={8} y={face} z={152} w={120} h={44} r={22} fill={LIME} />
        {[0, 1, 2].map((i) => (
          <Panel key={i} c={c} face="front" x={206 + i * 40} y={face} z={144} w={28} h={28} r={14} fill={i === 2 ? LIME : "#fff"} />
        ))}
        {/* The lid stays plain, since the name runs across it. */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Panel key={i} c={c} face="top" x={40 + i * 42} y={y0 + d - 92} z={188} w={18} h={34} r={9} fill="#c4d800" />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Panel key={i} c={c} face="side" x={WIDTH + 36} y={y0 + d - 50 - i * 78} z={140} w={46} h={92} r={14} fill="#fff" />
        ))}
      </g>
    </svg>
  );
}
