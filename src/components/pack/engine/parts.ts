import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Everything here is in metres-ish: a phone is 0.84 tall, one factory 1.5 wide. y is up, the front faces +z. */
export const PHONE = { w: 0.4, h: 0.84, d: 0.044, r: 0.058 };
export const CELL = { w: 1.5, h: 1.5, d: 1.2, base: 0.26, px: 1.6, py: 1.54, pz: 1.3 };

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
/** A finished post, as a card: the arms carry these. */
export function card() {
  const g = new T.ShapeGeometry(roundRect(0.17, 0.302, 0.018), 6), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.17 + 0.5, p.getY(i) / 0.302 + 0.5);
  return g;
}

/** An aluminium post with a slot down each side. */
function rail(len: number, s: number) {
  if (plain) return new T.BoxGeometry(s, s, len);
  const h = s / 2, k = s * 0.13, d = s * 0.2, o = new T.Shape(), c = s * 0.07;
  o.moveTo(-h + c, -h);
  o.lineTo(-k, -h).lineTo(-k, -h + d).lineTo(k, -h + d).lineTo(k, -h).lineTo(h - c, -h).lineTo(h, -h + c);
  o.lineTo(h, -k).lineTo(h - d, -k).lineTo(h - d, k).lineTo(h, k).lineTo(h, h - c).lineTo(h - c, h);
  o.lineTo(k, h).lineTo(k, h - d).lineTo(-k, h - d).lineTo(-k, h).lineTo(-h + c, h).lineTo(-h, h - c);
  o.lineTo(-h, k).lineTo(-h + d, k).lineTo(-h + d, -k).lineTo(-h, -k).lineTo(-h, -h + c).closePath();
  return new T.ExtrudeGeometry(o, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2);
}
const railX = (len: number, s: number, x: number, y: number, z: number) => rail(len, s).rotateY(Math.PI / 2).translate(x, y, z);
const railY = (len: number, s: number, x: number, y: number, z: number) => rail(len, s).rotateX(Math.PI / 2).translate(x, y, z);
const railZ = (len: number, s: number, x: number, y: number, z: number) => rail(len, s).translate(x, y, z);

export function cellParts() {
  const { w, h, d, base } = CELL, s = 0.082, X = w / 2 - s / 2 - 0.02, Z = d / 2 - s / 2 - 0.02;
  // ---- the base: a plinth, a rim, a deck, and the little stand the phone sits in
  const ink: G[] = [box(w, 0.1, d, 0, 0.05, 0, 0.012), box(w - 0.035, 0.13, d - 0.035, 0, 0.155, 0, 0.01)];
  for (const z of [-1, 1]) ink.push(box(w - 0.05, 0.05, 0.05, 0, base - 0.02, z * (d / 2 - 0.045)));
  for (const x of [-1, 1]) ink.push(box(0.05, 0.05, d - 0.05, x * (w / 2 - 0.045), base - 0.02, 0));
  ink.push(box(0.3, 0.03, 0.13, 0, base + 0.012, 0, 0.01), box(0.3, 0.05, 0.022, 0, base + 0.04, 0.05, 0.006), box(0.09, 0.34, 0.024, 0, base + 0.18, -0.072, 0.008));
  ink.push(box(0.25, 0.022, 0.36, 0.45, base + 0.012, 0.22, 0.008)); // tray for finished posts
  ink.push(box(0.2, 0.09, 0.2, -0.47, base + 0.045, -0.3, 0.012), box(0.2, 0.055, 0.16, 0.42, base + 0.028, -0.36, 0.012));
  const deck: G[] = [box(w - 0.1, 0.016, d - 0.1, 0, base - 0.004, 0, 0)];
  const steel: G[] = [];
  for (const [x, z] of [[-0.6, 0.42], [-0.5, 0.42], [-0.6, 0.32], [0.17, 0.42], [0.24, 0.42], [-0.18, -0.42], [-0.08, -0.42], [0.1, -0.42]]) steel.push(cyl(0.011, 0.075, x, base + 0.037, z), cyl(0.017, 0.022, x, base + 0.082, z));
  steel.push(cyl(0.05, 0.05, -0.47, base + 0.115, -0.3), cyl(0.032, 0.012, -0.47, base + 0.146, -0.3), box(0.15, 0.006, 0.11, 0.42, base + 0.059, -0.36, 0));
  const glow: G[] = [box(0.22, 0.012, 0.006, -0.5, 0.155, d / 2 - 0.0165, 0), box(0.02, 0.012, 0.006, -0.34, 0.155, d / 2 - 0.0165, 0), box(0.24, 0.006, 0.006, 0, base + 0.05, 0.0625, 0)];

  // ---- the frame that comes down over it
  const top = h - s / 2, frame: G[] = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    frame.push(railY(h - base - s, s, x * X, base + (h - base - s) / 2, z * Z));
    frame.push(box(0.12, 0.018, 0.12, x * (X - 0.005), base + 0.012, z * (Z - 0.005), 0.005), box(s + 0.012, s + 0.012, s + 0.012, x * X, top, z * Z, 0.01));
    frame.push(box(0.07, 0.07, 0.016, x * (X - 0.07), top - 0.07, z * Z, 0.004), box(0.016, 0.07, 0.07, x * X, top - 0.07, z * (Z - 0.07), 0.004));
  }
  for (const z of [-1, 1]) frame.push(railX(X * 2 - s, s, 0, top, z * Z));
  for (const x of [-1, 1]) frame.push(railZ(Z * 2 - s, s, x * X, top, 0));
  for (const x of [-0.45, -0.15, 0.15, 0.45]) frame.push(railZ(Z * 2 - s, 0.06, x, top + 0.008, 0));
  frame.push(box(0.17, 0.05, 0.17, 0.45, top - 0.05, 0), box(0.17, 0.05, 0.17, -0.45, top - 0.05, 0));
  frame.push(box(0.16, 0.2, 0.05, X, 0.78, -Z + 0.075, 0.01), box(0.02, 0.62, 0.02, X - 0.02, 1.1, -Z + 0.075, 0.004));
  const lamps: G[] = [];
  for (const z of [-1, 1]) lamps.push(box(1.06, 0.008, 0.022, 0, top - s / 2 - 0.005, z * (Z - 0.004), 0));
  lamps.push(box(0.05, 0.05, 0.004, X, 0.82, -Z + 0.102, 0));
  return { ink: join(ink), deck: join(deck), steel: join(steel), glow: join(glow), frame: join(frame), lamps: join(lamps) };
}

