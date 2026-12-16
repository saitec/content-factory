import type { ArtId } from '../content';

/**
 * Rock paintings drawn in code: every line is a run of daubs, every body a rough
 * blob, every stencil a spray of pigment around a hand. Drawn once into a canvas
 * that the wall paints in, the way an image model would, step by step.
 */

export const PIGMENT = {
  red: '#93361f',
  rust: '#b0512b',
  ochre: '#c4863a',
  char: '#2b221c',
  white: '#f1e7d3',
  pink: '#e98aa9',
  cobalt: '#2f55d4',
} as const;

type Pt = [number, number];
const TAU = Math.PI * 2;

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Brush {
  constructor(
    readonly c: CanvasRenderingContext2D,
    readonly r: () => number,
  ) {}

  /** A line laid down as overlapping daubs, a little wobbly, never quite even. */
  line(pts: Pt[], w: number, color: string, alpha = 0.92) {
    const { c, r } = this;
    c.fillStyle = color;
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s];
      const [x1, y1] = pts[s + 1];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(2, Math.ceil(len / (w * 0.3)));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = x0 + (x1 - x0) * t + (r() - 0.5) * w * 0.28;
        const y = y0 + (y1 - y0) * t + (r() - 0.5) * w * 0.28;
        c.globalAlpha = alpha * (0.7 + r() * 0.3);
        c.beginPath();
        c.arc(x, y, (w / 2) * (0.7 + r() * 0.55), 0, TAU);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  /** A quadratic curve as points, for limbs, bows and horns. */
  curve(a: Pt, ctrl: Pt, b: Pt, n = 10): Pt[] {
    const out: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * ctrl[0] + t * t * b[0], u * u * a[1] + 2 * u * t * ctrl[1] + t * t * b[1]]);
    }
    return out;
  }

  /** A filled shape with a daubed, uneven edge. */
  fill(pts: Pt[], color: string, alpha = 0.9, edge = 1.6) {
    const { c } = this;
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
    c.globalAlpha = 1;
    this.line([...pts, pts[0]], edge, color, alpha);
  }

  /** An ellipse as a jittered polygon, so no two bodies are the same. */
  ellipse(cx: number, cy: number, rx: number, ry: number, rot = 0, n = 26): Pt[] {
    const { r } = this;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const pts: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const j = 1 + (r() - 0.5) * 0.09;
      const x = Math.cos(a) * rx * j;
      const y = Math.sin(a) * ry * j;
      pts.push([cx + x * cos - y * sin, cy + x * sin + y * cos]);
    }
    return pts;
  }

  /** Fine cobalt grid inside a shape: the x-ray pattern of the old painters, drawn as a model would. */
  xray(pts: Pt[], gap: number, color: string = PIGMENT.cobalt) {
    const { c } = this;
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    c.save();
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.clip();
    c.strokeStyle = color;
    c.lineWidth = gap * 0.16;
    c.globalAlpha = 0.85;
    c.beginPath();
    for (let x = x0 - (y1 - y0); x < x1; x += gap) {
      c.moveTo(x, y0);
      c.lineTo(x + (y1 - y0), y1);
    }
    for (let x = x0; x < x1 + (y1 - y0); x += gap) {
      c.moveTo(x, y0);
      c.lineTo(x - (y1 - y0), y1);
    }
    c.stroke();
    c.restore();
  }

  dot(x: number, y: number, rad: number, color: string, alpha = 0.9) {
    this.fill(this.ellipse(x, y, rad, rad, 0, 12), color, alpha, rad * 0.5);
  }
}

/* ——— figures ——— */

interface PersonOpts {
  color: string;
  /** Arm angles from straight down, degrees, left then right (positive raises toward the outside). */
  arms?: [number, number];
  /** Elbow bend, degrees. */
  bend?: [number, number];
  legs?: number;
  head?: 'round' | 'square';
  robe?: boolean;
  outline?: boolean;
}

