import { Logo } from "@/components/brand/logo";
import { Belt, boxPaths, Cart, Crate, Drum, INK, Legs, LIME, Panel, Van } from "./iso";
import { HIGH, lineCamera, MACHINE, turn, vanAt, WIDTH, type Line } from "./line";
import s from "./factory.module.css";

const draw = { fill: "#fff", stroke: INK, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const thin = (l: Line) => (l.scale < 1 ? 1.4 : 2);

/** The floor's tiles, fading out before the next part of the page. */
function Tiles({ l }: { l: Line }) {
  const c = lineCamera(l);
  const line = (a: [number, number], b: [number, number]) => `M${c.at(...a).map(Math.round)}L${c.at(...b).map(Math.round)}`;
  const out: string[] = [];
  for (let i = -3000; i <= 3400; i += 200) out.push(line([i, -3000], [i, 3400]), line([-3000, i], [3400, i]));
  const id = `tiles-${l.w}`;
  return (
    <>
      <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.78" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id={id} maskUnits="userSpaceOnUse" x={-l.w} y={-400} width={l.w * 3} height={l.h + 400}>
        <rect x={-l.w} y={-400} width={l.w * 3} height={l.h + 400} fill={`url(#${id}-fade)`} stroke="none" />
      </mask>
      <path d={out.join("")} fill="none" stroke="#e8ebdf" strokeWidth={1.5} mask={`url(#${id})`} />
    </>
  );
}

/** What the posts travel on, and all that stands behind it. */
export function LineBack({ line: l }: { line: Line }) {
  const c = lineCamera(l);
  const { bx, by, cx, cy } = turn(l);
  const [za, zb, zc] = HIGH;
  const t = 44;
  const wide = l.w > 500;
  const under = (n: number) => [14, WIDTH - 30].map((x): [number, number] => [x, n]);
  const beside = (n: number) => [by + 14, by + WIDTH - 30].map((y): [number, number] => [n, y]);
  return (
    <svg viewBox={`0 0 ${l.w} ${l.h}`} className={s.lineArt} aria-hidden="true">
      <g {...draw} strokeWidth={thin(l)}>
        <Tiles l={l} />
        {wide && (
          <>
            <Crate c={c} x={500} y={-420} s={170} />
            <Crate c={c} x={500} y={-420} z={130} s={170} />
            <Crate c={c} x={676} y={-420} s={170} />
            <Crate c={c} x={500} y={-244} s={170} />
            <Drum c={c} x={960} y={-250} r={92} h={190} />
            <Drum c={c} x={1060} y={-70} r={92} h={150} tone="lime" />
          </>
        )}
        <Legs c={c} h={za - t + 4} at={[-900, -520].flatMap(under)} />
        <Belt c={c} along="y" x={0} y={-l.back - 300} z={za} length={l.back + 300 + l.a} width={WIDTH} t={t} />
        <Legs c={c} h={zb - t + 4} at={[40, l.b - 60].flatMap(beside)} />
        <Belt c={c} along="x" x={bx} y={by} z={zb} length={l.b - bx} width={WIDTH} t={t} />
        <Legs c={c} h={zc - t + 4} at={[cy + 40, cy + l.c - 170].flatMap((y) => under(y).map(([x, v]): [number, number] => [x + cx, v]))} />
        <Belt c={c} along="y" x={cx} y={cy} z={zc} length={l.c} width={WIDTH} t={t} />
      </g>
    </svg>
  );
}

/** The machine that turns blanks into posts. Blanks go in behind it; finished posts are drawn over it. */
export function LineMachine({ line: l }: { line: Line }) {
  const c = lineCamera(l);
  const { side, deep, h, slot } = MACHINE;
  const [za] = HIGH;
  const x = -side;
  const w = WIDTH + 2 * side;
  const [top, front, right] = boxPaths(c, x, -deep, 0, w, deep, h);
  const p = (...v: [number, number, number]) => c.at(...v).map((n) => Math.round(n * 10) / 10).join(" ");
  // The belt comes out of the slot, so the front is drawn round it.
  const on = `M${p(0, 0, za + 2)}L${p(WIDTH, 0, za + 2)}L${p(WIDTH, 0, za - 44)}L${p(WIDTH, l.a, za - 44)}L${p(WIDTH, l.a + 40, za - 60)}L${p(-40, l.a + 80, za - 60)}L${p(0, l.a, za)}Z`;
  const id = `out-${l.w}`;
  return (
    <svg viewBox={`0 0 ${l.w} ${l.h}`} className={s.lineArt} aria-hidden="true">
      <g {...draw} strokeWidth={thin(l)}>
        <path d={front} fill="#f6f7f1" />
        <path d={right} fill="#e9ebe1" />
        <path d={top} fill={LIME} />
        {/* Looking in through the slot: the back of the inside, and its left wall. */}
        <Panel c={c} face="front" x={0} y={0} z={za + slot} w={WIDTH} h={slot} fill="#c9cfb8" />
        <clipPath id={`in-${l.w}`}>
          <path d={`M${p(0, 0, za)}L${p(WIDTH, 0, za)}L${p(WIDTH, 0, za + slot)}L${p(0, 0, za + slot)}Z`} />
        </clipPath>
        <path clipPath={`url(#in-${l.w})`} d={`M${p(0, 0, za)}L${p(0, -90, za)}L${p(0, -90, za + slot)}L${p(0, 0, za + slot)}Z`} fill="#aeb79b" />
        <Panel c={c} face="front" x={0} y={0} z={h - 20} w={96} h={32} r={16} fill={LIME} />
        {[0, 1, 2].map((i) => (
          <Panel key={i} c={c} face="front" x={WIDTH - 108 + i * 39} y={0} z={h - 20} w={30} h={30} r={15} fill={i === 1 ? LIME : "#fff"} />
        ))}
        {/* On a wide screen the lid stays plain, since the name runs across it. */}
        {(l.w > 500 ? [] : [0, 1, 2, 3, 4]).map((i) => (
          <Panel key={i} c={c} face="top" x={x + 40 + i * 42} y={-76} z={h} w={18} h={44} r={9} fill="#c4d800" />
        ))}
        <Panel c={c} face="side" x={x + w} y={-40} z={h - 190} w={deep - 80} h={120} r={20} fill="#fff" />
        <Panel c={c} face="side" x={x + w} y={-64} z={h - 218} w={96} h={30} r={15} fill={LIME} />
        <Panel c={c} face="side" x={x + w} y={-64} z={h - 258} w={150} h={30} r={15} fill={INK} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Panel key={i} c={c} face="side" x={x + w} y={-40} z={h - 340 - i * 26} w={deep - 80} h={9} r={4.5} fill={INK} line={false} />
        ))}
        <clipPath id={id}>
          <path d={on} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <Belt c={c} along="y" x={0} y={-l.back - 300} z={za} length={l.back + 300 + l.a} width={WIDTH} t={44} />
        </g>
        <path d={`M${p(WIDTH, 0, za)}L${p(WIDTH, 0, za - 44)}`} />
      </g>
    </svg>
  );
}

/** The van that takes them out, and what stands nearest. */
export function LineFront({ line: l }: { line: Line }) {
  const c = lineCamera(l);
  const { cx } = turn(l);
  const y = vanAt(l);
  const w = WIDTH + 56;
  const h = HIGH[2] + 256;
  const wide = l.w > 500;
  return (
    <svg viewBox={`0 0 ${l.w} ${l.h}`} className={s.lineArt} aria-hidden="true">
      <g {...draw} strokeWidth={thin(l)}>
        {wide && (
          <>
            <Cart c={c} x={-70} y={640}>
              <Crate c={c} x={-20} y={664} z={78} s={160} />
              <Crate c={c} x={-20} y={664} z={208} s={160} />
            </Cart>
          </>
        )}
        <Van c={c} x={cx - 28} y={y} w={w} h={h} tail={l.tail}>
          <g transform={c.matrix("side", cx - 28 + w, y + l.tail - 44, h - 48)} color={INK} stroke="none">
            <svg width={l.tail - 88} height={(l.tail - 88) * 0.563}>
              <Logo title="" />
            </svg>
          </g>
        </Van>
      </g>
    </svg>
  );
}
