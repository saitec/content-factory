"use client";

import { useRef } from "react";
import { TalkButton } from "./button";
import { Dots } from "./dots";
import { lerp, ramp, useFrame } from "./frame";
import { titleFont } from "./title-font";
import s from "./factory.module.css";

/** How far down each frame starts, as a share of its own height. */
const FROM = [46, 18, 62];

/** The end mirrors the start: the same giant type and the same frames, which settle around the one button. */
export function Close() {
  const ref = useRef<HTMLElement>(null);
  const type = useRef<HTMLHeadingElement>(null);
  const shapes = useRef<(HTMLDivElement | null)[]>([]);
  const pin = useRef<HTMLDivElement>(null);

  useFrame(
    ref,
    ({ top, progress, width, still }) => {
      const pinned = width >= 768 && window.innerHeight >= 560 && !still;
      const t = pinned ? progress : 1;
      if (type.current) type.current.style.transform = pinned ? `translate3d(0,${-118 * ramp(t, 0.04, 0.82)}%,0)` : "";
      const settle = still ? 1 : pinned ? ramp(t, 0, 1) : 1 - ramp(top, 0.1, 0.9);
      // The button's words and the line under it wait until the type has gone past.
      pin.current?.style.setProperty("--said", String(pinned ? ramp(t, 0.46, 0.6) : 1));
      pin.current?.style.setProperty("--drop", String((FROM[1] / 100) * (1 - settle)));
      FROM.forEach((from, i) => {
        const el = shapes.current[i];
        if (el) el.style.transform = `translate3d(0,${lerp(from, 0, settle)}%,0)`;
      });
    },
    { pinned: true },
  );

  return (
    <section ref={ref} className={s.close} aria-labelledby="close">
      <div ref={pin} className={s.closePin}>
        <Dots cols={12} rows={10} seed={3} className={s.closeDotsA} />
        <Dots cols={11} rows={9} seed={8} className={s.closeDotsB} />
        <div className={s.closeShapes}>
          <div ref={(el) => void (shapes.current[0] = el)} className={s.closeFrame} data-n="a" aria-hidden="true" />
          <div ref={(el) => void (shapes.current[1] = el)} className={s.closeFrame} data-n="b">
            <TalkButton className={s.closeButton} />
          </div>
          <div ref={(el) => void (shapes.current[2] = el)} className={s.closeFrame} data-n="c" aria-hidden="true" />
        </div>
        <p className={s.closeNote}>A 20-minute call. You see a week of output before you sign anything.</p>
        <h2 ref={type} id="close" className={`${s.closeType} ${titleFont.className}`} aria-label="Start your factory">
          <span aria-hidden="true">Start</span>
          <span aria-hidden="true">your</span>
          <span aria-hidden="true">factory</span>
        </h2>
      </div>
    </section>
  );
}
