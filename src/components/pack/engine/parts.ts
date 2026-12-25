import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** One unit is about 8 cm. y is up, the front faces +z. A phone lies flat with its top away from you, and a small factory stands on its glass. */
export const PHONE = { w: 0.4, h: 0.84, d: 0.044, r: 0.058 };
/** The phone lying down: how much bigger than drawn, its footprint, where the glass is. `py` is one storey, phone to phone. */
export const LIE = 2.38;
export const CELL = { w: PHONE.w * LIE, d: PHONE.h * LIE, floor: PHONE.d * LIE + 0.002, px: 1.12, py: 1.08, pz: 2.2 };

type G = T.BufferGeometry;
/** The same parts with square edges and fewer sides, for when a hundred machines are on screen and each is thumbnail-sized. */
let plain = false;
export function simple<R>(make: () => R): R {
  plain = true;
  try {
    return make();
  } finally {
    plain = false;
  }
}
const flat = (g: G) => {
  const f = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(f.attributes)) if (!["position", "normal", "uv"].includes(k)) f.deleteAttribute(k);
  return f;
};
const join = (list: G[]) => mergeGeometries(list.map(flat));
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.008) => {
  const m = Math.min(w, h, d);
  return (r && m > 0.012 && !plain ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, m * 0.45)) : new T.BoxGeometry(w, h, d)).translate(x, y, z);
};
const cyl = (r: number, h: number, x = 0, y = 0, z = 0, axis: "x" | "y" | "z" = "y", r2 = r, n = 24) => {
  const g = new T.CylinderGeometry(r2, r, h, plain ? 7 : n);
  if (axis === "x") g.rotateZ(Math.PI / 2);
  if (axis === "z") g.rotateX(Math.PI / 2);
  return g.translate(x, y, z);
};

function roundRect(w: number, h: number, r: number) {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** The phone, centred on its own middle, screen towards +z. */
export function phoneBody() {
  const { w, h, d, r } = PHONE, b = 0.007;
  const shell = new T.ExtrudeGeometry(roundRect(w - b * 2, h - b * 2, r - b), { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: plain ? 1 : 4, curveSegments: plain ? 3 : 14 });
  shell.translate(0, 0, -d / 2 + b);
  const list: G[] = [toCreasedNormals(shell, 0.7)];
  if (plain) return join(list);
  list.push(box(0.007, 0.095, 0.014, w / 2 + 0.0015, 0.13, 0, 0.003), box(0.007, 0.05, 0.014, -w / 2 - 0.0015, 0.17, 0, 0.003), box(0.007, 0.05, 0.014, -w / 2 - 0.0015, 0.1, 0, 0.003));
  const island = new T.ExtrudeGeometry(roundRect(0.17, 0.17, 0.04), { depth: 0.01, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 8 });
  list.push(island.rotateY(Math.PI).translate(-0.09, 0.3, -d / 2));
  for (const [x, y] of [[-0.13, 0.34], [-0.13, 0.26], [-0.055, 0.3]]) list.push(cyl(0.03, 0.02, x, y, -d / 2 - 0.018, "z"));
  return join(list);
}
export function phoneGlass(grow = 0) {
  const w = PHONE.w - 0.022 + grow, h = PHONE.h - 0.022 + grow, g = new T.ShapeGeometry(roundRect(w, h, PHONE.r - 0.011), 14);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g.translate(0, 0, PHONE.d / 2 + 0.0006);
}
/** A finished post, printed on card. */
export function card() {
  const w = 0.2, h = 0.355, t = 0.008, e = new T.ExtrudeGeometry(roundRect(w, h, 0.012), { depth: t, bevelEnabled: false, curveSegments: plain ? 1 : 4 });
  const p = e.attributes.position, uv = e.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return e;
}

const lathe = (pts: [number, number][], n: number) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), plain ? 14 : n);
const ball = (r: number, x = 0, y = 0, z = 0, a = 36, b = 24) => new T.SphereGeometry(r, plain ? 10 : a, plain ? 7 : b).translate(x, y, z);
const ring = (r: number, t: number, y = 0) => new T.TorusGeometry(r, t, plain ? 5 : 12, plain ? 14 : 72).rotateX(Math.PI / 2).translate(0, y, 0);