/** A Bhimbetka person: round head, hourglass body, stick limbs. Feet at (x, y). */
function person(b: Brush, x: number, y: number, h: number, o: PersonOpts) {
  const w = h * 0.05;
  const hr = h * 0.1;
  const headY = y - h + hr;
  const sh = y - h * 0.72;
  const waist = y - h * 0.53;
  const hip = y - h * 0.4;
  const [aL, aR] = o.arms ?? [25, 25];
  const [bL, bR] = o.bend ?? [0, 0];
  const legs = o.legs ?? 0.16;

  if (o.head === 'square') {
    b.fill(
      [
        [x - hr, headY - hr],
        [x + hr, headY - hr],
        [x + hr, headY + hr],
        [x - hr, headY + hr],
      ],
      o.color,
    );
  } else {
    b.fill(b.ellipse(x, headY, hr, hr * 1.05, 0, 16), o.color);
  }
  b.line([
    [x, headY + hr],
    [x, sh],
  ], w, o.color);

  if (o.robe) {
    const robe: Pt[] = [
      [x - h * 0.08, sh],
      [x + h * 0.08, sh],
      [x + h * 0.2, y - h * 0.04],
      [x - h * 0.2, y - h * 0.04],
    ];
    if (o.outline) {
      b.line([...robe, robe[0]], w * 0.8, o.color);
      b.xray(robe, h * 0.05, o.color);
    } else b.fill(robe, o.color);
  } else {
    b.fill(
      [
        [x - h * 0.15, sh],
        [x + h * 0.15, sh],
        [x, waist],
      ],
      o.color,
    );
    b.fill(
      [
        [x, waist],
        [x + h * 0.1, hip],
        [x - h * 0.1, hip],
      ],
      o.color,
    );
  }

  const arm = (side: -1 | 1, ang: number, bend: number) => {
    const sx = x + side * h * 0.14;
    const a = (ang * Math.PI) / 180;
    const ex = sx + side * Math.sin(a) * h * 0.2;
    const ey = sh + Math.cos(a) * h * 0.2;
    const a2 = ((ang + bend) * Math.PI) / 180;
    b.line([
      [sx, sh],
      [ex, ey],
      [ex + side * Math.sin(a2) * h * 0.2, ey + Math.cos(a2) * h * 0.2],
    ], w, o.color);
  };
  arm(-1, aL, bL);
  arm(1, aR, bR);

  if (!o.robe) {
    b.line([
      [x - h * 0.06, hip],
      [x - h * legs, y],
    ], w, o.color);
    b.line([
      [x + h * 0.06, hip],
      [x + h * legs, y],
    ], w, o.color);
  } else {
    b.line([
      [x - h * 0.06, y - h * 0.05],
      [x - h * 0.08, y],
    ], w, o.color);
    b.line([
      [x + h * 0.06, y - h * 0.05],
      [x + h * 0.08, y],
    ], w, o.color);
  }
  return { headY, hr, sh };
}

