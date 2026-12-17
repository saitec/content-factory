/**
 * Marker doodles and pen marks, all drawn at one stroke weight whatever their size
 * (`vector-effect: non-scaling-stroke`). A filled doodle prints its colour a touch
 * off the line, like a cheap two-colour print.
 */

export type Shape = 'sparkle' | 'star' | 'heart' | 'cloud' | 'flower' | 'dot' | 'curl' | 'loop' | 'petal' | 'squiggle';

const SHAPES: Record<Shape, { d: string; vb: string; open?: boolean }> = {
  sparkle: { vb: '0 0 40 40', d: 'M20 3C21.5 14 25 18.5 37 20C25 21.5 21.5 26 20 37C18.5 26 15 21.5 3 20C15 18.5 18.5 14 20 3Z' },
  star: { vb: '0 0 40 40', d: 'M20 3.5L24.2 14.8L36.5 15.4L27 23.2L30.6 35.8L20 28.6L9.2 35.6L13 23L3.5 15.2L15.8 14.6Z' },
  heart: { vb: '0 0 40 40', d: 'M20 34C9 26 3 19 5.5 12C8 5.5 16 5 20 12C24 5 32 5.5 34.5 12C37 19 31 26 20 34Z' },
  cloud: { vb: '0 0 40 40', d: 'M9 30C3 30 2.5 22 8.5 20.5C7.5 13 17 9.5 21 15C23.5 8 35 9.5 34 18C40 18.5 40.5 30 33.5 30Z' },
  flower: {
    vb: '0 0 40 40',
    d: 'M20 4C26 4 28 10 26 13C32 11 37 16 34 21C38 25 34 32 28 30C28 36 21 38 18 33C14 37 7 34 9 28C3 27 3 19 9 18C6 12 13 6 17 10C16 6 17 4 20 4Z',
  },
  dot: { vb: '0 0 40 40', d: 'M20 9A11 11 0 1 1 19.9 9Z' },
  curl: { vb: '0 0 40 40', d: 'M26 7C14 3 7 15 13 22C19 29 30 22 24 16C18 10 9 22 15 35', open: true },
  loop: { vb: '0 0 120 40', d: 'M4 34C10 16 20 10 26 17C30 22 22 28 20 21C18 11 34 5 44 11C50 15 44 23 40 17C36 9 56 3 66 9C72 13 66 21 62 15C58 7 82 4 116 9', open: true },
  petal: { vb: '0 0 40 40', d: 'M8 6C20 4 34 10 34 22C34 30 28 34 22 32C20 36 14 37 12 33C6 34 4 26 8 22C5 16 4 9 8 6Z' },
  squiggle: { vb: '0 0 120 40', d: 'M4 30C16 8 28 6 36 14C42 20 34 26 31 20C27 11 46 4 60 10C68 14 62 22 58 17C52 9 76 2 116 12', open: true },
};

export function Doodle({ shape, fill, className, style }: { shape: Shape; fill?: string; className?: string; style?: React.CSSProperties }) {
  const { d, vb, open } = SHAPES[shape];
  return (
    <svg viewBox={vb} className={className} style={style} aria-hidden="true">
      {fill && !open ? <path d={d} fill={fill} transform="translate(2.4 2.2)" /> : null}
      <path d={d} className="fh-line" fill="none" />
    </svg>
  );
}

/** A pen mark drawn over a word: a box, a line struck through, or an underline. It draws itself in when its parent asks. */
export function Mark({ how, className }: { how: 'box' | 'strike' | 'under' | 'arrow' | 'curly'; className?: string }) {
  const paths = {
    box: 'M4 6C30 3 70 4 97 5C98 14 97 24 96 33C70 35 30 34 3 33C2 24 3 14 5 4',
    strike: 'M2 22C30 19 70 21 98 17',
    under: 'M2 6C30 3 62 7 98 3',
    arrow: 'M4 30C30 34 62 26 92 8M78 6L93 7L88 21',
    curly: 'M4 8C20 2 34 20 22 26C12 30 14 14 30 14C52 14 66 34 94 22M82 14L95 21L84 31',
  } as const;
  const vb = how === 'under' ? '0 0 100 10' : how === 'strike' ? '0 0 100 40' : '0 0 100 38';
  return (
    <svg viewBox={vb} preserveAspectRatio="none" className={`fh-mark fh-mark-${how} ${className ?? ''}`} aria-hidden="true">
      <path d={paths[how]} />
    </svg>
  );
}

