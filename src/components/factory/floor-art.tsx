import { Belt, Box, boxPaths, Cart, Crate, Drum, INK, Legs, LIME, Panel } from "./iso";
import { BELT, BIN, BOARD, cam as c, COPIER, PUSHER, SCANNER, SHELF, WORLD } from "./floor-plan";
import s from "./factory.module.css";

const draw = { fill: "#fff", stroke: INK, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const legs = (xs: number[]) => xs.flatMap((x): [number, number][] => [[x, BELT.y + 6], [x, BELT.y + BELT.width - 22]]);
const line = (a: [number, number, number], b: [number, number, number]) => `M${c.at(...a).map(Math.round)}L${c.at(...b).map(Math.round)}`;

function Tiles() {
  const out: string[] = [];
  for (let x = -1600; x <= 7200; x += 200) out.push(line([x, -1800, 0], [x, 1800, 0]));
  for (let y = -1800; y <= 1800; y += 200) out.push(line([-1600, y, 0], [7200, y, 0]));
  return <path d={out.join("")} fill="none" stroke="#e8ebdf" strokeWidth={1.5} />;
}

function Dashes({ y, from, to }: { y: number; from: number; to: number }) {
  const n = Math.floor((to - from) / 170);
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Panel key={i} c={c} face="top" x={from + i * 170} y={y} w={96} h={26} r={4} fill="#fff" />
      ))}
    </>
  );
}

/** A pile of crates: one list of [column, row, how many high]. */
function Crates({ x, y, plan, size = 160 }: { x: number; y: number; plan: [number, number, number][]; size?: number }) {
  return (
    <>
      {plan.map(([i, j, n]) =>
        Array.from({ length: n }, (_, k) => <Crate key={`${i}${j}${k}`} c={c} x={x + i * (size + 6)} y={y + j * (size + 6)} z={k * 130} s={size} />),
      )}
    </>
  );
}

type ArchProps = { x: number; w: number; h: number; lid: "lime" | "paper" };
const archBox = (x: number, w: number, h: number) => boxPaths(c, x, BELT.y - 70, 0, w, BELT.width + 140, h);

/** The side of a machine that posts come out of. It is drawn under them, and the belt runs on from its slot. */
function ArchSide({ x, w, h }: ArchProps) {
  const end = x + w;
  const p = (...v: [number, number, number]) => c.at(...v).map(Math.round).join(" ");
  const on = `M${p(end, BELT.y - 4, BELT.z + 3)}L${p(end, BELT.y + BELT.width, BELT.z + 3)}L${p(end, BELT.y + BELT.width, BELT.z - 60)}L${p(end + 700, BELT.y + BELT.width, BELT.z - 60)}L${p(end + 700, BELT.y - 4, BELT.z + 3)}Z`;
  return (
    <g>
      <path d={archBox(x, w, h)[2]} fill="#e9ebe1" />
      <Panel c={c} face="side" x={end} y={BELT.y + BELT.width + 10} z={BELT.z + 272} w={BELT.width + 20} h={274} r={26} fill={INK} />
      <Panel c={c} face="side" x={end} y={BELT.y + BELT.width + 10} z={h - 34} w={BELT.width + 20} h={34} r={17} fill={LIME} />
      <clipPath id={`belt-${x}`}>
        <path d={on} />
      </clipPath>
      <g clipPath={`url(#belt-${x})`}>
        <LongBelt />
      </g>
      <path d={line([end, BELT.y + BELT.width, BELT.z], [end, BELT.y + BELT.width, BELT.z - 44])} />
    </g>
  );
}

const LongBelt = () => <Belt c={c} along="x" x={BELT.from} y={BELT.y} z={BELT.z} length={BELT.to - BELT.from} width={BELT.width} rollers={125} />;

/** The top and front of a machine: posts pass behind them. */
function Arch({ x, w, h, lid }: ArchProps) {
  const y = BELT.y - 70;
  const d = BELT.width + 140;
  const [top, front] = archBox(x, w, h);
  return (
    <g>
      <path d={front} fill="#f6f7f1" />
      <path d={top} fill={lid === "lime" ? LIME : "#fff"} />
      <Panel c={c} face="top" x={x + 34} y={y + 40} z={h} w={w - 68} h={d - 80} r={26} fill={lid === "lime" ? "#fff" : LIME} />
      <Panel c={c} face="front" x={x + 30} y={y + d} z={h - 40} w={w - 60} h={130} r={20} fill="#fff" />
      {[0, 1, 2].map((i) => (
        <Panel key={i} c={c} face="front" x={x + 56 + i * 46} y={y + d} z={h - 84} w={30} h={30} r={15} fill={i === 1 ? LIME : INK} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Panel key={i} c={c} face="front" x={x + 40} y={y + d} z={h - 210 - i * 26} w={w - 80} h={9} r={4.5} fill={INK} line={false} />
      ))}
    </g>
  );
}

const SCAN: ArchProps = { ...SCANNER, h: 520, lid: "lime" };
const COPY: ArchProps = { ...COPIER, h: 560, lid: "paper" };