/** A four-legged animal: horse, deer or sheep-ish, facing right unless dir = -1. Feet at y. */
function beast(
  b: Brush,
  x: number,
  y: number,
  s: number,
  o: { color: string; kind: 'horse' | 'deer'; dir?: 1 | -1; xray?: boolean; gallop?: boolean },
) {
  const d = o.dir ?? 1;
  const by = y - s * 0.5;
  const rx = s * (o.kind === 'horse' ? 0.42 : 0.36);
  const ry = s * (o.kind === 'horse' ? 0.17 : 0.14);
  const body = b.ellipse(x, by, rx, ry, -0.04 * d);
  b.fill(body, o.color, 0.88);
  if (o.xray) b.xray(body, s * 0.05);

  // neck and head
  const nx = x + d * rx * 0.8;
  const hx = nx + d * s * (o.kind === 'horse' ? 0.22 : 0.18);
  const hy = by - s * (o.kind === 'horse' ? 0.32 : 0.4);
  b.fill(
    [
      [nx - d * s * 0.08, by - ry * 0.5],
      [hx - d * s * 0.03, hy],
      [hx + d * s * 0.04, hy + s * 0.05],
      [nx + d * s * 0.06, by],
    ],
    o.color,
  );
  b.fill(b.ellipse(hx + d * s * 0.07, hy + s * 0.04, s * 0.1, s * 0.05, d * 0.5, 14), o.color);

  if (o.kind === 'deer') {
    // antlers
    const ax = hx - d * s * 0.01;
    const ay = hy - s * 0.02;
    const w = s * 0.022;
    b.line(b.curve([ax, ay], [ax - d * s * 0.05, ay - s * 0.18], [ax - d * s * 0.16, ay - s * 0.28]), w, o.color);
    b.line(b.curve([ax - d * s * 0.04, ay - s * 0.12], [ax + d * s * 0.04, ay - s * 0.2], [ax + d * s * 0.05, ay - s * 0.27]), w, o.color);
    b.line([
      [ax - d * s * 0.1, ay - s * 0.23],
      [ax - d * s * 0.06, ay - s * 0.33],
    ], w, o.color);
  } else {
    // mane and tail
    b.line(b.curve([nx - d * s * 0.04, by - ry], [hx - d * s * 0.12, hy - s * 0.02], [hx, hy - s * 0.03]), s * 0.03, o.color);
  }
  const tx = x - d * rx * 0.95;
  b.line(b.curve([tx, by - ry * 0.3], [tx - d * s * 0.14, by - s * 0.02], [tx - d * s * (o.kind === 'horse' ? 0.12 : 0.06), by + s * 0.2]), s * 0.035, o.color);

  // legs
  const lw = s * 0.035;
  const g = o.gallop ? 1 : 0;
  const leg = (lx: number, kx: number, fx: number) =>
    b.line([
      [lx, by + ry * 0.6],
      [lx + d * kx, by + ry + s * 0.12],
      [lx + d * fx, y],
    ], lw, o.color);
  leg(x + d * rx * 0.6, s * (0.08 + g * 0.12), s * (0.04 + g * 0.26));
  leg(x + d * rx * 0.4, s * (0.02 + g * 0.06), s * (0.0 + g * 0.14));
  leg(x - d * rx * 0.55, -s * (0.02 + g * 0.12), -s * (0.04 + g * 0.24));
  leg(x - d * rx * 0.75, -s * (0.06 + g * 0.06), -s * (0.0 + g * 0.1));
  return { by, hx, hy, rx, ry };
}