/** The factory: a timber shed at the back of the phone, its belt running out towards you. The floor is y = 0. */
export const SHED = { x0: -0.4, x1: 0.4, z0: -0.92, z1: -0.16, h: 0.56, belt: 0.2, bx: 0.17, out: 0.36, chimney: [0.2, -0.72] as const };
export function shedParts() {
  const { x0, x1, z0, z1, h, belt, bx, out } = SHED, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, t = 0.035;
  const wall: G[] = [], roof: G[] = [], dark: G[] = [], wood: G[] = [], rub: G[] = [], metal: G[] = [], glow: G[] = [];
  // front, with a mouth for the belt and two windows
  const door = [bx - 0.15, bx + 0.15, 0.1, 0.42], win = [-0.33, -0.06, 0.2, 0.42], f = new T.Shape();
  f.moveTo(x0, 0).lineTo(x1, 0).lineTo(x1, h).lineTo(x0, h).closePath();
  for (const [a, b, lo, hi] of [door, win]) f.holes.push(new T.Path().moveTo(a, lo).lineTo(a, hi).lineTo(b, hi).lineTo(b, lo).closePath());
  const front = new T.ExtrudeGeometry(f, { depth: t - 0.012, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: plain ? 1 : 2 });
  wall.push(front.translate(0, 0, z1 - t + 0.006), box(w, h, t, cx, h / 2, z0 + t / 2));
  // the sides rise into three teeth
  const teeth = 3, step = d / teeth, rise = 0.19;
  for (const x of [x0 + t / 2, x1 - t / 2]) {
    const g = new T.Shape().moveTo(0, 0).lineTo(d, 0).lineTo(d, h);
    for (let i = teeth - 1; i >= 0; i--) g.lineTo((i + 1) * step, h + rise).lineTo(i * step, h);
    g.closePath();
    wall.push(new T.ExtrudeGeometry(g, { depth: t - 0.01, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: plain ? 1 : 2 }).translate(0, 0, -t / 2 + 0.005).rotateY(-Math.PI / 2).translate(x, 0, z0));
  }
  for (let i = 0; i < teeth; i++) {
    const a = Math.atan2(rise, step), len = Math.hypot(rise, step) + 0.035, zc = z0 + (i + 0.5) * step;
    // corrugated tin on the slope, a lit window on the upright
    const n = plain ? 2 : 60, tin = new T.PlaneGeometry(w + 0.05, len, n, 1), p = tin.attributes.position;
    if (!plain) for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 95) * 0.0065);
    tin.computeVertexNormals();
    const low = tin.clone().rotateY(Math.PI).translate(0, 0, -0.008);
    roof.push(...[tin, low].map((g) => g.rotateX(-Math.PI / 2).rotateX(-a).translate(cx, h + rise / 2 + 0.014, zc)));
    glow.push(box(w - t * 2, rise - 0.03, 0.006, cx, h + rise / 2 - 0.004, zc + step / 2 - 0.006, 0));
    for (let k = 0; k <= 4; k++) wood.push(box(0.012, rise - 0.015, 0.014, x0 + t + (k / 4) * (w - t * 2), h + rise / 2 - 0.004, zc + step / 2, 0.003));
    wood.push(box(w, 0.018, 0.02, cx, h + rise + 0.002, zc + step / 2, 0.005));
  }
  glow.push(box(0.27, 0.22, 0.004, -0.195, 0.31, z1 - t - 0.004, 0));
  // trim: corner posts, a plinth, window and door frames
  for (const x of [x0, x1]) for (const z of [z0, z1]) wood.push(box(0.045, h + 0.012, 0.045, x, h / 2, z, 0.008));
  wood.push(box(w + 0.05, 0.05, 0.03, cx, 0.025, z1 + 0.006), box(0.03, 0.05, d, x0 - 0.006, 0.025, cz), box(w + 0.05, 0.034, 0.034, cx, h, z1 + 0.004));
  for (const [a, b, lo, hi] of [door, win]) wood.push(box(b - a + 0.05, 0.026, 0.024, (a + b) / 2, hi, z1 + 0.006, 0.006), box(0.026, hi - lo + 0.03, 0.024, a, (lo + hi) / 2, z1 + 0.006, 0.006), box(0.026, hi - lo + 0.03, 0.024, b, (lo + hi) / 2, z1 + 0.006, 0.006));
  wood.push(box(0.32, 0.022, 0.05, -0.195, 0.196, z1 + 0.018, 0.006), box(0.012, 0.22, 0.014, -0.195, 0.31, z1, 0.003), box(0.27, 0.012, 0.014, -0.195, 0.31, z1, 0.003));
  dark.push(box(0.34, 0.36, 0.3, bx, 0.26, z1 - 0.19, 0));
  for (let k = 0; k < 7; k++) rub.push(box(0.036, 0.11 + (k % 3) * 0.008, 0.005, bx - 0.12 + k * 0.04, 0.365, z1 - 0.012 + (k % 2) * 0.006, 0));
  // the belt: a loop over rollers, two rails, four legs
  const len = out - (z1 - 0.2), bz = (out + z1 - 0.2) / 2, r = 0.03, loop = new T.Shape();
  loop.moveTo(-len / 2, -r).lineTo(len / 2, -r).absarc(len / 2, 0, r, -Math.PI / 2, Math.PI / 2, false).lineTo(-len / 2, r).absarc(-len / 2, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  rub.push(new T.ExtrudeGeometry(loop, { depth: 0.235, bevelEnabled: false, curveSegments: plain ? 3 : 10 }).translate(0, 0, -0.1175).rotateY(-Math.PI / 2).translate(bx, belt - r, bz));
  for (const x of [-1, 1]) {
    wood.push(box(0.022, 0.05, len + 0.05, bx + x * 0.134, belt - 0.026, bz, 0.006));
    for (const z of [z1 + 0.09, out - 0.05]) wood.push(box(0.03, belt - 0.03, 0.03, bx + x * 0.134, (belt - 0.03) / 2, z, 0.005));
    for (const z of [z1 + 0.05, z1 + 0.22, out - 0.01]) metal.push(cyl(0.011, 0.012, bx + x * 0.148, belt - 0.028, z, "x"));
  }
  metal.push(cyl(0.024, 0.262, bx, belt - r, out, "x"));
  // a pipe up the side, a tap on it
  metal.push(cyl(0.016, 0.42, x0 - 0.026, 0.24, z0 + 0.3), cyl(0.024, 0.02, x0 - 0.026, 0.45, z0 + 0.3), cyl(0.024, 0.02, x0 - 0.026, 0.1, z0 + 0.3), cyl(0.034, 0.008, x0 - 0.05, 0.27, z0 + 0.3, "x"));
  return { wall: join(wall), roof: join(roof), dark: join(dark), wood: join(wood), rub: join(rub), metal: join(metal), glow: join(glow) };
}
/** Origin at its foot, on the floor; stretched to fit under the next phone or left tall on top. */
export function chimneyParts() {
  const [x, z] = SHED.chimney, n = 40;
  return { stack: join([lathe([[0.001, 0], [0.105, 0], [0.105, 0.01], [0.078, 1], [0.05, 1], [0.05, 0.9]], n).translate(x, 0, z)]), collar: join([ring(0.082, 0.014, 0.94).translate(x, 0, z), lathe([[0.088, 0.8], [0.089, 0.81], [0.086, 0.86], [0.085, 0.87]], n).translate(x, 0, z)]) };
}
export const puffs = [[0.0, 0.06, 0, 0.09], [0.07, 0.15, 0.03, 0.11], [-0.05, 0.2, -0.04, 0.12], [0.06, 0.29, -0.03, 0.12], [0.16, 0.33, 0.04, 0.1], [0.1, 0.42, 0.02, 0.09], [0.22, 0.44, -0.02, 0.07]];
export const cotton = () => join(puffs.map(([x, y, z, r]) => ball(r, x, y, z, 24, 16)));
/** Four turned posts that hold the next phone up. Hung from the phone above, so they fall with it. */
export function posts() {
  const h = CELL.py - CELL.floor, l: G[] = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) l.push(lathe([[0.001, -h], [0.04, -h], [0.04, -h + 0.03], [0.024, -h + 0.06], [0.024, -0.06], [0.04, -0.03], [0.04, 0], [0.001, 0]], plain ? 6 : 20).translate(x * (CELL.w / 2 - 0.05), 0, z * (CELL.d / 2 - 0.06)));
  return join(l);
}