/** Everything behind the posts: the floor, the machines' backs, the shelf, the bars' plate and the belt. */
export function FloorBack() {
  const shelf = SHELF;
  const deck = (z: number) => <Box c={c} x={shelf.x} y={shelf.y} z={z} w={shelf.w} d={shelf.d} h={18} />;
  return (
    <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} width={WORLD.w} height={WORLD.h} className={s.floorArt} aria-hidden="true">
      <g {...draw}>
        <Tiles />
        <Dashes y={-860} from={-900} to={6400} />

        {/* Posted: a shelf with a place for every channel. */}
        <Crates x={-760} y={-620} plan={[[0, 0, 3], [1, 0, 2], [0, 1, 2], [1, 1, 1]]} />
        {[0, 1].map((i) => (
          <Box key={i} c={c} x={shelf.x + i * (shelf.w - 18)} y={shelf.y} w={18} d={18} h={shelf.h} />
        ))}
        {shelf.rows.map((z) => (
          <g key={z}>{deck(z)}</g>
        ))}
        {[0, 1].map((i) => (
          <Box key={i} c={c} x={shelf.x + i * (shelf.w - 18)} y={shelf.y + shelf.d - 18} w={18} d={18} h={shelf.h} />
        ))}
        <Box c={c} x={shelf.x} y={shelf.y} z={shelf.h} w={shelf.w} d={shelf.d} h={18} tone="lime" />
        <Drum c={c} x={1240} y={-520} r={84} h={190} />
        <Drum c={c} x={1330} y={-340} r={84} h={150} tone="lime" />

        {/* Measured: the plate the bars stand on. */}
        <Box c={c} x={1850} y={-660} w={960} d={460} h={20} />

        {/* Learned: the board's feet. */}
        <Box c={c} x={BOARD.x + 90} y={BOARD.y - 26} w={22} d={22} h={BOARD.z} />
        <Box c={c} x={BOARD.x + BOARD.w - 112} y={BOARD.y - 26} w={22} d={22} h={BOARD.z} />
        <Box c={c} x={BOARD.x - 16} y={BOARD.y - 34} z={BOARD.z - BOARD.h - 16} w={BOARD.w + 32} d={32} h={BOARD.h + 32} />
        <Crates x={4010} y={-700} plan={[[0, 0, 2], [1, 0, 3], [0, 1, 1], [1, 1, 2]]} />

        {/* Made again: what is ready to go back out. */}
        <Crates x={5060} y={-760} plan={[[0, 0, 3], [1, 0, 3], [2, 0, 2], [0, 1, 2], [1, 1, 2], [2, 1, 1]]} />
        <Drum c={c} x={5840} y={-420} r={84} h={190} />

        <Legs c={c} h={BELT.z - 40} at={legs([-600, -100, 400, 900, 1400, 2100, 2600, 3100, 3700, 4200, 5100, 5600, 6100])} />
        <LongBelt />
        <ArchSide {...SCAN} />
        <ArchSide {...COPY} />

        {/* Where the pushing arm lives, behind the belt. */}
        <Box c={c} x={PUSHER.x - 30} y={PUSHER.y - 130} w={PUSHER.w + 60} d={130} h={PUSHER.z + 34} />
        {/* Inside of the bin: its two far walls, seen through the opening. */}
        <clipPath id="bin">
          <path d={boxPaths(c, BIN.x, BIN.y, 0, BIN.w, BIN.d, BIN.h)[0]} />
        </clipPath>
        <g clipPath="url(#bin)">
          <path d={boxPaths(c, BIN.x, BIN.y, 0, BIN.w, BIN.d, 0)[0]} fill="#dfe3d3" />
          <path d={boxPaths(c, BIN.x, BIN.y, 0, BIN.w, 0, BIN.h)[1]} fill="#c9cfb8" />
          <path d={boxPaths(c, BIN.x, BIN.y, 0, 0, BIN.d, BIN.h)[2]} fill="#aeb79b" />
        </g>
        <path d={boxPaths(c, BIN.x, BIN.y, 0, BIN.w, BIN.d, BIN.h)[0]} fill="none" />
      </g>
    </svg>
  );
}

/** Everything in front of the posts. */
export function FloorFront() {
  const [, front, side] = boxPaths(c, BIN.x, BIN.y, 0, BIN.w, BIN.d, BIN.h);
  return (
    <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} width={WORLD.w} height={WORLD.h} className={`${s.floorArt} ${s.floorFront}`} aria-hidden="true">
      <g {...draw}>
        <Arch {...SCAN} />
        <Arch {...COPY} />

        <path d={front} fill="#f6f7f1" />
        <path d={side} fill="#e9ebe1" />
        <Panel c={c} face="front" x={BIN.x + 110} y={BIN.y + BIN.d} z={BIN.h - 34} w={110} h={26} r={13} fill={INK} />

        <Cart c={c} x={420} y={470}>
          <Crate c={c} x={470} y={494} z={78} s={160} />
          <Crate c={c} x={470} y={494} z={208} s={160} />
        </Cart>
        <Crates x={-420} y={460} plan={[[0, 0, 2], [1, 0, 1], [0, 1, 1]]} />
        <Dashes y={860} from={-900} to={6400} />
        <Drum c={c} x={1420} y={560} r={92} h={180} />
        <Crates x={2130} y={480} plan={[[0, 0, 1], [1, 0, 2], [2, 0, 1], [1, 1, 1]]} />
        <Drum c={c} x={2840} y={640} r={92} h={150} tone="lime" />
        <Crates x={3980} y={560} plan={[[0, 0, 2], [1, 0, 1]]} />
        <Cart c={c} x={4780} y={480}>
          <Crate c={c} x={4830} y={504} z={78} s={160} />
        </Cart>
        <Crates x={5560} y={470} plan={[[0, 0, 2], [1, 0, 2], [0, 1, 1]]} />
      </g>
    </svg>
  );
}
