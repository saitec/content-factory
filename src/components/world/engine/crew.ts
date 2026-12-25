import * as THREE from "three";
import { BURSTS, PIECES } from "./shaders";

/** Everybody who works here, and what they throw. The hall asks `World` for meshes; this decides what they do. */
export type Part = { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>; show(on: boolean): void; u(k: string): { value: unknown } };
type U = Record<string, { value: unknown }>;
export type Kit = {
  scene: THREE.Scene;
  shared: U;
  geo: Record<string, THREE.BufferGeometry>;
  part: (geo: THREE.BufferGeometry, parent: THREE.Object3D, shadow?: boolean) => Part;
  screen: (defines: Record<string, number>, uniforms: U, parent: THREE.Object3D) => Part;
};
export type Now = { t: number; dt: number; cam: THREE.PerspectiveCamera; ptr: THREE.Vector2; party: number; night: number; still: boolean };

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Beats a second when the ball is out. The same number is in the shader. */
export const TEMPO = 2.0333;

type Who = {
  id: string;
  paint: string;
  ink: string;
  hat?: string;
  hold?: "carton" | "mop";
  /** Where they work: from here to there (x along the line, y towards you is minus), and how long a round takes. */
  from: [number, number];
  to: [number, number];
  round: number;
  /** Height of what they stand on: Pip rides the belt. */
  up?: number;
  /** Where in the round they are when the clock starts. */
  start: number;
  mood: number;
};
/** One for each stop of the walk, in order. */
export const CREW: Who[] = [
  { id: "pip", paint: "#ff6a10", ink: "#ffd7a0", from: [0.9, -0.1], to: [2.6, 0.15], up: 0.965, round: 16, start: 0, mood: 1, hat: undefined },
  { id: "dot", paint: "#ffffff", ink: "#7be3ff", hat: "hat_hard", hold: "carton", from: [11.2, -1.75], to: [9.2, -1.8], round: 17, start: 0.1, mood: 0.3 },
  { id: "bam", paint: "#6a3be0", ink: "#ff8fd0", hat: "hat_phones", from: [30.2, -1.75], to: [28.4, -1.85], round: 21, start: 0.05, mood: 1 },
  { id: "nerd", paint: "#1fb6a6", ink: "#d8ff3a", hat: "hat_beanie", from: [50.0, -1.5], to: [48.6, -1.6], round: 19, start: 0.1, mood: 0.2 },
  { id: "mop", paint: "#ff3d6e", ink: "#fff1c9", hold: "mop", from: [62.1, -2.3], to: [63.0, -2.4], round: 9, start: 0, mood: -0.7 },
  { id: "ziggy", paint: "#e7ff07", ink: "#c9ff5a", hat: "hat_party", from: [76.3, -1.65], to: [77.4, -1.75], round: 14, start: 0.05, mood: 1 },
  { id: "boss", paint: "#ffffff", ink: "#ffc84a", hat: "hat_crown", from: [78.0, -3.1], to: [79.0, -2.2], round: 23, start: 0.05, mood: 0.7 },
];
const SIZE = 1.18;

type Bot = Who & {
  g: THREE.Group; // stands on the floor
  lean: THREE.Group; // sways over the wheel
  parts: Part[];
  face: Part;
  wheel: Part;
  arms: THREE.Group[];
  at: THREE.Vector3;
  yaw: number;
  v: number;
  roll: number;
  tilt: number;
  air: number;
  vy: number;
  spin: number;
  squash: number;
  pleased: number;
  gaze: THREE.Vector2;
  on: boolean;
};

export class Crew {
  readonly bots: Bot[] = [];
  private readonly eyes: { part: Part; shut: number; gaze: THREE.Vector2 }[] = [];
  private readonly ball: Part;
  private readonly signs: { part: Part; x: number; rgb: [number, number, number]; from: number }[] = [];
  private readonly at: THREE.Vector4[];
  private readonly how: THREE.Vector4[];
  private slot = 0;
  private t = 0;
  private mood = 0;
  private moodAt = -10;

