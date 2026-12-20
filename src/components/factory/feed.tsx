"use client";

import { useRef } from "react";
import { Clip } from "./clip";
import { useFrame } from "./frame";
import { byId, RATIO } from "./pieces";
import s from "./factory.module.css";

/** Four columns of posts. Every piece is here once, then the column repeats itself to loop. */
const COLUMNS = [
  ["norrow-ad", "ovvie-ugc", "blipo-thumb", "zubbo-fries", "hushel-post", "ovvie-drop"],
  ["hushel-ugc", "zubbo-toast", "norrow-walk", "ovvie-carousel", "hushel-ad", "blipo-powder"],
  ["ovvie-ad", "blipo-story", "zubbo-thumb", "norrow-ugc", "zubbo-night", "ovvie-fall"],
  ["norrow-detail", "zubbo-ugc", "hushel-cat", "zubbo-carousel", "blipo-ugc", "zubbo-ad", "zubbo-pour"],
];
/** Screens a minute, so to speak: each column at its own pace, every second one the other way. */
const PACE = [0.016, -0.012, 0.014, -0.017];

/** A window on everything being posted at once. */
export function Feed() {
  const ref = useRef<HTMLDivElement>(null);
  const cols = useRef<(HTMLDivElement | null)[]>([]);
  useFrame(ref, ({ time, top, still }) => {
    cols.current.forEach((el, i) => {
      if (!el) return;
      const t = (((time * PACE[i] + (still ? 0 : 1 - top) * 0.05 * Math.sign(PACE[i])) % 1) + 1) % 1;
      el.style.transform = `translate3d(0,${-t * 50}%,0)`;
    });
  });
  return (
    <div ref={ref} className={s.feed} role="img" aria-label="Reels, posts, ads, product films and UGC for five brands, all running at once">
      {COLUMNS.map((ids, i) => (
        <div key={i} ref={(el) => void (cols.current[i] = el)} className={s.feedCol}>
          {[...ids, ...ids].map((id, n) => (
            <div key={n} className={s.feedPost} style={{ aspectRatio: RATIO[byId[id].ratio] }}>
              {/* Films play in the first copy only; the second is there to close the loop. */}
              <Clip piece={n < ids.length ? byId[id] : { ...byId[id], video: undefined }} sizes="(max-width: 767px) 30vw, 14vw" decorative />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
