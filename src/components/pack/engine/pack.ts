import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ARM, CELL, PHONE, armParts, card, cellParts, phoneBody, phoneGlass, simple } from "./parts";
import { INK, LIME, PAPER, type Ring, blockMaterial, boxPrint, callSkin, feedSkin, screenMaterial, studio } from "./skins";

/**
 * One phone, a factory over it, a hundred of both, a box around them all, the box as a brand, and one phone again.
 * The whole story is a function of one number, `s`: 0 at the first stop, 5 at the last, so it plays both ways.
 */
const COLS = 5, ROWS = 5, LEVELS = 4, N = COLS * ROWS * LEVELS;
const BLOCKS = 1200, CYCLE = 5.2;
const BOX = { w: 8.24, h: 6.3, d: 6.76, x: (COLS - 1) * CELL.px * 0.5, z: -(ROWS - 1) * CELL.pz * 0.5 };
const V = BOX.h / 13;
/** The voxel phone, and how much bigger than life it stands at the end. */
const BIG = 6.6, BIG_Y = 3.15;
const NAMES = ["YOUR BRAND", "BLIPO", "ZUBBO", "HUSHEL", "OVVIE"];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (s: number, a: number, b: number) => clamp((s - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const soft = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
/** Falls, lands, settles with one small hop. */
const land = (t: number) => (t < 0.72 ? (t / 0.72) ** 2 : 1 - 0.035 * Math.sin(((t - 0.72) / 0.28) * Math.PI));
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

type View = { s: number; c: T.Vector3; h: T.Vector3; az: number; pol: number };
const view = (s: number, lo: number[], hi: number[], az: number, pol: number): View => ({
  s, az, pol,
  c: new T.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2),
  h: new T.Vector3((hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2),
});
const X1 = (COLS - 1) * CELL.px + 0.8, Z1 = -(ROWS - 1) * CELL.pz - 0.65, Y1 = LEVELS * CELL.py;
const wide = { lo: [BOX.x - BOX.w / 2, 0, BOX.z - BOX.d / 2], hi: [BOX.x + BOX.w / 2, BOX.h, BOX.z + BOX.d / 2] };

export type Options = { canvas: HTMLCanvasElement; base: string; still: boolean; onSlow?: () => void };

export class Pack {
  private r: T.WebGLRenderer;
  private scene = new T.Scene();
  private cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 160);
  private sun = new T.DirectionalLight(0xfff8ee, 2.5);
  private u: Record<string, T.IUniform> = { uPosts: { value: null }, uFeed: { value: null }, uCall: { value: null }, uRing: { value: 0 } };
  private call = callSkin();
  private inst: Record<string, T.InstancedMesh> = {};
  /** [close up, one of a hundred] */
  private forms: Record<string, [T.BufferGeometry, T.BufferGeometry]> = {};
  private scr!: T.InstancedBufferAttribute;
  private cardScr!: T.InstancedBufferAttribute;
  private walls: { wall: T.Group; flap: T.Group; skin: T.Mesh; lid: T.Mesh; at: number }[] = [];
  private carton = new T.Group();
  private tape!: T.Mesh;
  private prints: T.Mesh[] = [];
  private blocks!: T.InstancedMesh;
  private pic!: T.InstancedBufferAttribute;
  private lit!: T.InstancedBufferAttribute;
  private shell = new Float32Array(BLOCKS * 4);
  private pack = new Float32Array(BLOCKS * 4);
  private from = new Float32Array(BLOCKS * 4);
  private goal = new Float32Array(BLOCKS * 4);
  private rnd = new Float32Array(BLOCKS);
  /** Which piece of which post each block carries: post (or -1), left, bottom, size. Before, after, and in the phone. */
  private fromPic = new Float32Array(BLOCKS * 4);
  private goalPic = new Float32Array(BLOCKS * 4);
  private packPic = new Float32Array(BLOCKS * 4);
  private waves: T.Mesh[] = [];
  private shade!: T.Mesh;
  private ground!: T.Mesh;
  private views: View[] = [];
  private word = view(4, [0, 0, 0], [1, 1, 1], -0.3, 74);
  private s = 0;
  private aim = 0;
  private t = 0;
  private last = 0;
  private raf = 0;
  private turn = 0;
  private spin = 0;
  private grabbed = false;
  private morph = 1;
  private name = "";
  private typed = "";
  private turnAt = 0;
  private who = 0;
  private bump = 0;
  private landed = false;
  private mode: Ring = "ringing";
  private slow = 0;
  private frames = 0;
  private ratio = 1;
  private size = { w: 1, h: 1, narrow: false };
  private mouse = new T.Vector2(9, 9);
  private near = new T.Vector3(1e3, 0, 0);
  private dead = false;

  private seat = new T.Matrix4();
  private m = new T.Matrix4();
  private m2 = new T.Matrix4();
  private q = new T.Quaternion();
  private e = new T.Euler();
  private v = Array.from({ length: 14 }, () => new T.Vector3());
  private one = new T.Vector3(1, 1, 1);
  private none = new T.Matrix4().makeScale(0, 0, 0);

  constructor(private o: Options) {
    const r = (this.r = new T.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: "high-performance" }));
    this.ratio = Math.min(devicePixelRatio, 2);
    r.setPixelRatio(this.ratio);
    r.setClearColor(PAPER);
    r.toneMapping = T.NeutralToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
  }

  async load() {
    const tex = await new T.TextureLoader().loadAsync(`${this.o.base}posts.webp`);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    this.u.uPosts.value = tex;
    this.u.uFeed.value = feedSkin();
    this.u.uCall.value = this.call.texture;
    this.scene.environment = studio(this.r);
    this.scene.environmentIntensity = 0.95;
    this.build();
    this.setName("");
    this.resize();
    await this.r.compileAsync(this.scene, this.cam);
    this.frame(performance.now(), true);
  }

  // ---------------------------------------------------------------- building

  private add(key: string, g: T.BufferGeometry, mat: T.Material, n = N, cast = true, receive = true) {
    const mesh = new T.InstancedMesh(g, mat, n);
    mesh.frustumCulled = false;
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.scene.add(mesh);
    return (this.inst[key] = mesh);
  }

  private build() {
    const std = (color: T.ColorRepresentation, metalness: number, roughness: number, more: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...more });
    const ink = std(0x252c32, 0.6, 0.4), arm = std(0x1c2227, 0.45, 0.27), steel = std(0xb9c4cb, 0.85, 0.28), deck = std(0xc6cfd5, 0.1, 0.62);
    const lime = std(0xd6f000, 0, 0.5, { emissive: 0xc8e600, emissiveIntensity: 0.75 }), case_ = std(0x2a3138, 0.85, 0.24);

    const c = cellParts(), a = armParts();
    for (const k of ["ink", "frame"] as const) this.add(k, c[k], ink);
    this.add("deck", c.deck, deck, N, false);
    this.add("steel", c.steel, steel);
    this.add("glow", c.glow, lime, N, false, false);
    this.add("lamps", c.lamps, lime, N, false, false);
    this.add("shoulder", a.shoulder, arm, N * 2);
    this.add("upper", a.upper, arm, N * 2);
    this.add("lower", a.lower, arm, N * 2);
    this.add("rings", a.rings, lime, N * 2, false, false);
    this.add("grip", a.grip, arm);
    this.add("eye", a.eye, arm);
    this.add("lens", a.lens, lime, N, false, false);
    this.add("phone", phoneBody(), case_);
    const far = simple(() => ({ ...cellParts(), ...armParts(), phone: phoneBody() })) as Record<string, T.BufferGeometry>;
    for (const k in far) this.forms[k] = [this.inst[k].geometry, far[k]];
    const glass = phoneGlass();
    this.scr = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage);
    glass.setAttribute("aScr", this.scr);
    this.add("glass", glass, screenMaterial(this.u, true), N, false, false);
    const cards = card();
    this.cardScr = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage);
    cards.setAttribute("aScr", this.cardScr);
    this.add("card", cards, screenMaterial(this.u, false), N, true, false);

    this.seat.compose(new T.Vector3(0, CELL.base + 0.03 + PHONE.h / 2, 0), new T.Quaternion().setFromEuler(new T.Euler(-0.09, 0, 0)), this.one);

    // ---- the ground hides whatever has not risen yet, and only shows shadows
    const ground = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: PAPER, toneMapped: false }));
    ground.position.y = -0.004;
    ground.renderOrder = -1;
    this.ground = ground;
    const catcher = new T.Mesh(ground.geometry, new T.ShadowMaterial({ color: 0x24313b, opacity: 0.2 }));
    catcher.receiveShadow = true;
    catcher.renderOrder = 1;
    this.shade = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { k: { value: 0.3 } },
      vertexShader: "varying vec2 p; void main(){ p = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec2 p; uniform float k; void main(){ vec2 q = max(abs(p) - .5, 0.) * 2.; float d = clamp(1. - length(q), 0., 1.); gl_FragColor = vec4(.11, .15, .19, d * d * k); }",
    }));
    this.shade.position.y = 0.002;
    this.scene.add(ground, catcher, this.shade);

    this.scene.add(new T.HemisphereLight(0xffffff, 0xc9d2d8, 0.4));
    const fill = new T.DirectionalLight(0xdfeaff, 0.7);
    fill.position.set(6, 4, 5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 3;
    this.scene.add(this.sun, this.sun.target, fill);

    this.buildCarton();
    this.buildBlocks();
  }

  private buildCarton() {
    const { w, h, d } = BOX, th = 0.07, mat = new T.MeshPhysicalMaterial({ color: INK, roughness: 0.5, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.35 });
    const side = (width: number, off: number, a: number, at: number, low: number, len: number) => {
      const root = new T.Group(), wall = new T.Group(), flap = new T.Group();
      root.position.set(BOX.x, 0.04, BOX.z);
      root.rotation.y = a;
      wall.position.z = off;
      const skin = new T.Mesh(new RoundedBoxGeometry(width, h - low, th, 2, 0.03).translate(0, (h - low) / 2, 0), mat);
      const lid = new T.Mesh(new RoundedBoxGeometry(width - 0.03, len, th, 2, 0.03).translate(0, len / 2, 0), mat);
      skin.castShadow = skin.receiveShadow = lid.castShadow = lid.receiveShadow = true;
      flap.position.y = h - low;
      flap.add(lid);
      wall.add(skin, flap);
      root.add(wall);
      this.carton.add(root);
      this.walls.push({ wall, flap, skin, lid, at });
      return wall;
    };
    side(w, d / 2, Math.PI, 0, 0, d / 2 - 0.01);
    side(d - 0.06, w / 2, Math.PI / 2, 1, 0.08, d / 2 - 0.2);
    const left = side(d - 0.06, w / 2, -Math.PI / 2, 2, 0.08, d / 2 - 0.2);
    const front = side(w, d / 2, 0, 3, 0, d / 2 - 0.01);

    const print = (tex: T.Texture, pw: number, x: number, y: number, to: T.Group) => {
      const m = new T.Mesh(new T.PlaneGeometry(pw, pw / 2), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.position.set(x, y, th / 2 + 0.004);
      to.add(m);
      this.prints.push(m);
    };
    print(boxPrint("mark"), 6.6, -0.35, 3.3, front);
    print(boxPrint("up"), 3, -1.25, 1.35, left);

    this.tape = new T.Mesh(new T.BoxGeometry(w + 0.1, 0.02, 0.62), new T.MeshStandardMaterial({ color: LIME, roughness: 0.35 }));
    this.tape.position.set(BOX.x, h + 0.04 + th / 2 + 0.012, BOX.z);
    const tail = new T.Mesh(new T.BoxGeometry(0.02, 1.15, 0.62), this.tape.material);
    tail.position.set(-w / 2 - 0.056, -0.57, 0);
    this.tape.add(tail);
    this.carton.add(this.tape);
    this.scene.add(this.carton);
  }

  private buildBlocks() {
    const g = new RoundedBoxGeometry(1, 1, 1, 1, 0.09);
    this.pic = new T.InstancedBufferAttribute(new Float32Array(BLOCKS * 4), 4).setUsage(T.DynamicDrawUsage);
    g.setAttribute("aPic", this.pic);
    this.lit = new T.InstancedBufferAttribute(new Float32Array(BLOCKS), 1).setUsage(T.DynamicDrawUsage);
    g.setAttribute("aLit", this.lit);
    this.blocks = this.add("blocks", g, blockMaterial(this.u), BLOCKS);

    // the skin of the box, in blocks; what is left over waits inside
    const nx = Math.round(BOX.w / V), ny = 13, nz = Math.round(BOX.d / V), at: [number, number, number, number][] = [];
    for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) {
      if (x && y && z && x < nx - 1 && y < ny - 1 && z < nz - 1) continue;
      if (y === 0 && x && z && x < nx - 1 && z < nz - 1) continue; // nobody sees the bottom
      const tape = y === ny - 1 && Math.abs(z - (nz - 1) / 2) < 0.9 ? 1 : 0;
      at.push([BOX.x + (x - (nx - 1) / 2) * V, (y + 0.5) * V, BOX.z + (z - (nz - 1) / 2) * V, tape]);
    }
    const col = new T.Color(), dark = new T.Color(INK), light = new T.Color(LIME), order = at.map((p, i) => [p[0] + (hash(i) - 0.5) * 1.6, i] as const).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < BLOCKS; i++) {
      this.rnd[i] = hash(i + 500);
      const p = i < order.length ? at[order[i][1]] : null;
      this.shell.set(p ? [p[0], p[1], p[2], V] : [BOX.x, BOX.h / 2, BOX.z, 0], i * 4);
      const odd = hash(i + 9000);
      this.blocks.setColorAt(i, p?.[3] || odd > 0.965 ? col.copy(light) : col.copy(dark).multiplyScalar(0.8 + hash(i + 77) * 0.7));
    }
    // a phone made of blocks
    const pw = 12, ph = 25, cell = (PHONE.h * BIG) / ph, to: number[][] = [];
    for (let z = 0; z < 2; z++) for (let x = 0; x < pw; x++) for (let y = 0; y < ph; y++) {
      if ((x === 0 || x === pw - 1) && (y === 0 || y === ph - 1)) continue;
      to.push([BOX.x + (x - (pw - 1) / 2) * cell, BIG_Y + (y - (ph - 1) / 2) * cell, BOX.z + (z - 0.5) * 0.15, cell * 0.97, z ? 2 : -1, x / 14, y / ph, 1 / ph]);
    }
    this.scatter(to, this.pack, this.packPic);
    for (let i = 0; i < 3; i++) {
      const w = new T.Mesh(new T.RingGeometry(0.975, 1, 96), new T.MeshBasicMaterial({ color: 0x12161a, transparent: true, depthWrite: false, toneMapped: false }));
      w.visible = false;
      this.scene.add(w);
      this.waves.push(w);
    }
  }

  /** Hands every block a place in a shape, left to right so neighbours travel together; spare ones shrink away inside. */
  private scatter(to: number[][], into: Float32Array, pics: Float32Array) {
    const list = to.slice(0, BLOCKS);
    while (list.length < BLOCKS) {
      const p = to[Math.floor(hash(list.length * 3.3) * to.length)];
      list.push([p[0], p[1], p[2], 0, -1, 0, 0, 0]);
    }
    list.map((p, i) => [p[0] + (hash(i + 7) - 0.5) * 1.2, p] as const).sort((a, b) => a[0] - b[0]).forEach(([, p], i) => {
      into.set(p.slice(0, 4), i * 4);
      pics.set(p.slice(4), i * 4);
    });
  }

  /** Spells a name in blocks, on one line or two. */
  private spell(text: string) {
    const words = text.trim().toUpperCase().split(/\s+/), one = words.join(" ");
    let lines = [one];
    if (words.length > 1 && one.length > 7) {
      const cut = words.reduce((best, _, i) => (i && Math.abs(words.slice(0, i).join(" ").length - one.length / 2) < Math.abs(words.slice(0, best).join(" ").length - one.length / 2) ? i : best), 1);
      lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
    }
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!, F = 100, font = `900 ${F}px "Arial Black", Arial, Helvetica, sans-serif`;
    g.font = font;
    const W = Math.max(...lines.map((l) => g.measureText(l).width)), top = F * 0.74, gap = F * 0.16, H = lines.length * top + (lines.length - 1) * gap;
    c.width = Math.ceil(W);
    c.height = Math.ceil(H);
    g.font = font;
    lines.forEach((l, i) => g.fillText(l, (c.width - g.measureText(l).width) / 2, (i + 1) * top + i * gap - 1));
    // each letter gets a post of its own, spread over the whole letter
    const boxes = lines.flatMap((l, i) => {
      const x0 = (c.width - g.measureText(l).width) / 2;
      return [...l].map((ch, n) => ({ line: i, x: x0 + g.measureText(l.slice(0, n)).width, w: g.measureText(ch).width }));
    });
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let px = F / 15, hits: [number, number][] = [];
    for (let guard = 0; guard < 12; guard++) {
      hits = [];
      for (let y = px / 2; y < c.height; y += px) for (let x = px / 2; x < c.width; x += px) {
        let on = 0;
        for (const [a, b] of [[0, 0], [-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) on += d[(Math.floor(y + b * px) * c.width + Math.floor(x + a * px)) * 4 + 3] > 110 ? 1 : 0;
        if (on >= 3) hits.push([x, y]);
      }
      if (hits.length * 2 <= BLOCKS) break;
      px *= 1.08;
    }
    const deep = clamp(Math.floor(BLOCKS / Math.max(1, hits.length)), 1, 3), k = Math.min(9 / c.width, 4.6 / c.height), z = px * k, to: number[][] = [];
    for (let l = 0; l < deep; l++) for (const [x, y] of hits) {
      const line = Math.min(lines.length - 1, Math.floor(y / (top + gap / 2))), n = Math.max(0, boxes.findIndex((b) => b.line === line && x >= b.x && x < b.x + b.w)), b = boxes[n], tall = Math.max(top, b.w * 1.05);
      const u = 0.5 + (x - px / 2 - b.x - b.w / 2) / tall, v = 0.5 + ((line * (top + gap) + top / 2) - y - px / 2) / tall;
      to.push([BOX.x + (x - c.width / 2) * k, (c.height - y) * k, BOX.z + ((deep - 1) / 2 - l) * z, z * 0.97, l ? -1 : [2, 5, 4, 7, 0, 3, 6, 1][n % 8], u, v, px / tall]);
    }
    this.scatter(to.length ? to : [[BOX.x, 1, BOX.z, 1, -1, 0, 0, 0]], this.goal, this.goalPic);
    const hw = (c.width * k) / 2, hh = c.height * k;
    this.word = view(4, [BOX.x - Math.max(hw, 2.6), 0, BOX.z - 0.6], [BOX.x + Math.max(hw, 2.6), Math.max(hh, 2), BOX.z + 0.6], -0.34, 73);
  }

  // ---------------------------------------------------------------- what the page may ask

  setProgress(s: number) {
    this.aim = s;
    if (this.o.still) this.s = s;
  }
  jump(s: number) {
    this.aim = this.s = s;
  }
  /** What the visitor typed; empty lets the sample names go round. */
  setName(typed: string) {
    this.typed = typed.trim().slice(0, 18);
    this.call.draw(this.mode, this.typed);
    this.show(this.typed || NAMES[this.who]);
  }
  setMode(mode: Ring) {
    this.mode = mode;
    this.call.draw(mode, this.typed);
  }
  private show(name: string) {
    if (name === this.name) return;
    this.name = name;
    const k = io(this.morph);
    for (let i = 0; i < this.from.length; i++) this.from[i] = mix(this.from[i], this.goal[i], k);
    this.fromPic.set(this.goalPic);
    this.spell(name);
    if (!this.from.some((x) => x)) this.from.set(this.goal);
    this.morph = this.o.still ? 1 : 0;
    this.turnAt = this.t;
  }
  grab(on: boolean) {
    this.grabbed = on;
  }
  drag(dx: number) {
    this.spin = dx * 0.006;
    this.turn += this.spin;
  }
  point(x: number, y: number) {
    this.mouse.set(x, y);
  }
  resize() {
    const c = this.o.canvas, w = c.clientWidth || 1, h = c.clientHeight || 1;
    this.size = { w, h, narrow: w <= 900 && w / h <= 1.2 };
    this.r.setSize(w, h, false);
  }
  start() {
    const go = (now: number) => {
      if (this.dead) return;
      this.raf = requestAnimationFrame(go);
      this.frame(now);
    };
    this.raf = requestAnimationFrame(go);
  }
  /** For stills and tests: the exact picture at a moment. */
  draw(s: number, t: number) {
    this.aim = this.s = s;
    this.t = t;
    this.morph = 1;
    this.pose(0);
    this.r.render(this.scene, this.cam);
  }
  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.scene.traverse((o) => {
      const m = o as T.Mesh;
      m.geometry?.dispose();
      for (const x of [m.material].flat()) x?.dispose();
    });
    for (const k in this.forms) for (const g of this.forms[k]) g.dispose();
    this.scene.environment?.dispose();
    for (const k of ["uPosts", "uFeed", "uCall"]) (this.u[k].value as T.Texture | null)?.dispose();
    this.r.dispose();
  }

  // ---------------------------------------------------------------- every frame

  private frame(now: number, first = false) {
    const raw = (now - this.last) / 1000, dt = Math.min(raw, 0.05);
    this.last = now;
    if (!this.o.still) this.t += dt;
    this.s += (this.aim - this.s) * (1 - Math.exp(-dt * 6.5));
    if (Math.abs(this.aim - this.s) < 0.0004) this.s = this.aim;
    if (!this.typed && !this.o.still && this.s > 3.6 && this.s < 4.35 && this.t - this.turnAt > 3.4) {
      this.who = (this.who + 1) % NAMES.length;
      this.show(NAMES[this.who]);
    }
    this.morph = Math.min(1, this.morph + dt / 1.25);
    if (!this.grabbed) {
      this.spin *= Math.exp(-dt * 4);
      this.turn = (this.turn + this.spin) * Math.exp(-dt * 0.9);
    }
    this.pose(dt);
    this.r.render(this.scene, this.cam);
    // a machine that can't keep up gets fewer pixels, then softer shadows
    if (!first && raw < 0.4) {
      this.slow += raw;
      if (++this.frames === 45) {
        const ms = (this.slow / this.frames) * 1000;
        if (ms > 24 && this.ratio > 0.8) {
          this.ratio = Math.max(0.75, this.ratio * 0.75);
          this.r.setPixelRatio(this.ratio);
          this.resize();
          if (this.ratio < 1.2) {
            this.sun.shadow.mapSize.set(1024, 1024);
            this.sun.shadow.map?.dispose();
            this.sun.shadow.map = null;
          }
        }
        this.slow = this.frames = 0;
      }
    }
  }

  private pose(dt: number) {
    const { s } = this;
    this.look(dt);
    this.poseCells(s);
    this.poseCarton(s);
    this.poseBlocks(s);
    (this.ground.material as T.Material).depthWrite = s < 4.6; // the rings at the end reach below the floor line
    this.u.uRing.value = s > 4.4 ? 1 : 0;
    for (const k in this.inst) this.inst[k].instanceMatrix.needsUpdate = true;
    this.scr.needsUpdate = this.cardScr.needsUpdate = this.pic.needsUpdate = this.lit.needsUpdate = true;
  }

  private look(dt: number) {
    if (!this.views.length) {
      const block = { lo: [-0.8, 0, Z1], hi: [X1, Y1, 0.65] };
      this.views = [
        view(0, [-0.3, 0, -0.2], [0.3, 0.96, 0.2], -0.5, 76), view(0.2, [-0.3, 0, -0.2], [0.3, 0.96, 0.2], -0.52, 75),
        view(0.72, [-0.82, 0, -0.66], [0.82, 1.52, 0.66], -0.58, 66), view(1.04, [-0.82, 0, -0.66], [0.82, 1.52, 0.66], -0.58, 66),
        view(1.42, [-0.9, 0, Z1], [X1, 1.6, 0.7], -0.62, 58), view(1.82, block.lo, block.hi, -0.62, 60), view(2.12, block.lo, block.hi, -0.62, 60),
        view(2.42, [wide.lo[0] - 3.4, 0, wide.lo[2] - 3.4], [wide.hi[0] + 3.4, 5, wide.hi[2] + 3.4], -0.54, 56),
        view(2.9, wide.lo, wide.hi, -0.6, 62), view(3.12, wide.lo, wide.hi, -0.6, 62),
      ];
    }
    const { s } = this, end = [BOX.x - 1.6, 0.2, BOX.z - 0.2], end2 = [BOX.x + 1.6, BIG_Y * 2 - 0.2, BOX.z + 0.2];
    const all = [...this.views, { ...this.word, s: 3.75 }, { ...this.word, s: 4.16 }, view(4.8, end, end2, -0.36, 78), view(5, end, end2, -0.36, 78)];
    let i = 0;
    while (i < all.length - 2 && s > all[i + 1].s) i++;
    const a = all[i], b = all[i + 1], k = soft(seg(s, a.s, b.s)), [c, h, p, dir] = this.v;
    const ra = a.h.length(), rb = b.h.length(), rad = Math.exp(mix(Math.log(ra), Math.log(rb), k)), kc = Math.abs(rb - ra) < 1e-3 ? k : (rad - ra) / (rb - ra);
    c.lerpVectors(a.c, b.c, kc);
    h.lerpVectors(a.h, b.h, kc);
    const az = mix(a.az, b.az, k) + this.turn + (this.o.still ? 0 : Math.sin(this.t * 0.23) * 0.03), pol = T.MathUtils.degToRad(mix(a.pol, b.pol, k));
    dir.set(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az));
    this.bump *= Math.exp(-dt * 9);
    this.cam.position.copy(c).addScaledVector(dir, 60);
    this.cam.up.set(0, 1, 0);
    this.cam.lookAt(c);
    this.cam.updateMatrixWorld();
    let hx = 0, hy = 0;
    for (let n = 0; n < 8; n++) {
      p.set(c.x + (n & 1 ? h.x : -h.x), c.y + (n & 2 ? h.y : -h.y), c.z + (n & 4 ? h.z : -h.z)).applyMatrix4(this.cam.matrixWorldInverse);
      hx = Math.max(hx, Math.abs(p.x));
      hy = Math.max(hy, Math.abs(p.y));
    }
    const { w, h: H, narrow } = this.size, A = w / H, ox = narrow ? 0 : 0.35, form = narrow ? soft(seg(s, 4.3, 4.8)) : 0, low = !narrow && H <= 600, oy = narrow ? mix(0.36, 0.44, form) : low ? -0.04 : 0.09, z = Math.max(hy / (narrow ? mix(0.4, 0.28, form) : 0.74), hx / ((narrow ? 0.9 : 0.545) * A));
    const jolt = this.bump * Math.sin(this.t * 70) * z;
    this.cam.left = -z * A * (1 + ox);
    this.cam.right = z * A * (1 - ox);
    this.cam.top = z * (1 - oy) + jolt;
    this.cam.bottom = -z * (1 + oy) + jolt;
    this.cam.updateProjectionMatrix();

    const R = rad * 1.45 + 0.4, sh = this.sun.shadow.camera;
    this.sun.target.position.copy(c);
    this.sun.target.updateMatrixWorld();
    this.sun.position.set(c.x - 13, c.y + 30, c.z + 15);
    Object.assign(sh, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 80 });
    sh.updateProjectionMatrix();
    this.sun.shadow.normalBias = R * 0.0035;
    this.sun.shadow.bias = -0.0004;

    // where the pointer touches the upright plane the name stands in
    this.near.set(this.mouse.x, this.mouse.y, 0).unproject(this.cam);
    const t = (BOX.z - this.near.z) / -dir.z;
    this.near.addScaledVector(dir, -t);
  }

  private put(key: string, i: number, m: T.Matrix4) {
    this.inst[key].setMatrixAt(i, m);
  }

  private poseCells(s: number) {
    const boxed = s > 2.98, last = s > 4.7, STATIC = ["frame", "lamps"], LOW = ["ink", "deck", "steel", "glow"];
    for (const k in this.inst) if (k !== "blocks") this.inst[k].visible = !boxed || (last && (k === "phone" || k === "glass"));
    const many = s > 1.5 && !last ? 1 : 0, count = last || s <= 1.02 ? 1 : many ? N : COLS * ROWS;
    for (const k in this.forms) this.inst[k].geometry = this.forms[k][many];
    for (const k in this.inst) if (k !== "blocks") this.inst[k].count = ["shoulder", "upper", "lower", "rings"].includes(k) ? count * 2 : count;
    const { m, m2, q, e } = this, [, , , , p, up] = this.v;
    let foot = 0;
    for (let i = 0; i < count; i++) {
      if (boxed && i) break;
      const col = i % COLS, row = Math.floor(i / COLS) % ROWS, lvl = Math.floor(i / (COLS * ROWS)), x = col * CELL.px, y = lvl * CELL.py, z = -row * CELL.pz;
      const far = (col * 0.55 + row * 0.45) / (COLS - 1);
      let rise = 1, drop = 1, whole = 1, work = 1, here = 1;
      if (i === 0) {
        rise = out(seg(s, 0.16, 0.46));
        drop = land(seg(s, 0.34, 0.74));
        work = soft(seg(s, 0.72, 0.95));
        here = seg(s, 0.3, 0.301);
      } else if (!lvl) {
        rise = out(seg(s, 1.28 + far * 0.16, 1.42 + far * 0.16));
        drop = land(seg(s, 1.32 + far * 0.18, 1.52 + far * 0.18));
        work = seg(s, 1.55 + far * 0.2, 1.8 + far * 0.1);
        here = seg(s, 1.32 + far * 0.18, 1.321 + far * 0.18);
      } else {
        const a = 1.46 + lvl * 0.07 + far * 0.12;
        whole = land(seg(s, a, a + 0.17));
        work = seg(s, a + 0.16, a + 0.26);
        here = seg(s, a, a + 0.001);
      }
      if (!lvl) foot = Math.max(foot, rise * (1 + far));
      const base = mix(-CELL.base - 0.12, 0, rise), sky = (i ? 13 : 3.2) * (1 - drop) + 14 * (1 - whole);
      m.makeTranslation(x, y + (lvl ? sky : base), z);
      for (const k of LOW) this.put(k, i, here || (!lvl && rise) ? m : this.none);
      m.makeTranslation(x, y + sky, z);
      for (const k of STATIC) this.put(k, i, here ? m : this.none);

      // ---- the phone
      const clock = this.t / CYCLE + (i ? hash(i) : 0), n = Math.floor(clock), c = clock - n, now = (n + i * 3) % 8, next = (now + 1) % 8, sw = soft(seg(c, 0.5, 0.6));
      if (i === 0 && last) {
        const g = out(seg(s, 4.7, 4.84)), live = s > 4.86 && this.mode !== "sent" && this.t % 2.6 < 1.25 && !this.o.still ? Math.sin(this.t * 46) * 0.016 : 0;
        const sway = soft(seg(s, 4.86, 5)); // square to the blocks until they are gone
        e.set(-0.03 * sway, sway * (0.02 + Math.sin(this.t * 0.7) * 0.07), live);
        m2.compose(p.set(BOX.x, BIG_Y, BOX.z), q.setFromEuler(e), up.setScalar(BIG * mix(0.93, 1, g) * (g > 0 ? 1 : 0)));
      } else if (i === 0) {
        const k = io(seg(s, 0.04, 0.3)), idle = 1 - k;
        e.set(-0.09 * k, idle * (-0.12 + Math.sin(this.t * 0.75) * 0.22), idle * Math.sin(this.t * 0.5) * 0.02);
        p.set(0, Math.max(PHONE.h / 2 + 0.012 + idle * (0.045 + Math.sin(this.t * 1.1) * 0.014), base + CELL.base + 0.03 + PHONE.h / 2), 0);
        m2.compose(p, q.setFromEuler(e), this.one);
      } else if (!lvl) {
        const k = io(seg(s, 1.03 + far * 0.12, 1.2 + far * 0.12)), hop = Math.sin(k * Math.PI) * (0.5 + far * 0.8);
        e.set(-0.09, (1 - k) * -1.6, 0);
        p.set(x * k, Math.max(mix(CELL.base + 0.03, 0.012, k) + PHONE.h / 2 + hop, base + CELL.base + 0.03 + PHONE.h / 2), z * k);
        m2.compose(p, q.setFromEuler(e), up.setScalar(k > 0 ? mix(0.7, 1, k) : 0));
      } else m2.copy(m).multiply(this.seat).multiplyScalar(1);
      if (lvl && !here) m2.copy(this.none);
      this.put("phone", i, m2);
      this.put("glass", i, m2);
      this.scr.setXYZW(i, now, next, sw, 1.02);

      this.arms(i, m, here && !boxed ? work : 0, here > 0, c, next, x, y + (lvl ? sky : base), z);
    }
    if (s > 0.62 && s < 1 && !this.landed) this.bump = 0.016;
    this.landed = s > 0.62;
    // the soft patch everything stands on
    const h = this.v[1], c = this.v[0], one = s < 0.5 ? 1 - seg(s, 0.1, 0.45) : 0, sh = this.shade;
    sh.position.set(c.x, 0.002, c.z);
    if (s < 0.5) sh.position.set(0, 0.002, 0);
    const wide_ = s < 1.05 ? 0.82 : Math.max(h.x * 0.98, 0.82), deep_ = s < 1.05 ? 0.66 : Math.max(h.z * 0.98, 0.5);
    sh.scale.set(one ? mix(wide_ * 2.7, 0.56, one) : wide_ * 2.7, 1, one ? mix(deep_ * 2.7, 0.3, one) : deep_ * 2.7);
    ((sh.material as T.ShaderMaterial).uniforms.k as T.IUniform).value = 0.34 * (s > 2.05 && s < 2.9 ? 0.4 : 1);
  }

  /** Left arm watches the phone, right arm keeps bringing it posts. */
  private arms(i: number, frame: T.Matrix4, work: number, here: boolean, c: number, next: number, x: number, y: number, z: number) {
    if (!here) {
      for (const k of ["shoulder", "upper", "lower", "rings"]) for (const j of [0, 1]) this.put(k, i * 2 + j, this.none);
      for (const k of ["grip", "eye", "lens", "card"]) this.put(k, i, this.none);
      return;
    }
    const [, , , , , , tip, dir, a, b] = this.v, st = CELL.base;
    // [when, x, y, z, how far the hand has turned from "down" to "towards the phone"]
    const K = [[0, 0.44, 0.92, 0.36, 0.2], [0.1, 0.45, st + 0.17, 0.22, 0], [0.16, 0.45, st + 0.17, 0.22, 0], [0.28, 0.42, 0.86, 0.38, 0.35], [0.44, 0.03, 0.76, 0.42, 1], [0.5, 0.0, 0.74, 0.19, 1], [0.58, 0.0, 0.74, 0.19, 1], [0.7, 0.14, 0.82, 0.42, 0.9], [1, 0.44, 0.92, 0.36, 0.2]];
    let j = 0;
    while (j < K.length - 2 && c > K[j + 1][0]) j++;
    const A = K[j], B = K[j + 1], k = soft(seg(c, A[0], B[0])), g = mix(A[4], B[4], k) * (Math.PI / 2);
    tip.set(mix(A[1], B[1], k), mix(A[2], B[2], k), mix(A[3], B[3], k));
    dir.set(0, -Math.cos(g), -Math.sin(g));
    tip.lerp(a.set(0.4, 0.98, 0.16), 1 - work);
    dir.lerp(a.set(0, -1, 0), 1 - work).normalize();
    this.reach(i * 2, frame, a.set(0.45, 1.335, 0), tip, dir, "grip", i, ARM.tool);
    // ---- the post it carries, or the next one waiting on the tray
    const m = this.m2, held = c > 0.13 && c < 0.52;
    if (c >= 0.52 && c < 0.9) this.put("card", i, this.none);
    else if (held && work > 0.98) {
      const kk = seg(c, 0.46, 0.52);
      m.makeRotationX(-Math.PI / 2 + g).setPosition(tip.x + dir.x * 0.006, tip.y + dir.y * 0.006, tip.z + dir.z * 0.006);
      m.scale(b.setScalar(1 + kk * 1.2)).premultiply(frame);
      this.put("card", i, m);
    } else {
      const gk = c < 0.52 ? 1 : out(seg(c, 0.9, 0.99));
      m.makeRotationX(-Math.PI / 2).setPosition(x + 0.45, y + st + 0.028, z + 0.22);
      m.scale(b.setScalar(Math.max(0.001, gk)));
      this.put("card", i, held ? this.none : m);
    }
    this.cardScr.setXYZW(i, c >= 0.9 ? (next + 1) % 8 : next, 0, 0, 1);

    const w = this.t * 0.8 + i * 1.7;
    tip.set(-0.4 + Math.sin(w) * 0.07, 0.93 + Math.sin(w * 0.7) * 0.05, 0.42 + Math.cos(w) * 0.05).lerp(a.set(-0.42, 0.98, 0.1), 1 - work);
    dir.set(0, 0.72, 0).sub(tip).normalize();
    this.reach(i * 2 + 1, frame, a.set(-0.45, 1.335, 0), tip, dir, "eye", i, 0.18);
  }

  /** Two-bone reach: where the elbow goes for a hand at `tip`, pointing along `dir`. */
  private reach(i: number, frame: T.Matrix4, root: T.Vector3, tip: T.Vector3, dir: T.Vector3, tool: "grip" | "eye", ti: number, len: number) {
    const [, , , , , , , , , , wrist, d, elbow, hinge] = this.v, { a: L1, b: L2 } = ARM;
    const rx = root.x, ry = root.y, rz = root.z;
    wrist.copy(tip).addScaledVector(dir, -len);
    d.set(wrist.x - rx, wrist.y - ry, wrist.z - rz);
    const D = clamp(d.length(), 0.12, L1 + L2 - 0.002);
    d.normalize();
    wrist.set(rx, ry, rz).addScaledVector(d, D);
    // bends outwards, away from the phone and a little to the back
    elbow.set(rx > 0 ? 0.55 : -0.55, 0.15, -0.6);
    elbow.addScaledVector(d, -elbow.dot(d)).normalize();
    const along = (L1 * L1 - L2 * L2 + D * D) / (2 * D), bend = Math.sqrt(Math.max(0, L1 * L1 - along * along));
    hinge.crossVectors(d, elbow).normalize();
    elbow.multiplyScalar(bend).addScaledVector(d, along);
    elbow.x += rx;
    elbow.y += ry;
    elbow.z += rz;
    const m = this.m2;
    m.makeTranslation(rx, ry + 0.14, rz).premultiply(frame);
    this.put("shoulder", i, m);
    this.bone(rx, ry, rz, elbow, hinge);
    this.put("upper", i, m.premultiply(frame));
    this.bone(elbow.x, elbow.y, elbow.z, wrist, hinge);
    this.put("lower", i, m.premultiply(frame));
    this.put("rings", i, m);
    d.copy(wrist).add(dir);
    this.bone(wrist.x, wrist.y, wrist.z, d, hinge);
    m.premultiply(frame);
    this.put(tool, ti, m);
    if (tool === "eye") this.put("lens", ti, m);
  }
  private bx = new T.Vector3();
  private by = new T.Vector3();
  private bz = new T.Vector3();
  private bone(x: number, y: number, z: number, to: T.Vector3, hinge: T.Vector3) {
    const { bx, by, bz } = this;
    by.set(to.x - x, to.y - y, to.z - z).normalize();
    bz.crossVectors(hinge, by);
    if (bz.lengthSq() < 1e-6) bz.set(0, 0, 1);
    bz.normalize();
    bx.crossVectors(by, bz);
    this.m2.makeBasis(bx, by, bz).setPosition(x, y, z);
  }

  private poseCarton(s: number) {
    const on = s > 2.06 && s < 3.2;
    this.carton.visible = on;
    if (!on) return;
    for (const { wall, flap, skin, lid, at } of this.walls) {
      const grow = out(seg(s, 2.08 + at * 0.02, 2.32 + at * 0.02)), up = io(seg(s, 2.36 + at * 0.055, 2.56 + at * 0.055)), side = at === 1 || at === 2, shut = io(seg(s, side ? 2.7 : at ? 2.8 : 2.78, side ? 2.8 : at ? 2.9 : 2.88));
      wall.visible = grow > 0;
      wall.rotation.x = (Math.PI / 2) * (1 - up);
      skin.scale.y = Math.max(0.001, Math.min(1, grow * 1.5));
      flap.position.y = (BOX.h - (side ? 0.08 : 0)) * skin.scale.y;
      lid.scale.y = Math.max(0.001, clamp(grow * 3 - 2));
      flap.rotation.x = -(Math.PI / 2) * shut;
    }
    const roll = out(seg(s, 2.88, 2.98));
    this.tape.visible = roll > 0;
    this.tape.scale.x = Math.max(0.001, roll);
    this.tape.position.x = BOX.x + (1 - roll) * (BOX.w / 2);
    this.tape.children[0].visible = roll > 0.98;
    for (const p of this.prints) (p.material as T.MeshStandardMaterial).opacity = s > 2.36 ? 1 : 0;
    // it takes a breath before it comes apart
    const b = Math.sin(seg(s, 3.1, 3.2) * Math.PI) * 0.05;
    this.carton.scale.set(1 + b * 0.4, 1 - b, 1 + b * 0.4);
    this.carton.position.set(-BOX.x * b * 0.4, 0, -BOX.z * b * 0.4);
  }

  private poseBlocks(s: number) {
    const on = s >= 3.2 && s < 4.9;
    this.blocks.visible = on;
    for (let i = 0; i < 3; i++) {
      const w = this.waves[i], c = (this.t / 2.6 + i / 3) % 1;
      w.visible = s > 4.8 && this.mode !== "sent" && !this.o.still;
      w.position.set(BOX.x, BIG_Y, BOX.z - 0.3);
      w.quaternion.copy(this.cam.quaternion);
      w.scale.setScalar(2.3 + c * 3.2);
      (w.material as T.MeshBasicMaterial).opacity = (1 - c) ** 2 * 0.3 * seg(s, 4.8, 4.95);
    }
    if (!on) return;
    const { m, q, e, shell, pack, from, goal, rnd } = this, [p, up] = [this.v[4], this.v[5]], mk = this.morph, nx = this.near.x, ny = this.near.y;
    for (let i = 0; i < BLOCKS; i++) {
      const j = i * 4, r = rnd[i];
      // place in the name (itself on the way from the last name to this one)
      const k = io(clamp(mk * 1.5 - r * 0.5)), hump = Math.sin(k * Math.PI);
      let x = mix(from[j], goal[j], k), y = mix(from[j + 1], goal[j + 1], k) + hump * (0.5 + r * 1.4), z = mix(from[j + 2], goal[j + 2], k) + hump * (r - 0.3) * 3, sz = mix(from[j + 3], goal[j + 3], k);
      const size = sz;
      // out of the box
      const high = 1 - shell[j + 1] / BOX.h, a = io(seg(s, 3.21 + high * 0.14 + r * 0.1, 3.5 + high * 0.14 + r * 0.16)), fly = Math.sin(a * Math.PI);
      const ang = fly * (0.9 + r * 0.8), ca = Math.cos(ang), sa = Math.sin(ang);
      x = mix(shell[j], x, a);
      z = mix(shell[j + 2], z, a);
      const dx = x - BOX.x, dz = z - BOX.z, wide_ = 1 + fly * 0.35;
      x = BOX.x + (dx * ca - dz * sa) * wide_;
      z = BOX.z + (dx * sa + dz * ca) * wide_;
      y = mix(shell[j + 1], y, a) + fly * (0.6 + r * 1.8);
      sz = mix(shell[j + 3], sz, a);
      // the name breathes, and lifts under the pointer
      if (a === 1 && k === 1 && s < 4.2) {
        const w = Math.hypot(x - nx, y - ny);
        z += Math.exp(-w * w * 1.6) * 0.8 + Math.sin(this.t * 1.6 - x * 0.9) * 0.02;
      }
      // into the phone, and gone once the real one stands there
      const b = io(seg(s, 4.2 + r * 0.16, 4.5 + r * 0.16)), fly2 = Math.sin(b * Math.PI);
      if (b > 0) {
        const an = -fly2 * (1 + r), cb = Math.cos(an), sb = Math.sin(an);
        x = mix(x, pack[j], b);
        z = mix(z, pack[j + 2], b);
        const ex = x - BOX.x, ez = z - BOX.z;
        x = BOX.x + ex * cb - ez * sb;
        z = BOX.z + ex * sb + ez * cb;
        y = mix(y, pack[j + 1], b) + fly2 * r * 1.2;
        sz = mix(sz, pack[j + 3], b) * (1 - io(seg(s, 4.71 + r * 0.08, 4.77 + r * 0.08)));
      }
      const tumble = (fly * 2.4 + hump * 1.5 + fly2 * 2) * (r - 0.5) * 2;
      e.set(tumble, tumble * 1.3, tumble * 0.6);
      m.compose(p.set(x, Math.max(y, sz * 0.5), z), q.setFromEuler(e), up.setScalar(size > 0 || sz > 0 ? Math.max(sz, 0) : 0));
      this.blocks.setMatrixAt(i, m);
      const from_ = b > 0.5 ? this.packPic : k > 0.5 ? this.goalPic : this.fromPic, fade = b > 0 ? Math.abs(b * 2 - 1) : k < 1 ? Math.abs(k * 2 - 1) : 1;
      this.pic.setXYZW(i, from_[j], from_[j + 1], from_[j + 2], from_[j + 3]);
      this.lit.setX(i, seg(a, 0.6, 1) * fade);
    }
  }
}