/** A sheep: a woolly cluster with a small dark head. Feet at y. */
function sheep(b: Brush, x: number, y: number, s: number, color: string, dir: 1 | -1 = 1, head: string = PIGMENT.char) {
  const by = y - s * 0.42;
  const blobs: Pt[] = [
    [-0.22, 0],
    [0, -0.06],
    [0.2, 0],
    [-0.1, 0.06],
    [0.1, 0.06],
    [-0.28, 0.06],
    [0.26, 0.05],
  ];
  for (const [ox, oy] of blobs) b.fill(b.ellipse(x + ox * s, by + oy * s, s * 0.15, s * 0.13, 0, 14), color, 0.9, s * 0.02);
  b.fill(b.ellipse(x + dir * s * 0.42, by - s * 0.08, s * 0.09, s * 0.07, dir * 0.4, 12), head, 0.95, s * 0.015);
  const lw = s * 0.035;
  for (const lx of [-0.2, -0.08, 0.1, 0.22]) {
    b.line([
      [x + lx * s, by + s * 0.12],
      [x + lx * s + (b.r() - 0.5) * s * 0.04, y],
    ], lw, head);
  }
}
/** A hand stencil: pigment blown around a hand held to the rock. */
function hand(b: Brush, x: number, y: number, s: number, rot: number, color: string, density = 1) {
  const caps: [number, number, number, number, number][] = [
    [-0.27, 0.12, -0.62, -0.2, 0.1],
    [-0.17, -0.18, -0.25, -0.8, 0.085],
    [-0.02, -0.22, -0.03, -0.92, 0.088],
    [0.13, -0.2, 0.18, -0.82, 0.085],
    [0.26, -0.1, 0.38, -0.58, 0.075],
    [0, 0.45, 0, 1.0, 0.22],
  ];
  const inside = (px: number, py: number) => {
    const ex = px / 0.33;
    const ey = (py - 0.13) / 0.37;
    if (ex * ex + ey * ey < 1) return true;
    for (const [ax, ay, bx, by, r] of caps) {
      const vx = bx - ax;
      const vy = by - ay;
      const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
      if (Math.hypot(px - ax - vx * t, py - ay - vy * t) < r) return true;
    }
    return false;
  };
  const { c, r } = b;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  c.fillStyle = color;
  const n = Math.round(9000 * density);
  for (let i = 0; i < n; i++) {
    const lx = (r() * 2 - 1) * 1.05;
    const ly = (r() * 2 - 1) * 1.3 - 0.02;
    if (inside(lx, ly)) continue;
    // dense right against the hand, thinning out into a soft cloud
    const ell = Math.hypot(lx / 0.82, (ly + 0.02) / 1.12);
    const fall = Math.exp(-Math.max(0, ell - 0.85) * 4.5);
    if (fall < 0.04) continue;
    c.globalAlpha = 0.7 * fall * (0.45 + r() * 0.55);
    const px = x + (lx * cos - ly * sin) * s;
    const py = y + (lx * sin + ly * cos) * s;
    c.beginPath();
    c.arc(px, py, s * (0.01 + r() * 0.024), 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
}

function spiral(b: Brush, cx: number, cy: number, rad: number, turns: number, w: number, color: string) {
  const pts: Pt[] = [];
  const n = Math.round(turns * 48);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * TAU;
    const rr = rad * t;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]);
  }
  b.line(pts, w, color);
  return pts;
}

function pot(b: Brush, cx: number, base: number, w: number, h: number, color: string, band: string, style: number) {
  const neck = w * (style === 1 ? 0.22 : 0.3);
  const belly = w / 2;
  const pts: Pt[] = [
    [cx - neck, base - h],
    [cx + neck, base - h],
    [cx + neck * 0.9, base - h * 0.82],
    [cx + belly, base - h * (style === 2 ? 0.6 : 0.45)],
    [cx + belly * 0.7, base - h * 0.08],
    [cx + belly * 0.45, base],
    [cx - belly * 0.45, base],
    [cx - belly * 0.7, base - h * 0.08],
    [cx - belly, base - h * (style === 2 ? 0.6 : 0.45)],
    [cx - neck * 0.9, base - h * 0.82],
  ];
  b.fill(pts, color, 0.9);
  const yb = base - h * 0.5;
  if (style === 0) {
    const zz: Pt[] = [];
    for (let i = 0; i <= 8; i++) zz.push([cx - belly * 0.85 + (i * belly * 1.7) / 8, yb + (i % 2 ? -h * 0.08 : h * 0.08)]);
    b.line(zz, w * 0.035, band);
  } else if (style === 1) {
    for (let i = 0; i < 5; i++) b.dot(cx - belly * 0.6 + i * belly * 0.3, yb, w * 0.035, band);
  } else {
    b.line([
      [cx - belly * 0.8, yb - h * 0.08],
      [cx + belly * 0.8, yb - h * 0.08],
    ], w * 0.03, band);
    b.line([
      [cx - belly * 0.85, yb + h * 0.06],
      [cx + belly * 0.85, yb + h * 0.06],
    ], w * 0.03, band);
  }
}