/** The ground the hero stands on: a long wobbly line with a cat asleep and a little shop under a striped awning. */
export function Ground() {
  return (
    <div className="fh-ground" aria-hidden="true">
      <svg className="fh-ground-line" viewBox="0 0 1000 10" preserveAspectRatio="none">
        <path d="M2 6C120 3 260 7 400 5C560 3 720 7 860 4C920 3 970 5 998 5" className="fh-line" fill="none" />
      </svg>
      <svg className="fh-cat" viewBox="0 0 150 70">
        <path d="M24 64C14 64 8 56 14 50C20 45 30 50 26 56" className="fh-line" fill="none" />
        <path d="M24 64C22 44 44 30 74 31C96 32 108 40 112 50" className="fh-line" fill="none" />
        <path d="M100 64C96 52 102 40 112 38L114 26L122 35C126 34 130 34 134 36L141 26L141 40C148 46 148 58 142 64" className="fh-line" fill="none" />
        <path d="M116 50C119 52 122 52 124 50M130 50C133 52 136 52 138 50" className="fh-line" fill="none" />
        <path d="M60 64C58 58 64 56 68 60M84 64C82 58 88 56 92 60" className="fh-line" fill="none" />
        <text x="122" y="18" className="fh-zzz">z z</text>
      </svg>
      <svg className="fh-shop" viewBox="0 0 190 150">
        <path d="M24 146V62M166 146V62" className="fh-line" fill="none" />
        <path d="M14 62L28 34H162L176 62Z" fill="#fff" />
        <path d="M40 34L34 62M64 34L62 62M90 34V62M116 34L118 62M140 34L146 62" stroke="#ff5533" strokeWidth="10" opacity=".9" />
        <path d="M14 62L28 34H162L176 62" className="fh-line" fill="none" />
        <path d="M14 62C18 72 30 72 34 62C38 72 54 72 58 62C62 72 78 72 82 62C86 72 102 72 106 62C110 72 126 72 130 62C134 72 150 72 154 62C158 72 172 72 176 62" className="fh-line" fill="none" />
        <path d="M40 146V96H74V146" className="fh-line" fill="none" />
        <path d="M94 92H148V126H94Z" fill="#8fb9f2" transform="translate(2 2)" />
        <path d="M94 92H148V126H94ZM121 92V126" className="fh-line" fill="none" />
        <path d="M68 122A2.5 2.5 0 1 1 67.9 122Z" className="fh-line" fill="none" />
        <path d="M95 6C112 3 128 4 128 6C130 14 128 22 127 26C112 28 98 27 94 25C93 18 93 12 95 6ZM111 26V34" className="fh-line" fill="#ffd35c" />
        <text x="111" y="21" textAnchor="middle" className="fh-sign">✱</text>
      </svg>
      <svg className="fh-plant" viewBox="0 0 60 90">
        <path d="M14 60H46L42 86H18Z" fill="#ff5533" transform="translate(2 2)" />
        <path d="M14 60H46L42 86H18Z" className="fh-line" fill="none" />
        <path d="M30 44C22 40 14 34 12 24C22 24 28 32 30 40ZM30 38C36 30 44 24 50 24C48 34 40 38 30 40ZM30 20C26 14 28 6 32 4C36 10 34 16 30 20Z" fill="#b8d65b" transform="translate(2 1.5)" />
        <path d="M30 60V20M30 44C22 40 14 34 12 24C22 24 28 32 30 40M30 38C36 30 44 24 50 24C48 34 40 38 30 40M30 20C26 14 28 6 32 4C36 10 34 16 30 20" className="fh-line" fill="none" />
      </svg>
    </div>
  );
}