export const ARM = { a: 0.47, b: 0.43, tool: 0.15 };
/** Arm pieces run from the origin along +y; x is the hinge. */
export function armParts() {
  const limb = (len: number, r: number, r2: number) => join([
    cyl(r, r * 2.5, 0, 0, 0, "x"), cyl(r * 0.72, r * 2.7, 0, 0, 0, "x"),
    new T.CylinderGeometry(r2 * 0.86, r * 0.86, len - r, plain ? 7 : 24, 1).translate(0, len / 2, 0),
    new T.TorusGeometry(r * 0.88, r * 0.12, plain ? 3 : 8, plain ? 7 : 24).rotateX(Math.PI / 2).translate(0, r * 1.25, 0),
    cyl(r2 * 1.02, r2 * 2.3, 0, len, 0, "x"),
  ]);
  const shoulder = join([cyl(0.075, 0.07, 0, -0.035, 0), cyl(0.066, 0.07, 0, -0.1, 0), box(0.15, 0.09, 0.1, 0, -0.14, 0, 0.02)]);
  const grip = join([cyl(0.036, 0.06, 0, 0.03, 0), cyl(0.024, 0.05, 0, 0.085, 0), box(0.09, 0.016, 0.05, 0, 0.112, 0, 0.005), cyl(0.014, 0.03, -0.03, 0.134, 0, "y", 0.02, 14), cyl(0.014, 0.03, 0.03, 0.134, 0, "y", 0.02, 14)]);
  const eye = join([cyl(0.034, 0.04, 0, 0.02, 0), box(0.15, 0.085, 0.1, 0, 0.075, 0, 0.018), cyl(0.04, 0.05, 0, 0.14, 0), cyl(0.031, 0.012, 0, 0.17, 0)]);
  const rings = cyl(0.024, 0.131, 0, 0, 0, "x"); // a lit cap on either side of the elbow
  const lens = new T.TorusGeometry(0.041, 0.006, plain ? 3 : 8, plain ? 8 : 28).rotateX(Math.PI / 2).translate(0, 0.166, 0);
  return { shoulder, upper: limb(ARM.a, 0.056, 0.047), lower: limb(ARM.b, 0.047, 0.036), grip, eye, rings: flat(rings), lens: flat(lens) };
}