/**
 * The worker: a knitted sack with a flip-top head, a hard hat and mittens. Origin between its feet.
 * The head turns on a hinge at the back of the mouth.
 */
export const DOLL = { mouth: 0.36, hinge: -0.145, r: 0.176, flat: 0.92, arm: [0.165, 0.29] as const, eyes: [0.074, 0.15, 0.142] as const };
export const KNIT = { body: [62, 40] as [number, number], head: [62, 28] as [number, number], arm: [20, 24] as [number, number] };
export function dollParts() {
  const { mouth: H, hinge, r, flat: k, eyes } = DOLL, squash = (g: G) => g.scale(1, 1, k);
  const curve = (pts: [number, number][], n: number) => new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))).getPoints(plain ? 7 : n);
  const spin = (pts: T.Vector2[], n: number) => {
    const g = new T.LatheGeometry(pts, plain ? 16 : n, Math.PI);
    return g;
  };
  const body = squash(spin(curve([[0.14, 0], [0.195, 0.012], [0.205, 0.035], [0.196, 0.06], [0.2, 0.1], [0.215, 0.17], [0.205, 0.25], [0.18, 0.32], [r, H]], 60), 96));
  const cuff = squash(ring(0.196, 0.022, 0.024));
  const head = squash(spin(curve([[r, 0], [0.19, 0.05], [0.19, 0.11], [0.172, 0.17], [0.13, 0.222], [0.07, 0.248], [0.001, 0.254]], 44), 96)).translate(0, 0, -hinge);
  const lipLow = squash(ring(r - 0.004, 0.021, H)), lipUp = squash(ring(r - 0.002, 0.02, 0.004)).translate(0, 0, -hinge);
  // the inside: a dark bowl below, a dark vault above, a tongue that rests in the bowl
  const gum = squash(spin([[0.001, H - 0.075], [0.09, H - 0.066], [0.15, H - 0.03], [r - 0.008, H + 0.004]].map(([x, y]) => new T.Vector2(x, y)), 48));
  const vault = squash(spin([[r - 0.008, 0], [0.15, 0.03], [0.09, 0.06], [0.001, 0.068]].map(([x, y]) => new T.Vector2(x, y)), 48)).translate(0, 0, -hinge);
  const tongue = ball(1, 0, 0, 0).scale(0.1, 0.03, 0.115).rotateX(-0.16).translate(0, H - 0.008, 0.03);
  const [ex, ey, ez] = eyes, E = 0.07;
  const eyeWhite = join([-1, 1].map((s) => ball(E, s * ex, ey, ez - hinge, 40, 28)));
  // lids sit on the ball, a little low, a little sleepy
  const lid = (s: number) => new T.SphereGeometry(E + 0.0055, plain ? 10 : 36, plain ? 5 : 16, 0, Math.PI * 2, 0, Math.PI * 0.36).rotateX(-0.12).rotateZ(-s * 0.13).translate(s * ex, ey, ez - hinge);
  const lids = join([-1, 1].flatMap((s) => [lid(s), new T.TorusGeometry((E + 0.0045) * Math.sin(Math.PI * 0.36), 0.0068, plain ? 4 : 10, plain ? 12 : 44).rotateX(Math.PI / 2).translate(0, (E + 0.0045) * Math.cos(Math.PI * 0.36), 0).rotateX(-0.12).rotateZ(-s * 0.13).translate(s * ex, ey, ez - hinge)]));
  const pupil = new T.SphereGeometry(E + 0.0012, plain ? 9 : 32, plain ? 3 : 10, 0, Math.PI * 2, 0, 0.46).rotateX(Math.PI / 2);
  // hard hat, tipped back
  const tip = (g: G) => g.rotateX(-0.3).translate(0, 0.212, -hinge - 0.07);
  const hat = join([tip(squash(spin(curve([[0.176, 0], [0.173, 0.03], [0.155, 0.085], [0.11, 0.13], [0.05, 0.149], [0.001, 0.152]], 30), 72))), tip(squash(lathe([[0.165, 0.002], [0.214, -0.012], [0.219, -0.008], [0.214, -0.001], [0.176, 0.014]], 72)).scale(1, 1, 1.05)), tip(new T.TorusGeometry(0.146, 0.012, plain ? 4 : 10, plain ? 10 : 40, Math.PI * 0.82).rotateZ(Math.PI * 0.09).rotateY(Math.PI / 2).scale(1.5, 1, 0.95).translate(0, 0.004, 0))]);
  // an arm hangs from the shoulder along -y and bends forward; a mitten at the end
  const path = new T.CatmullRomCurve3([[0, 0.012, 0], [0.012, -0.07, 0.004], [0.016, -0.14, 0.03], [0.008, -0.2, 0.07]].map(([x, y, z]) => new T.Vector3(x, y, z)));
  const arm = new T.TubeGeometry(path, plain ? 5 : 36, 0.036, plain ? 7 : 24, false), uv = arm.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
  const mitt = join([ball(1, 0, 0, 0, 28, 20).scale(0.046, 0.056, 0.034).rotateX(-0.9).translate(0.006, -0.226, 0.1), ball(1, 0, 0, 0, 18, 12).scale(0.018, 0.034, 0.019).rotateZ(0.7).rotateX(-0.7).translate(-0.036, -0.206, 0.096), new T.TorusGeometry(0.036, 0.011, plain ? 4 : 10, plain ? 8 : 28).rotateX(0.95).translate(0.009, -0.196, 0.066)]);
  return { body: flat(body), head: flat(head), lipLow: join([lipLow, cuff]), lipUp: flat(lipUp), gum: flat(gum), vault: flat(vault), tongue: flat(tongue), eyeWhite, lids, pupil: flat(pupil), hat, arm: flat(arm), mitt };
}
