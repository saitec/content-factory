import { Belt, camera, Cart, Crate, Drum, INK, Legs } from "./iso";
import s from "./factory.module.css";

const c = camera(45, 36, 0.62, [300, 190]);

/** A corner of the factory for the talk page: boxes packed and ready to leave. */
export function TalkArt() {
  return (
    <svg viewBox="0 0 660 500" className={s.talkArt} aria-hidden="true">
      <g fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round">
        <Crate c={c} x={-40} y={60} s={160} />
        <Crate c={c} x={-40} y={60} z={130} s={160} />
        <Crate c={c} x={-40} y={226} s={160} />
        <Drum c={c} x={-250} y={250} r={70} h={150} tone="lime" />
        <Legs c={c} h={70} at={[[170, 66], [170, 220], [620, 66], [620, 220]]} />
        <Belt c={c} along="x" x={150} y={60} z={114} length={500} width={180} rollers={110} />
        <Crate c={c} x={230} y={76} z={114} s={146} />
        <Crate c={c} x={450} y={76} z={114} s={146} />
        <Cart c={c} x={20} y={440}>
          <Crate c={c} x={60} y={464} z={78} s={160} />
        </Cart>
      </g>
    </svg>
  );
}