  constructor(private readonly kit: Kit) {
    const { geo, scene } = kit;
    for (const w of CREW) {
      const g = new THREE.Group(), lean = new THREE.Group(), parts: Part[] = [];
      g.scale.setScalar(SIZE);
      scene.add(g);
      g.add(lean);
      const add = (n: string, parent: THREE.Object3D, shadow = true) => {
        const p = kit.part(geo[n], parent, shadow);
        parts.push(p);
        return p;
      };
      const paint = new THREE.Color(w.paint);
      const colour = (p: Part) => (p.u("uPaint").value as THREE.Vector3).set(paint.r, paint.g, paint.b);
      colour(add("bot", lean));
      const wheel = add("bot_wheel", g);
      wheel.mesh.position.y = 0.17;
      const arms = [-1, 1].map((s) => {
        const a = new THREE.Group();
        a.position.set(s * 0.29, 0.44, 0);
        lean.add(a);
        colour(add("bot_arm", a, false));
        return a;
      });
      if (w.hat) {
        const h = add(w.hat, lean);
        h.mesh.position.set(w.hat === "hat_party" ? 0.12 : 0, w.hat === "hat_party" ? 1.06 : w.hat === "hat_crown" ? 1.075 : w.hat === "hat_beanie" ? 1.0 : 1.05, 0);
        if (w.hat === "hat_phones") h.mesh.position.y = 1.09;
        h.mesh.rotation.z = { hat_party: -0.28, hat_crown: 0.16, hat_hard: 0.05 }[w.hat] ?? 0;
      }
      if (w.hold === "carton") add("carton", lean).mesh.position.set(0, 0.42, 0.43);
      if (w.hold === "mop") {
        const m = add("mop", g);
        m.mesh.position.set(0.12, 0, 0.42);
      }
      const ink = new THREE.Color(w.ink);
      const face = kit.screen({ FACE: 1 }, { uSize: { value: new THREE.Vector2(0.56, 0.31) }, uCorner: { value: 0.125 }, uInk: { value: new THREE.Vector3(ink.r, ink.g, ink.b) }, uPower: { value: 3.4 } }, lean);
      face.mesh.position.set(0, 0.86, 0.2495);
      parts.push(face);
      this.bots.push({ ...w, g, lean, parts, face, wheel, arms, at: new THREE.Vector3(w.from[0], 0, -w.from[1]), yaw: 0, v: 0, roll: 0, tilt: 0, air: 0, vy: 0, spin: 0, squash: 0, pleased: 0, gaze: new THREE.Vector2(), on: false });
    }
    // the copier has always had three eyes; now they work
    for (const dx of [-1.45, 0, 1.45]) {
      const part = kit.screen({ EYEBALL: 1 }, { uSize: { value: new THREE.Vector2(0.9, 0.9) }, uCorner: { value: 0.45 } }, scene);
      part.mesh.position.set(62.5 + dx, 2.15, 1.81);
      this.eyes.push({ part, shut: 0, gaze: new THREE.Vector2() });
    }
    this.ball = kit.part(geo.ball, scene);
    for (const [n, x, z, y, rgb, from] of [["neon_in", 15.4, 3.65, 2.1, [1, 0.03, 0.2], 0.4], ["neon_no", 53.5, 3.75, 0.1, [1, 0.04, 0.007], 0], ["neon_yes", 68.4, 3.6, 0.1, [0.8, 1, 0.01], 0]] as const) {
      const part = kit.part(geo[n], scene, false);
      part.mesh.position.set(x, z, -y);
      this.signs.push({ part, x, rgb: [...rgb], from });
    }
    // sparks and paper
    const q = new THREE.InstancedBufferGeometry(), n = BURSTS * PIECES, seed = new Float32Array(n * 4).map(() => Math.random()), slot = new Float32Array(n).map((_, i) => Math.floor(i / PIECES));
    q.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    q.setIndex([0, 1, 2, 0, 2, 3]);
    q.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
    q.setAttribute("aSlot", new THREE.InstancedBufferAttribute(slot, 1));
    q.instanceCount = n;
    this.at = Array.from({ length: BURSTS }, () => new THREE.Vector4(0, -9, 0, -99));
    this.how = Array.from({ length: BURSTS }, () => new THREE.Vector4());
    this.bits = q;
  }
  readonly bits: THREE.InstancedBufferGeometry;
  readonly dt = { value: 1 / 60 };
  burstUniforms(): U {
    return { uAt: { value: this.at }, uHow: { value: this.how }, uDt: this.dt };
  }

