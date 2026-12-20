"use client";

import { useRef } from "react";
import { Clip } from "./clip";
import { ramp, useFrame } from "./frame";
import { byId } from "./pieces";
import s from "./factory.module.css";

/** Five columns of posts. `rise` is how far the column climbs, in its own heights; the two with less than nothing sink and go dark. */
const COLUMNS = [
  { ids: ["hushel-post", "hushel-ad"], rise: -0.16 },
  { ids: ["norrow-ad", "norrow-detail", "norrow-walk"], rise: 0.12 },
  { ids: ["blipo-thumb", "blipo-ugc"], rise: -0.24 },
  { ids: ["ovvie-ad", "ovvie-drop", "ovvie-carousel"], rise: 0.28 },
  { ids: ["zubbo-pour", "zubbo-ad", "zubbo-ugc", "zubbo-carousel"], rise: 0.42 },
];

/** What works climbs out of the frame as you scroll; what doesn't drops back and fades. */
export function Climb() {
  const ref = useRef<HTMLDivElement>(null);
  const cols = useRef<(HTMLDivElement | null)[]>([]);

  useFrame(ref, ({ top, still }) => {
    const t = still ? 1 : 1 - ramp(top, 0.05, 0.85);
    cols.current.forEach((el, i) => {
      if (!el) return;
      const { rise } = COLUMNS[i];
      el.style.transform = `translate3d(0,${-rise * t * 100}%,0)`;
      if (rise < 0) el.style.opacity = String(1 - t * 0.72);
    });
  });

  return (
    <div ref={ref} className={s.climb} aria-hidden="true">
      <div className={s.climbFrame} />
      <div className={s.climbClip}>
        {COLUMNS.map((c, i) => (
          <div key={i} ref={(el) => void (cols.current[i] = el)} className={s.climbCol} data-up={c.rise > 0}>
            {c.ids.map((id) => (
              <div key={id} className={s.climbPost}>
                <Clip piece={{ ...byId[id], video: undefined }} sizes="(max-width: 767px) 20vw, 10vw" decorative />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
