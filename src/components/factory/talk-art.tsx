import { getImageProps } from "next/image";
import { Belt, boxPaths, camera, Cart, Crate, Drum, INK, Legs } from "./iso";
import { byId, RATIO } from "./pieces";
import s from "./factory.module.css";

const c = camera(45, 36, 0.62, [300, 190]);
const BELT = { x: 150, y: 60, z: 114 };

/** Finished posts standing on the belt, far to near. */
const POSTS = [
  { id: "blipo-story", x: 190 },
  { id: "zubbo-ad", x: 345 },
  { id: "hushel-ad", x: 545 },
].map((p) => {
  const h = 210;
  const { src } = getImageProps({ src: byId[p.id].src, alt: "", width: 256, height: 256 }).props;
  return { ...p, src, h, w: Math.round(h * RATIO[byId[p.id].ratio]) };
});

/** A corner of the factory for the talk page: the next posts on their way out. */
export function TalkArt() {
  const y = BELT.y + 90;
  return (
    <svg viewBox="0 0 660 500" className={s.talkArt} aria-hidden="true">
      <g fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round">
        <Crate c={c} x={-40} y={60} s={160} />
        <Crate c={c} x={-40} y={60} z={130} s={160} />
        <Crate c={c} x={-40} y={226} s={160} />
        <Drum c={c} x={-250} y={250} r={70} h={150} tone="lime" />
        <Legs c={c} h={70} at={[[170, 66], [170, 220], [660, 66], [660, 220]]} />
        <Belt c={c} along="x" {...BELT} length={600} width={180} rollers={110} />
        {POSTS.map((p) => (
          <g key={p.id}>
            {boxPaths(c, p.x, y - 14, BELT.z, p.w, 14, p.h).map((d) => (
              <path key={d} d={d} />
            ))}
            <g transform={c.matrix("front", p.x, y, BELT.z + p.h)}>
              <image href={p.src} width={p.w} height={p.h} preserveAspectRatio="xMidYMid slice" />
              <rect width={p.w} height={p.h} fill="none" />
            </g>
          </g>
        ))}
        <Cart c={c} x={20} y={440}>
          <Crate c={c} x={60} y={464} z={78} s={160} />
        </Cart>
      </g>
    </svg>
  );
}