  /** Throw something: 0 sparks, 1 confetti. The oldest throw makes room. */
  throwAt(kind: 0 | 1, x: number, y: number, z: number, vx: number, vy: number, vz: number) {
    const i = (this.slot = (this.slot + 1) % BURSTS);
    this.at[i].set(x, y, z, this.t);
    this.how[i].set(vx, vy, vz, kind);
  }
  /** How the last post did: everyone's face follows it for a moment. */
  react(good: boolean) {
    this.mood = good ? 1 : -1;
    this.moodAt = this.t;
  }

  step(n: Now) {
    const { t, dt, cam } = n, camX = cam.position.x, beat = t * TEMPO, thump = Math.exp(-(beat % 1) * 4);
    this.t = t;
    this.dt.value = Math.max(dt, 1 / 240);
    const news = Math.exp(-Math.max(0, t - this.moodAt - 0.6) * 1.2) * this.mood;
    const ndc = new THREE.Vector3();

    this.bots.forEach((b, i) => {
      const x0 = b.at.x;
      const near = Math.abs(b.at.x - camX) < (b.id === "pip" ? 16 : 20);
      if (near !== b.on || !b.g.userData.set) {
        b.on = b.g.userData.set = near;
        b.g.userData.set = true;
        for (const p of b.parts) p.show(near);
      }
      if (!near) return;

      // the round: wait here, roll there, wait, roll back
      const ph = (t / b.round + b.start) % 1, busy = b.hold === "mop";
      const k = busy ? 0.5 - 0.5 * Math.cos(ph * TAU) : ss(0.42, 0.52, ph) - ss(0.9, 1, ph);
      b.at.x = b.from[0] + (b.to[0] - b.from[0]) * k;
      b.at.z = -(b.from[1] + (b.to[1] - b.from[1]) * k);
      const dx = b.at.x - x0, v = dt > 0 ? clamp(dx / dt, -4, 4) : 0;
      b.v += (v - b.v) * Math.min(1, dt * 9);
      const face = Math.atan2(cam.position.x - b.at.x, cam.position.z - b.at.z);
      let want = clamp(face, -1.25, 1.25);
      if (Math.abs(b.v) > 0.12 && !busy) want = Math.sign(b.v) * 1.15;
      if (busy) want = want * 0.55 + Math.sin(ph * TAU * 2) * 0.12;
      if (n.party > 0.2) want += Math.sin(beat * Math.PI * 0.5 + i) * 0.5 * n.party;
      b.yaw += (want - b.yaw) * (n.still ? 1 : 1 - Math.exp(-5 * dt));
      // poked: a jump, a turn in the air, a soft landing
      if (b.vy || b.air) {
        b.vy -= 13 * dt;
        b.air += b.vy * dt;
        b.spin = Math.max(0, b.spin - dt / 0.62);
        if (b.air <= 0) {
          b.squash = clamp(-b.vy * 0.05, 0, 0.3);
          b.air = b.vy = b.spin = 0;
        }
      }
      b.squash *= Math.exp(-7 * dt);
      b.pleased = Math.max(0, b.pleased - dt * 0.4);
      const dance = n.party * thump, breathe = Math.sin(t * 2.1 + i * 1.7) * 0.012;
      b.g.position.set(b.at.x, (b.up ?? 0) + b.air + n.party * Math.abs(Math.sin(beat * Math.PI)) * 0.09, b.at.z);
      b.g.rotation.y = b.yaw + b.spin * b.spin * TAU;
      const sq = b.squash * Math.cos((0.3 - b.squash) * 30) + dance * 0.07;
      b.g.scale.set(SIZE * (1 + sq * 0.5), SIZE * (1 - sq + breathe), SIZE * (1 + sq * 0.5));
      // one wheel, so it leans to go and sways to stay
      b.roll += (b.v * dt) / (0.17 * SIZE);
      b.wheel.mesh.rotation.x = b.roll * Math.sign(Math.sin(b.yaw) || 1);
      b.tilt += (clamp(Math.abs(b.v) * 0.09, 0, 0.2) - b.tilt) * Math.min(1, dt * 5);
      b.lean.rotation.x = b.tilt + Math.sin(t * 1.3 + i) * 0.016;
      b.lean.rotation.z = Math.sin(t * 1.7 + i * 2.4) * 0.026 + n.party * Math.sin(beat * Math.PI) * 0.13;

      // arms: wave, carry, scrub or throw them up
      const wave = b.hold ? 0 : Math.max(ss(0.02, 0.05, ph) * (1 - ss(0.2, 0.25, ph)) * (b.mood > 0.5 ? 1 : 0), b.pleased, b.air > 0 ? 1 : 0);
      const [l, r] = b.arms;
      l.rotation.set(0, 0, -0.16 - 0.05 * Math.sin(t * 2 + i));
      r.rotation.set(0, 0, 0.16 + 0.05 * Math.sin(t * 2 + i));
      if (b.hold === "carton") {
        l.rotation.set(-1.15, 0, 0.12); r.rotation.set(-1.15, 0, -0.12);
      } else if (busy) {
        const sw = Math.sin(t * 4.2);
        l.rotation.set(-1.0, 0.5 + sw * 0.2, 0.2); r.rotation.set(-1.25, -0.2 + sw * 0.2, 0);
        const m = b.parts.find((p) => p.mesh.geometry === this.kit.geo.mop);
        m?.mesh.rotation.set(-0.42 + sw * 0.05, 0, sw * 0.3, "YXZ");
      } else r.rotation.z = 0.16 + wave * (2.45 + Math.sin(t * 11) * 0.32);
      if (!b.hold && n.party > 0.05) {
        l.rotation.z -= n.party * (1.6 + Math.sin(beat * Math.PI) * 0.9); r.rotation.z += n.party * (1.6 - Math.sin(beat * Math.PI) * 0.9) * (1 - wave);
      }

      // eyes follow the pointer; without one they look at you and round the room
      ndc.set(b.at.x, 0.98 + (b.up ?? 0), b.at.z).project(cam);
      const wander = Math.sin(t * 0.37 + i * 2) > 0.72 ? Math.sin(t * 0.9 + i) : 0;
      const gx = clamp((n.ptr.x - ndc.x) * 1.5 + wander * 0.6, -1, 1), gy = clamp((n.ptr.y - ndc.y) * 1.3, -1, 1);
      b.gaze.x += (gx - b.gaze.x) * Math.min(1, dt * 9); b.gaze.y += (gy - b.gaze.y) * Math.min(1, dt * 9);
      const bl = (t * 0.31 + i * 0.37) % 1, blink = bl < 0.045 ? 1 - Math.abs(bl / 0.0225 - 1) : 0;
      const m = clamp(b.mood + news * (b.mood > 0 ? 0.8 : 0.4) + b.pleased * 2 + n.party * 2, -1, 1);
      (b.face.u("uGaze").value as THREE.Vector4).set(b.gaze.x, b.gaze.y, blink, m);
    });

    // the copier's eyes: they look at you, and squeeze shut with pleasure when it copies
    const seen = Math.abs(camX - 62.5) < 19;
    this.eyes.forEach((e, i) => {
      e.part.show(seen);
      if (!seen) return;
      ndc.copy(e.part.mesh.position).project(cam);
      const wide = Math.abs(n.ptr.x) + Math.abs(n.ptr.y) > 0.001;
      const gx = wide ? clamp((n.ptr.x - ndc.x) * 1.6, -1, 1) : clamp((camX - 62.5) * 0.16, -1, 1) + Math.sin(t * 0.5) * 0.2, gy = wide ? clamp((n.ptr.y - ndc.y) * 1.5, -1, 1) : -0.1;
      const quick = Math.min(1, dt * (12 - i * 2));
      e.gaze.x += (gx - e.gaze.x) * quick; e.gaze.y += (gy - e.gaze.y) * quick;
      e.shut = Math.max(0, e.shut - dt * 0.75);
      const bl = (t * 0.23 + i * 0.018) % 1, blink = bl < 0.05 ? 1 - Math.abs(bl / 0.025 - 1) : 0;
      (e.part.u("uGaze").value as THREE.Vector4).set(e.gaze.x, e.gaze.y, Math.max(blink, ss(0, 0.25, e.shut), 0.12), n.party + Math.max(0, news));
    });

    // neon: a slow buzz, and now and then a stutter
    for (const [i, s] of this.signs.entries()) {
      const on = Math.abs(s.x - camX) < 26;
      s.part.show(on);
      if (!on) continue;
      const bad = Math.sin(t * 0.7 + i * 2.1) > 0.93 && Math.sin(t * 57) > 0.1;
      const said = i ? Math.max(0, i === 1 ? -news : news) : 0;
      s.part.u("uGlow").value = (bad && !n.still ? 0.12 : 0.55 + 0.03 * Math.sin(t * 31)) * (0.55 + 0.45 * n.night) + said * 0.5;
    }

    // the ball comes down when the dial goes all the way up
    const drop = ss(0, 0.5, n.party), b = this.ball;
    b.show(n.party > 0.002);
    b.mesh.position.set(79.4, 8.4 - drop * 5.35, 2.1);
    b.mesh.rotation.y = t * 0.22;
    (this.kit.shared.uBall.value as THREE.Vector4).set(79.4, b.mesh.position.y, 2.1, n.party * drop);
  }

