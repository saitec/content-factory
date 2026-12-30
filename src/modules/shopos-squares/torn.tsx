import css from "./squares.module.css";

/**
 * A torn edge of the wall's paper, one square high: hanging into what lies behind it, or with `up` standing up into it.
 * `black`: of the black paper the last part is on. Both pictures are made in tools/wall/tears.py.
 */
export const Torn = ({ up, black }: { up?: boolean; black?: boolean }) => <span className={css.torn} data-up={up ? "" : undefined} data-black={black ? "" : undefined} aria-hidden />;

/** A plain strip of masking tape: its middle in squares from the middle of the page and from the top, and how it lies. */
const Strip = ({ nth, x, y, turn }: { nth: 1 | 2 | 3; x: number; y: number; turn: number }) => (
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  <img className={css.strip} style={{ left: `calc(50% + ${x} * var(--square))`, top: `calc(${y} * var(--square))`, rotate: `${turn}deg` }} src={`/images/shopos-squares/wall/strip-${nth}.webp`} alt="" loading="lazy" decoding="async" />
);

/** Between one part of the page and the next the paper is torn right across, and here and there taped together again. */
export const Break = ({ other }: { other?: boolean }) => (
  <div className={css.break} data-other={other ? "" : undefined} aria-hidden>
    <Torn />
    <Torn up />
    {other ? (
      <>
        <Strip nth={2} x={2.6} y={1} turn={83} />
        <Strip nth={1} x={-6.2} y={1.05} turn={-78} />
      </>
    ) : (
      <>
        <Strip nth={2} x={-3.1} y={1} turn={-82} />
        <Strip nth={2} x={-2.1} y={1.05} turn={-97} />
        <Strip nth={1} x={6.4} y={0.95} turn={76} />
      </>
    )}
  </div>
);

/** What holds a picture up: a strip over two of its corners. */
export const Tapes = () => (
  <span className={css.tapes} aria-hidden>
    {[3, 1].map((nth) => (
      // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
      <img key={nth} src={`/images/shopos-squares/wall/strip-${nth}.webp`} alt="" loading="lazy" decoding="async" />
    ))}
  </span>
);
