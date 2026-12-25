import * as THREE from "three";
import type { Part } from "./crew";

type U = Record<string, { value: unknown }>;
type Kit = {
  scene: THREE.Scene;
  geo: Record<string, THREE.BufferGeometry>;
  part: (geo: THREE.BufferGeometry, parent: THREE.Object3D, shadow?: boolean) => Part;
  screen: (defines: Record<string, number>, uniforms: U, parent: THREE.Object3D) => Part;
  font: string;
};
/** idle: waiting for a number. ring: it is on its way. up: we have it. tap: it needs one more tap, on WhatsApp. */
export type Call = "idle" | "ring" | "up" | "tap";

const KEYS = "123456789+0<";
/** What the letters on a telephone's keys have always been. */
const T9 = "22233344455566677778889999";
const W = 128, H = 24;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The hotline: comes down from the roof at the last stop, shows what you type, rings when you send it. */
export class Phone {
  private readonly g = new THREE.Group();
  private readonly all: Part[] = [];
  private readonly set: Part;
  private readonly bells: Part[] = [];
  private readonly keys: { part: Part; ch: string; y: number; down: number; hover: number }[] = [];
  private readonly face: Part;
  private readonly text: THREE.CanvasTexture;
  private readonly ctx: CanvasRenderingContext2D;
  private shown = "";
  private value = "";
  private call: Call = "idle";
  private since = 0;
  private t = 0;
  private height = 1;
  private vel = 0;
  private swing = 0;
  private swingV = 0;
  private lift = 0;
  private hot = -1;
  private rung = -1;
  /** How bright it is lit, 0..1: the hall puts a lamp on it. */
  glow = 0;
  here = false;

  constructor(private readonly kit: Kit, private readonly tell: (e: "key" | "ring" | "pickup", v: number) => void) {
    const { geo } = kit, g = this.g;
    g.rotation.order = "YXZ";
    kit.scene.add(g);
    const add = (n: string, x = 0, y = 0, z = 0) => {
      const p = kit.part(geo[n], g);
      p.mesh.position.set(x, y, z);
      this.all.push(p);
      return p;
    };
    add("phone");
    this.set = add("phone_set", 0, 1.33, -0.3);
    for (const s of [-1, 1]) this.bells.push(add("phone_bell", s * 0.26, 1.24, -0.32));
    KEYS.split("").forEach((ch, i) => {
      const y = 0.0 - Math.floor(i / 3) * 0.32;
      const part = add(`key_${ch === "+" ? "plus" : ch === "<" ? "back" : ch}`, ((i % 3) - 1) * 0.54, y, 0.02);
      const c = new THREE.Color(ch === "<" ? "#ffb21a" : "#f6efdf");
      (part.u("uPaint").value as THREE.Vector3).set(c.r, c.g, c.b);
      this.keys.push({ part, ch, y, down: 0, hover: 0 });
    });
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    this.ctx = c.getContext("2d", { willReadFrequently: true })!;
    this.text = new THREE.CanvasTexture(c);
    this.text.minFilter = this.text.magFilter = THREE.NearestFilter;
    this.text.generateMipmaps = false;
    this.face = kit.screen({ PHONE: 1 }, { uSize: { value: new THREE.Vector2(1.52, 0.37) }, uCorner: { value: 0.05 }, uPower: { value: 1.7 }, tText: { value: this.text }, uInk: { value: new THREE.Vector3(0.8, 1, 0.03) } }, g);
    this.face.mesh.position.set(0, 0.46, 0.058);
    this.all.push(this.face);
    this.write("CALL ME");
    for (const p of this.all) p.show(false);
  }

  /** Puts words on the little screen, dot by dot. The end of a long one is what you see. */
  private write(s: string) {
    if (s === this.shown) return;
    this.shown = s;
    const x = this.ctx;
    x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff"; x.textBaseline = "middle"; x.textAlign = "center";
    let size = 21;
    for (; size > 13; size--) if (((x.font = `800 ${size}px ${this.kit.font}`), x.measureText(s).width < W - 8)) break;
    const over = x.measureText(s).width - (W - 8);
    x.fillText(s, W / 2 - Math.max(0, over / 2), H / 2 + 1);
    this.text.needsUpdate = true;
    this.face.u("uLit").value = 1;
  }

  /** The words in the box on the page. A new letter presses its key. */
  type(v: string) {
    if (v === this.value) return;
    const more = v.length > this.value.length, ch = more ? v[v.length - 1].toLowerCase() : "<";
    const k = /[a-z]/.test(ch) ? T9[ch.charCodeAt(0) - 97] : ch;
    this.press(k);
    this.value = v;
  }
  private press(ch: string) {
    const i = KEYS.indexOf(ch);
    if (i < 0) return;
    this.keys[i].down = 1;
    this.tell("key", i);
  }
  state(c: Call) {
    if (c === this.call) return;
    this.call = c;
    this.since = this.t;
    this.rung = -1;
    if (c === "up") this.tell("pickup", 1);
  }