  /** The light the signs and the faces give: written into the hall's list of machine lights. */
  lights(point: (i: number, x: number, y: number, z: number, r: number, cr: number, cg: number, cb: number) => void, camX: number) {
    let sign = this.signs[0], bot = this.bots[0];
    for (const s of this.signs) if (Math.abs(s.x - camX - 1) < Math.abs(sign.x - camX - 1)) sign = s;
    for (const b of this.bots) if (Math.abs(b.at.x - camX - 1.5) < Math.abs(bot.at.x - camX - 1.5)) bot = b;
    const g = (sign.part.u("uGlow").value as number) * 15, p = sign.part.mesh.position;
    point(5, p.x, p.y - 0.1, p.z + 0.7, 5.5, sign.rgb[0] * g, sign.rgb[1] * g, sign.rgb[2] * g);
    const c = bot.face.u("uInk").value as THREE.Vector3, s = Math.sin(bot.yaw), k = Math.cos(bot.yaw);
    point(6, bot.at.x + s * 0.75, 0.85 + (bot.up ?? 0) + bot.air, bot.at.z + k * 0.75, 2.2, c.x * 0.8, c.y * 0.8, c.z * 0.8);
  }

  /** Who is under the pointer: a worker's id, or `eye0..2`. */
  pick(ray: THREE.Ray): { who: string; far: number } | null {
    let best: { who: string; far: number } | null = null;
    const c = new THREE.Vector3(), hit = new THREE.Vector3();
    const test = (who: string, r: number) => {
      ray.closestPointToPoint(c, hit);
      const far = hit.distanceTo(ray.origin);
      if (hit.distanceTo(c) < r && (!best || far < best.far)) best = { who, far };
    };
    for (const b of this.bots) if (b.on) test(b.id, (c.set(b.at.x, 0.72 + (b.up ?? 0) + b.air, b.at.z), 0.56));
    this.eyes.forEach((e, i) => e.part.mesh.visible && test(`eye${i}`, (c.copy(e.part.mesh.position), 0.46)));
    return best;
  }
  poke(who: string) {
    const b = this.bots.find((x) => x.id === who);
    if (b) {
      if (b.air > 0) return;
      b.vy = 4.3; b.air = 0.001; b.spin = 1; b.pleased = 1;
      this.throwAt(1, b.at.x, 1.2 + (b.up ?? 0), b.at.z, 0, 3.2, 0);
    } else if (who.startsWith("eye")) this.eyes[+who[3]].shut = 1.3;
  }
  /** Where to hang a speech bubble. */
  top(who: string, out: THREE.Vector3) {
    const b = this.bots.find((x) => x.id === who);
    if (b) return out.set(b.at.x, 1.62 + (b.up ?? 0) + b.air, b.at.z);
    return who.startsWith("eye") ? out.copy(this.eyes[+who[3]].part.mesh.position).add(new THREE.Vector3(0, 0.55, 0)) : null;
  }
}