function arcs(b: Brush, cx: number, cy: number, from: number, to: number, radii: number[], w: number, colors: string[]) {
  radii.forEach((rr, i) => {
    const pts: Pt[] = [];
    for (let k = 0; k <= 16; k++) {
      const a = from + ((to - from) * k) / 16;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    b.line(pts, w, colors[i % colors.length], 0.85);
  });
}

/** Rock takes pigment unevenly: knock small flecks out of everything. */
function weather(b: Brush, W: number, H: number, n: number) {
  const { c, r } = b;
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  for (let i = 0; i < n; i++) {
    c.globalAlpha = 0.35 + r() * 0.65;
    c.beginPath();
    c.arc(r() * W, r() * H, 0.15 + r() * 0.75, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 0.5;
  c.lineWidth = 0.35;
  c.strokeStyle = '#000';
  for (let i = 0; i < 6; i++) {
    const x = r() * W;
    const y = r() * H;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.3) * 12);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
}

/* ——— the paintings ——— */

const PAINT: Record<ArtId, (b: Brush, W: number, H: number) => void> = {
  hands(b) {
    hand(b, 46, 52, 28, -0.32, PIGMENT.red);
    hand(b, 84, 44, 25, 0.08, PIGMENT.ochre);
    hand(b, 116, 58, 21, 0.4, PIGMENT.rust, 0.8);
    for (let i = 0; i < 9; i++) b.dot(30 + i * 11 + b.r() * 3, 90 + Math.sin(i) * 2, 1.6, PIGMENT.red);
  },
  bots(b) {
    person(b, 44, 90, 62, { color: PIGMENT.red, head: 'square', arms: [20, 110], bend: [0, -20] });
    person(b, 116, 90, 62, { color: PIGMENT.char, head: 'square', arms: [110, 20], bend: [-20, 0] });
    // the same little message, over and over, both ways
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 9; i++) {
        const x = 58 + i * 5.4;
        const y = 30 + row * 7 + (i % 2) * 1.2;
        b.fill(
          [
            [x, y],
            [x + 2.6, y],
            [x + 2.6, y + 2.6],
            [x, y + 2.6],
          ],
          row === 1 ? PIGMENT.cobalt : PIGMENT.rust,
          0.85,
          0.5,
        );
      }
    }
  },
  rider(b) {
    for (let i = 0; i < 3; i++)
      b.line([
        [10 + i * 4, 38 + i * 12],
        [34 + i * 3, 38 + i * 12],
      ], 1.8, PIGMENT.ochre, 0.8);
    const h = beast(b, 88, 92, 84, { color: PIGMENT.red, kind: 'horse', gallop: true, xray: true });
    const seatX = 88 + 4;
    const seatY = h.by - h.ry * 0.9;
    b.fill(
      [
        [seatX - 6, seatY],
        [seatX + 6, seatY],
        [seatX + 1, seatY - 16],
      ],
      PIGMENT.char,
    );
    b.fill(b.ellipse(seatX + 1, seatY - 21, 4.4, 4.6, 0, 14), PIGMENT.char);
    b.line([
      [seatX, seatY - 10],
      [seatX + 14, seatY - 6],
      [seatX + 26, seatY - 22],
    ], 2.2, PIGMENT.char);
    b.line([
      [seatX - 10, seatY + 6],
      [seatX + 44, seatY - 34],
    ], 1.6, PIGMENT.char);
    b.line([
      [seatX - 2, seatY],
      [seatX + 4, seatY + 14],
      [seatX - 2, seatY + 20],
    ], 2.2, PIGMENT.char);
  },
  fire(b) {
    b.line(b.curve([14, 58], [80, -26], [146, 58], 30), 5, PIGMENT.ochre);
    b.line(b.curve([22, 60], [80, -10], [138, 60], 30), 1.6, PIGMENT.rust, 0.7);
    // fire
    b.fill([[70, 88], [76, 64], [80, 76], [86, 58], [92, 88]], PIGMENT.red);
    b.fill([[76, 88], [81, 72], [86, 88]], PIGMENT.ochre);
    b.line([[66, 90], [96, 86]], 2.4, PIGMENT.char);
    b.line([[66, 86], [96, 90]], 2.4, PIGMENT.char);
    person(b, 34, 90, 44, { color: PIGMENT.char, arms: [20, 70], bend: [0, 10] });
    person(b, 52, 90, 36, { color: PIGMENT.red, arms: [30, 80], bend: [0, 0] });
    person(b, 110, 90, 40, { color: PIGMENT.red, arms: [80, 30], bend: [0, 0] });
    person(b, 128, 90, 46, { color: PIGMENT.char, arms: [70, 20], bend: [10, 0] });
    person(b, 145, 90, 24, { color: PIGMENT.rust, arms: [40, 40] });
  },
  herd(b) {
    const herd: [number, number, number, string][] = [
      [20, 50, 26, PIGMENT.char],
      [50, 46, 24, PIGMENT.rust],
      [80, 52, 26, PIGMENT.char],
      [28, 86, 26, PIGMENT.rust],
      [58, 90, 26, PIGMENT.char],
      [88, 88, 25, PIGMENT.rust],
    ];
    for (const [x, y, s, c] of herd) sheep(b, x, y, s, c, 1);
    sheep(b, 132, 78, 38, PIGMENT.pink, -1);
    arcs(b, 132, 52, -2.5, -0.65, [26], 1.4, [PIGMENT.cobalt]);
  },
  factory(b) {
    b.fill(b.ellipse(26, 24, 11, 11, 0, 20), PIGMENT.ochre);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      b.line([
        [26 + Math.cos(a) * 14, 24 + Math.sin(a) * 14],
        [26 + Math.cos(a) * 20, 24 + Math.sin(a) * 20],
      ], 1.6, PIGMENT.ochre);
    }
    person(b, 44, 92, 60, { color: PIGMENT.char, arms: [20, 140], bend: [0, -40] });
    // a mark for every day
    for (let row = 0; row < 4; row++) {
      for (let g = 0; g < 4; g++) {
        const gx = 66 + g * 20;
        const gy = 30 + row * 16;
        if (row === 3 && g === 3) {
          b.fill([[gx, gy], [gx + 11, gy], [gx + 11, gy + 10], [gx, gy + 10]], PIGMENT.cobalt, 0.9, 0.8);
          continue;
        }
        for (let k = 0; k < 4; k++) b.line([[gx + k * 3, gy], [gx + k * 3 + 0.4, gy + 10]], 1.5, PIGMENT.red);
        b.line([[gx - 2, gy + 8], [gx + 12, gy + 2]], 1.5, PIGMENT.red);
      }
    }
  },
  crafeed(b) {
    const archer = (x: number, color: string) => {
      const p = person(b, x, 90, 48, { color, arms: [95, 85], bend: [0, -10], legs: 0.26 });
      const bx = x + 20;
      b.line(b.curve([bx - 2, p.sh - 14], [bx + 9, p.sh], [bx - 2, p.sh + 14]), 1.4, color);
      b.line([[bx - 2, p.sh - 14], [bx - 2, p.sh + 14]], 0.5, color, 0.6);
    };
    archer(22, PIGMENT.red);
    archer(44, PIGMENT.rust);
    for (const [x, y, c] of [[78, 44, PIGMENT.red], [92, 36, PIGMENT.cobalt], [70, 30, PIGMENT.rust]] as const) {
      b.line([[x - 12, y + 2], [x + 6, y - 1]], 1.1, c);
      b.line([[x + 6, y - 1], [x + 2, y - 3], [x + 3, y + 2], [x + 6, y - 1]], 1.1, c);
    }
    beast(b, 122, 92, 62, { color: PIGMENT.char, kind: 'deer', dir: -1, xray: true });
  },
  lunches(b) {
    const singer = person(b, 22, 90, 54, { color: PIGMENT.char, arms: [40, 130], bend: [0, -30] });
    arcs(b, 26, singer.headY, -0.9, 0.9, [10, 17, 24, 31], 1.5, [PIGMENT.cobalt, PIGMENT.ochre]);
    const xs = [70, 88, 106, 124, 142];
    xs.forEach((x, i) =>
      person(b, x, 90 - (i % 2) * 3, 44, { color: i % 2 ? PIGMENT.rust : PIGMENT.red, arms: [100, 100], bend: [-30, -30], legs: 0.22 }),
    );
    for (let i = 0; i < xs.length - 1; i++) b.line([[xs[i] + 8, 58 - (i % 2) * 2], [xs[i + 1] - 8, 58 - ((i + 1) % 2) * 2]], 1.6, PIGMENT.red);
  },
  ktlg(b) {
    const pots: [number, number, number, string, string, number][] = [
      [20, 26, 36, PIGMENT.rust, PIGMENT.white, 0],
      [48, 22, 44, PIGMENT.char, PIGMENT.ochre, 1],
      [78, 28, 32, PIGMENT.ochre, PIGMENT.char, 2],
      [110, 26, 42, PIGMENT.red, PIGMENT.white, 1],
      [140, 22, 34, PIGMENT.char, PIGMENT.rust, 0],
    ];
    for (const [x, w, h, c, band, style] of pots) pot(b, x, 88, w, h, c, band, style);
    const ring = b.ellipse(110, 66, 21, 30, 0.06, 30);
    b.line([...ring, ring[0]], 1.6, PIGMENT.cobalt);
    b.line([[104, 22], [110, 30], [116, 22]], 2, PIGMENT.red);
  },
  sloosh(b) {
    const xs = [24, 46, 68, 90, 112, 136];
    xs.forEach((x, i) => {
      const last = i === xs.length - 1;
      person(b, x, 90, 58, {
        color: i === 0 ? PIGMENT.char : last ? PIGMENT.cobalt : PIGMENT.red,
        robe: true,
        outline: last,
        arms: [14, 14],
      });
    });
  },
  warehouse(b) {
    const pts = spiral(b, 90, 58, 52, 3.3, 3.4, PIGMENT.ochre);
    const at = (t: number) => pts[Math.round(t * (pts.length - 1))];
    let [x, y] = at(0.42);
    sheep(b, x, y + 4, 9, PIGMENT.pink, 1);
    [x, y] = at(0.58);
    b.fill(b.ellipse(x, y, 3.4, 3.4, 0, 14), PIGMENT.ochre);
    [x, y] = at(0.7);
    person(b, x, y + 6, 13, { color: PIGMENT.char });
    [x, y] = at(0.8);
    pot(b, x, y + 5, 7, 10, PIGMENT.red, PIGMENT.white, 0);
    [x, y] = at(0.88);
    arcs(b, x, y, -0.9, 0.9, [3, 5.5], 0.8, [PIGMENT.cobalt]);
    [x, y] = at(0.95);
    beast(b, x, y + 6, 14, { color: PIGMENT.rust, kind: 'deer' });
    for (let i = 0; i < 26; i++) {
      const [px, py] = at(0.08 + b.r() * 0.9);
      b.dot(px + (b.r() - 0.5) * 9, py + (b.r() - 0.5) * 9, 0.9, i % 4 ? PIGMENT.red : PIGMENT.cobalt);
    }
  },
  end(b) {
    hand(b, 40, 54, 24, -0.25, PIGMENT.ochre, 0.8);
    hand(b, 76, 46, 26, 0.05, PIGMENT.red, 0.9);
    hand(b, 116, 54, 27, 0.3, PIGMENT.cobalt, 1);
  },
};

/** Pixels per art unit in the painted textures. */
export const ART_PX = 6.4;

/** Draws one painting into a fresh canvas, transparent where the rock shows through. */
export function paint(id: ArtId, box: [number, number], seed: number): HTMLCanvasElement {
  const [W, H] = box;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * ART_PX);
  canvas.height = Math.round(H * ART_PX);
  const c = canvas.getContext('2d')!;
  c.scale(ART_PX, ART_PX);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const b = new Brush(c, mulberry(seed));
  PAINT[id](b, W, H);
  weather(b, W, H, Math.round(W * H * 0.09));
  return canvas;
}
