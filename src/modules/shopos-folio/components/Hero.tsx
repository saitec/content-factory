import { content } from '../content';
import { Doodle, Ground, type Shape } from './Ink';

const SKY = '#8fb9f2';
const TOMATO = '#ff5533';
const LIME = '#b8d65b';
const BUTTER = '#ffd35c';

/** Doodles in an arc round the hello: left %, top %, size px, tilt, a fill, and whether a phone has room for it. */
const DOODLES: { s: Shape; x: number; y: number; w: number; r?: number; fill?: string; phone?: false }[] = [
  { s: 'heart', x: 19, y: 4, w: 38, r: -12 },
  { s: 'cloud', x: 7, y: 15, w: 74 },
  { s: 'curl', x: 21, y: 15, w: 46 },
  { s: 'sparkle', x: 28, y: 11, w: 50, phone: false },
  { s: 'dot', x: 4, y: 24, w: 14 },
  { s: 'flower', x: 40, y: 3, w: 54, r: 8, fill: LIME },
  { s: 'squiggle', x: 52, y: 5, w: 150 },
  { s: 'cloud', x: 3, y: 42, w: 76, r: -6, fill: SKY, phone: false },
  { s: 'loop', x: 12, y: 33, w: 120, r: -18, phone: false },
  { s: 'sparkle', x: 22, y: 50, w: 34, fill: LIME, phone: false },
  { s: 'star', x: 7, y: 61, w: 50, r: -8, phone: false },
  { s: 'heart', x: 16, y: 72, w: 32, r: 10, phone: false },
  { s: 'petal', x: 23, y: 65, w: 58, r: -10, fill: TOMATO, phone: false },
  { s: 'star', x: 70, y: 15, w: 58, r: 12, fill: TOMATO },
  { s: 'dot', x: 82, y: 12, w: 14 },
  { s: 'star', x: 87, y: 23, w: 44, r: -14 },
  { s: 'sparkle', x: 94, y: 9, w: 34, fill: BUTTER },
  { s: 'sparkle', x: 74, y: 35, w: 40, r: 6, phone: false },
  { s: 'cloud', x: 81, y: 38, w: 74, r: 4, fill: SKY, phone: false },
  { s: 'heart', x: 90, y: 41, w: 76, r: 14, phone: false },
  { s: 'dot', x: 76, y: 52, w: 12, phone: false },
  { s: 'curl', x: 75, y: 60, w: 42, r: 10, phone: false },
  { s: 'petal', x: 81, y: 59, w: 42, r: 30, phone: false },
  { s: 'heart', x: 89, y: 64, w: 28, r: -6, fill: TOMATO, phone: false },
];

/** Hello, in serif, with doodles popping in round it and a little scene on the ground below. */
export function Hero() {
  const { hello, rest, cta, status } = content.hero;
  return (
    <section className="fh-hero" id="hello">
      <div className="fh-field" aria-hidden="true">
        {DOODLES.map((d, i) => (
          <Doodle
            key={i}
            shape={d.s}
            fill={d.fill}
            className={`fh-doodle${d.phone === false ? ' fh-doodle-wide' : ''}`}
            style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.w, '--r': `${d.r ?? 0}deg`, '--i': i } as React.CSSProperties}
          />
        ))}
      </div>
      <div className="fh-hello">
        <h1 className="fh-hello-text">
          <span>{hello}</span> <span className="fh-grey">{rest}</span>
        </h1>
        <div className="fh-chat">
          <a className="fh-pill" href={cta.href}>
            {cta.label}
          </a>
          <p className="fh-status">
            <span>{status[0]}</span>
            <span className="fh-grey">{status[1]}</span>
          </p>
        </div>
      </div>
      <Ground />
    </section>
  );
}