  /** Which key is under this ray: the character it types. */
  pick(ray: THREE.Ray): string | null {
    if (!this.here || this.height > 0.2) return null;
    const inv = new THREE.Matrix4().copy(this.g.matrixWorld).invert(), r = ray.clone().applyMatrix4(inv), z = 0.12, k = (z - r.origin.z) / r.direction.z;
    if (k <= 0) return null;
    const x = r.origin.x + r.direction.x * k, y = r.origin.y + r.direction.y * k;
    return this.keys.find((q) => Math.abs(x - q.part.mesh.position.x) < 0.26 && Math.abs(y - q.y) < 0.155)?.ch ?? null;
  }
  hover(ch: string | null) {
    this.hot = ch ? KEYS.indexOf(ch) : -1;
  }

  step(n: { t: number; dt: number; s: number; tall: number; ptr: THREE.Vector2; still: boolean }) {
    const { t, dt, s, still } = n, want = 1 - ss(6.86, 7.02, s), age = t - this.since;
    this.t = t;
    // let down on its two wires: a spring with weight in it
    if (still) {
      this.height = want;
      this.vel = 0;
    } else {
      const h = Math.min(dt, 0.033);
      this.vel += ((want - this.height) * 34 - this.vel * 8.2) * h;
      this.height += this.vel * h;
      this.swingV += (-this.swing * 5.5 - this.swingV * 0.9 + this.vel * 0.35) * h;
      this.swing += this.swingV * h;
    }
    const here = this.height < 0.985;
    if (here !== this.here) {
      this.here = here;
      for (const p of this.all) p.show(here);
    }
    if (!here) return void (this.glow = 0);

    const ringing = this.call === "ring", up = this.call === "up";
    // two rings and a breath, for as long as it takes
    const beat = age % 1.5, trill = ringing && !still && beat < 1.0 && !(beat > 0.42 && beat < 0.56) ? 1 : 0, turn = Math.floor(age / 1.5) * 2 + (beat > 0.5 ? 1 : 0);
    if (trill && turn !== this.rung) {
      this.rung = turn;
      this.tell("ring", 1);
    }
    const buzz = trill * Math.sin(t * 95);
    this.g.position.set(77.0 + n.tall * 0.4, 2.72 + n.tall * 1.55 + this.height * 8, 1.15 - n.tall * 0.75);
    this.g.rotation.set(-0.06 + this.swing * 0.5 + buzz * 0.012, -1.36 + n.ptr.x * 0.07 + n.tall * 0.02, Math.sin(t * 0.8) * 0.012 + this.swing + buzz * 0.02);
    this.g.scale.setScalar(0.98);

    this.lift += ((up ? 1 : 0) - this.lift) * (still ? 1 : 1 - Math.exp(-6 * dt));
    const hop = trill * Math.abs(Math.sin(t * 47)) * 0.1, float = this.lift * (0.5 + Math.sin(t * 2.2) * 0.04);
    this.set.mesh.position.set(this.lift * 0.05, 1.33 + hop + float, -0.3 + this.lift * 0.3);
    this.set.mesh.rotation.set(0, 0, buzz * 0.05 - this.lift * (0.32 + Math.sin(t * 5.5) * 0.05 * Math.exp(-Math.max(0, age - 2) * 0.4)));
    this.bells.forEach((b, i) => (b.mesh.rotation.z = trill * Math.sin(t * 80 + i * 2) * 0.16));

    this.keys.forEach((k, i) => {
      k.down = Math.max(0, k.down - dt * 4.2);
      k.hover += ((this.hot === i ? 1 : 0) - k.hover) * Math.min(1, dt * 14);
      const into = ss(0, 0.6, k.down);
      // while it rings the light runs round the keys; when we have you they all dance
      const wave = ringing ? ss(0.75, 1, Math.cos((i % 3) * 1.1 + Math.floor(i / 3) * 1.4 - t * 9)) : up ? 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7) : 0;
      k.part.mesh.position.z = 0.02 - into * 0.075 + k.hover * 0.02;
      k.part.u("uGlow").value = -0.1 + k.down * 3.2 + k.hover * 0.7 + wave * 1.5;
    });

    this.face.u("uLit").value = 0;
    const blink = Math.floor(t * 2) % 2 ? "_" : " ";
    if (ringing) this.write(["RINGING", "RINGING.", "RINGING..", "RINGING..."][Math.floor(age * 4) % 4]);
    else if (up) this.write(age % 4 < 2 ? "GOT YOU!" : "TALK SOON");
    else if (this.call === "tap") this.write("ONE TAP LEFT");
    else if (this.value) this.write(this.value.toUpperCase() + (still ? "" : blink));
    else this.write(still || t % 5 < 2.5 ? "HELLO!" : "YOUR NUMBER?");
    this.glow = (1 - clamp(this.height)) * (1 + trill * 0.9 + this.lift * 0.4);
  }
  get at() {
    return this.g.position;
  }
  dispose() {
    this.text.dispose();
  }
}
