import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Film, disc, r2 } from "./film";
import { CELL, DOLL, KNIT, LIE, SHED, card, chimneyParts, cotton, dollParts, phoneBody, phoneGlass, posts, shedParts, simple } from "./parts";
import { type Ring, blockMaterial, boxPrint, callSkin, feedSkin, screenMaterial, studio } from "./skins";
import { fuzz, marks, stuff, wallMaterial } from "./stuff";

/**
 * A phone lies on a workbench. A small factory lands on it and a knitted worker moves in; then a hundred of both,
 * a box around them all, the box as a brand, and one phone again.
 * The whole story is a function of one number, `s`: 0 at the first stop, 5 at the last, so it plays both ways.
 */
const COLS = 5, ROWS = 4, LEVELS = 5, N = COLS * ROWS * LEVELS;
const BLOCKS = 1200, CYCLE = 8;
const BOX = { w: 5.9, h: 5.7, d: 9, x: (COLS - 1) * CELL.px * 0.5, z: -(ROWS - 1) * CELL.pz * 0.5 };
const V = BOX.h / 13, LIME = "#e4ff00";
/** How much bigger than life the last phone is, and the height of its middle. */
const BIG = 3, BIG_Y = (CELL.floor * BIG) / 2 + 0.01;
const NAMES = ["YOUR BRAND", "BLIPO", "ZUBBO", "HUSHEL", "OVVIE"];
/** What the workers wear: wool, stripe. */
const WOOL = [["#1d7a70", "#efe6d2"], ["#c8482f", "#efe6d2"], ["#d79a2b", "#3b2a22"], ["#5a4a8c", "#e8c9c0"], ["#d8cdb8", "#1d7a70"]] as const;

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
const X1 = (COLS - 1) * CELL.px + 0.5, Z1 = -(ROWS - 1) * CELL.pz - 1, Y1 = LEVELS * CELL.py - 0.1;
const wide = { lo: [BOX.x - BOX.w / 2, 0, BOX.z - BOX.d / 2], hi: [BOX.x + BOX.w / 2, BOX.h, BOX.z + BOX.d / 2] };

const DOLLS = ["body", "head", "lipLow", "lipUp", "gum", "vault", "tongue", "eyeWhite", "lids", "pupil", "hat", "arm", "mitt"];
const BIGGEST = ["wall", "roof", "phone", "posts", "body", "head", "hat"];
/** Where the worker stands on its phone. */
const DOLL_AT = { x: -0.24, z: 0.08 };

export type Options = { canvas: HTMLCanvasElement; base: string; still: boolean; /** Even the smallest picture is too much for this machine. */ onSlow?: () => void };
/** Where the lights stand. The key is a big cool softbox, high and to the left; the rim comes from behind. */
const KEY = new T.Vector3(-0.86, 0.95, 0.3).normalize(), RIM = new T.Vector3(0.62, 0.5, -0.86).normalize();
/** What the room sends from each side: cool in front, warm wall behind, brown bench below. */
const room = (d: T.Vector3, c: T.Color) => {
  const up = Math.max(0, d.y), back = Math.max(0, -d.z) ** 1.6, down = Math.max(0, -d.y), front = Math.max(0, d.z);
  return c.setRGB(0.026 + up * 0.055 + front * 0.036 + back * 0.42 * (1 - down) + down * 0.06, 0.033 + up * 0.07 + front * 0.047 + back * 0.165 * (1 - down) + down * 0.035, 0.045 + up * 0.1 + front * 0.066 + back * 0.06 + down * 0.02);
};

export class Pack {
  private r: T.WebGLRenderer;
  private film!: Film;
  private scene = new T.Scene();
  private cam = new T.PerspectiveCamera(27, 1, 0.1, 400);
  private key = new T.DirectionalLight(0xffffff, 1);
  private sky = new T.DirectionalLight(0xffffff, 1);
  private u: Record<string, T.IUniform> = {
    uPosts: { value: null }, uFeed: { value: null }, uCall: { value: null }, uRing: { value: 0 }, uMarks: { value: null }, uWall: { value: null }, uGlow: { value: new T.Color(0.3, 0.22, 0.16) },
    uSoft: { value: 0 }, uFocus: { value: 5 }, uSeed: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uHang: { value: new T.Vector4(0, 0, 1, 1) }, uAt: { value: new T.Vector3() }, uAway: { value: new T.Vector2() },
  };
  private call = callSkin();
  private inst: Record<string, T.InstancedMesh> = {};
  /** [close up, one of a hundred] */
  private forms: Record<string, [T.BufferGeometry, T.BufferGeometry]> = {};
  private scr!: T.InstancedBufferAttribute;
  private cardScr!: T.InstancedBufferAttribute;
  private wool: { mesh: T.Mesh<T.InstancedBufferGeometry>; on: string; at: number; all: number }[] = [];
  private props = new T.Group();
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
  private views: View[] = [];
  private word = view(4, [0, 0, 0], [1, 1, 1], -0.3, 78);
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
  private mode: Ring = "ringing";
  private slow = 0;
  private frames = 0;
  private ratio = 1;
  /** Pictures per frame while something moves. */
  private takes = 6;
  private tick = 0;
  private dirty = true;
  private size = { w: 1, h: 1, narrow: false };
  private mouse = new T.Vector2(9, 9);
  private near = new T.Vector3(1e3, 0, 0);
  private dead = false;
  private focus = 5;
  private eye = new T.Vector3();
  private lens = new T.Vector2();

  /** What the workbench panel turns. */
  look = { samples: 256, aperture: 1, light: 1, fuzz: 1, exposure: 1, play: true, free: false, az: -0.5, pol: 66, near: 1, up: 0 };

  private m = new T.Matrix4();
  private m2 = new T.Matrix4();
  private q = new T.Quaternion();
  private e = new T.Euler();
  private v = Array.from({ length: 14 }, () => new T.Vector3());
  private one = new T.Vector3(1, 1, 1);
  private none = new T.Matrix4().makeScale(0, 0, 0);
  /** Lays the drawn phone on its back, its own floor at y = 0. */
  private lie = new T.Matrix4().makeRotationX(-Math.PI / 2).scale(new T.Vector3(LIE, LIE, LIE)).premultiply(new T.Matrix4().makeTranslation(0, (CELL.floor - 0.002) / 2, 0));

  constructor(private o: Options) {
    const r = (this.r = new T.WebGLRenderer({ canvas: o.canvas, antialias: false, powerPreference: "high-performance" }));
    const small = matchMedia("(pointer: coarse)").matches;
    this.ratio = Math.min(devicePixelRatio, 1.5);
    this.takes = small ? 3 : 6;
    r.toneMapping = T.NoToneMapping;
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    for (const l of [this.key, this.sky]) {
      l.castShadow = true;
      l.shadow.mapSize.setScalar(small ? 1024 : 2048);
      this.scene.add(l, l.target);
    }
    if (small) this.look.fuzz = 0.45;
    o.canvas.addEventListener("webglcontextrestored", this.back);
  }
  /** The graphics card dropped us and came back. */
  private back = () => {
    this.scene.environment = studio(this.r);
    this.mirror();
    this.resize();
  };
  private mirror() {
    this.scene.traverse((o) => {
      for (const x of [(o as T.Mesh).material].flat()) if (x instanceof T.MeshStandardMaterial) x.envMap = this.scene.environment;
    });
  }

  async load() {
    const get = (f: string) => new T.TextureLoader().loadAsync(`${this.o.base}${f}`), [tex, wall] = await Promise.all([get("posts.webp"), get("wall.webp").catch(() => new T.Texture())]);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    wall.colorSpace = T.NoColorSpace;
    this.film = new Film(this.r);
    this.u.uPosts.value = tex;
    this.u.uWall.value = wall;
    this.u.uMarks.value = marks();
    this.u.uFeed.value = feedSkin();
    this.u.uCall.value = this.call.texture;
    this.scene.environment = studio(this.r);
    this.build();
    // a material only obeys its own share of the reflections when it holds the room itself
    this.mirror();
    this.setName("");
    this.resize();
    await this.r.compileAsync(this.scene, this.cam);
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
    const { u } = this, dim = new T.MeshStandardMaterial({ color: 0x060504, roughness: 1, envMapIntensity: 0 }), warm = new T.MeshBasicMaterial({ color: new T.Color(1.9, 0.86, 0.26) });
    // a bulb behind frosted glass: bright in the middle, brown in the corners
    warm.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vG;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvG = uv;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vG;").replace("#include <color_fragment>", "vec2 b = (vG - vec2(.5, .62)) * vec2(1.5, 1.7); float g = exp(-dot(b, b) * 2.2); diffuseColor.rgb *= vec3(.28 + g * 1.25, .2 + g * 1.3, .12 + g * 1.5);");
    };
    const make = () => {
      const { wall, roof, dark, wood, rub, metal, glow } = shedParts(), { stack, collar } = chimneyParts(), d = dollParts();
      return { wall, roof, dark, wood, rub, metal, glow, stack, collar, posts: posts(), puff: cotton(), phone: phoneBody(), card: card(), ...d } as Record<string, T.BufferGeometry>;
    };
    const g = make(), felt = (c: string, more = {}) => stuff(u, "felt", c, { sheen: 0.8, sheenRoughness: 0.5, sheenColor: new T.Color(c).lerp(new T.Color("#fff"), 0.4), scale: 2, ...more });
    const wool = (k: [number, number], band: number) => stuff(u, "knit", 0xffffff, { knit: k, band, stripe: WOOL[0][1], sheen: 0.7, sheenRoughness: 0.55, sheenColor: new T.Color(0.5, 0.5, 0.5) });
    const mats: Record<string, T.Material> = {
      phone: stuff(u, "plastic", 0x4a4b4e, { metalness: 0.6, lit: 0, scale: 0.7, envMapIntensity: 0.9 }),
      wall: stuff(u, "paint", 0xcfc4a8, { plank: 13.5, scale: 1.6 }), roof: stuff(u, "metal", 0x8f9190, { metalness: 0.7, scale: 1.4, side: T.DoubleSide, envMapIntensity: 0.6 }), dark: dim,
      wood: stuff(u, "wood", 0x7a4a26, { scale: 1.5, grain: [3, 3, 3] }), rub: stuff(u, "rubber", 0x1d1c1b, { scale: 1.5 }), metal: stuff(u, "metal", 0xb08a4a, { metalness: 0.9, scale: 2, envMapIntensity: 1 }), glow: warm,
      stack: stuff(u, "brick", 0x9a4a30, { knit: [14, 26] }), collar: stuff(u, "paint", LIME, { scale: 2 }), posts: stuff(u, "wood", 0xb5834e, { grain: [5, 0.6, 5] }), puff: felt("#e9e6df", { lit: 0 }),
      body: wool(KNIT.body, 1), head: wool(KNIT.head, 0), arm: wool(KNIT.arm, 1), lipLow: felt("#d9a13a"), lipUp: felt("#d9a13a"), gum: felt("#8a231d", { side: T.DoubleSide }), vault: felt("#8a231d", { side: T.DoubleSide }), tongue: felt("#d9707a"),
      eyeWhite: stuff(u, "plastic", 0xece6da, { clearcoat: 1, clearcoatRoughness: 0.18, roughness: 0.6, envMapIntensity: 0.9 }), lids: felt("#1a665e"), pupil: new T.MeshPhysicalMaterial({ color: 0x040404, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.2, envMapIntensity: 2.4 }),
      hat: stuff(u, "plastic", 0xc9dc12, { clearcoat: 0.25, clearcoatRoughness: 0.35, scale: 1.5, envMapIntensity: 0.7 }), mitt: felt("#d9a13a"),
    };
    const twice = ["arm", "mitt", "pupil"], unlit = ["glow", "dark"];
    for (const k in mats) this.add(k, g[k], mats[k], twice.includes(k) ? N * 2 : N, !unlit.includes(k), !unlit.includes(k));
    const cards = g.card, far = simple(make);
    for (const k in mats) this.forms[k] = [g[k], far[k]];
    this.cardScr = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage);
    cards.setAttribute("aScr", this.cardScr);
    this.add("card", cards, screenMaterial(u, false));
    const glass = phoneGlass();
    this.scr = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage);
    glass.setAttribute("aScr", this.scr);
    this.add("glass", glass, screenMaterial(u, true), N, false);
    const c = new T.Color();
    for (let i = 0; i < N; i++) {
      const [a] = WOOL[i ? Math.floor(hash(i + 31) * WOOL.length) : 0];
      for (const k of ["body", "head"]) this.inst[k].setColorAt(i, c.set(a));
      for (const j of [0, 1]) this.inst.arm.setColorAt(i * 2 + j, c.set(a));
    }

    // ---- loose fibres, on the first worker and its smoke only: the rest are too small to need them
    const wool0 = new T.Color(WOOL[0][0]), band = new T.Color(WOOL[0][1]), tone = new T.Color();
    const yarn = (rows: number, striped: boolean) => (_: number, v: number, r: number) => tone.copy(striped && ((v * rows) % 12) < 3.5 ? band : wool0).multiplyScalar(0.75 + r * 0.75).lerp(band, 0.06 + r * 0.08);
    const plainTone = (c0: string) => (_: number, _v: number, r: number) => tone.set(c0).multiplyScalar(0.75 + r * 0.6);
    const hairs: [string, number, number, number, (a: number, b: number, r: number) => T.Color][] = [
      ["body", 0, 44000, 0.0125, yarn(KNIT.body[1], true)], ["head", 0, 28000, 0.0125, yarn(KNIT.head[1], false)], ["arm", 0, 9000, 0.011, yarn(KNIT.arm[1], true)], ["arm", 1, 9000, 0.011, yarn(KNIT.arm[1], true)],
      ["lipLow", 0, 9000, 0.0062, plainTone("#e2ad4b")], ["lipUp", 0, 7000, 0.0062, plainTone("#e2ad4b")], ["mitt", 0, 4000, 0.0062, plainTone("#e2ad4b")], ["mitt", 1, 4000, 0.0062, plainTone("#e2ad4b")], ["lids", 0, 3000, 0.0045, plainTone("#2a8378")],
      ["puff", 0, 20000, 0.06, plainTone("#f0eee8")],
    ];
    for (const [on, at, all, len, color] of hairs) {
      const mesh = fuzz(u, g[on], all, { len, wide: on === "puff" ? 0.0009 : 0.00046, color, droop: on === "puff" ? 0.05 : 0.22 }) as T.Mesh<T.InstancedBufferGeometry>;
      this.scene.add(mesh);
      this.wool.push({ mesh, on, at, all });
    }

    const bench = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stuff(u, "bench", 0x80573c, { envMapIntensity: 0.3, specularIntensity: 0.5 }));
    bench.receiveShadow = true;
    const wall = new T.Mesh(new T.PlaneGeometry(2, 2), wallMaterial(u));
    wall.frustumCulled = false;
    wall.renderOrder = -9;
    this.scene.add(wall, bench);
    this.buildProps();
    this.buildCarton();
    this.buildBlocks();
  }

  /** What lies about on the bench before the crowd arrives. */
  private buildProps() {
    const { u } = this, put = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, ry = 0, rz = 0, rx = 0) => {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, rz);
      o.castShadow = o.receiveShadow = true;
      this.props.add(o);
      return o;
    };
    const lathe = (p: [number, number][]) => new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), 48), wood = stuff(u, "wood", 0xc08d55, { lit: 0, grain: [5, 0.7, 5] }), steel = stuff(u, "metal", 0xa9a9a6, { metalness: 0.9, lit: 0, scale: 2, envMapIntensity: 1 });
    // a spool of yarn, and the end that got away
    const yarn = stuff(u, "knit", 0xd2e600, { knit: [30, 19], lit: 0, sheen: 0.6, sheenColor: new T.Color(0.5, 0.5, 0.3) });
    put(lathe([[0.001, 0], [0.19, 0], [0.2, 0.015], [0.19, 0.04], [0.09, 0.05], [0.09, 0.42], [0.19, 0.43], [0.2, 0.455], [0.19, 0.47], [0.001, 0.47]]), wood, 0.98, 0, -0.62, 0.4);
    put(lathe([[0.09, 0.05], [0.165, 0.055], [0.178, 0.1], [0.18, 0.24], [0.176, 0.38], [0.165, 0.42], [0.09, 0.425]]), yarn, 0.98, 0, -0.62);
    const tail = new T.CatmullRomCurve3([[1.12, 0.1, -0.52], [1.2, 0.02, -0.3], [1.05, 0.013, 0.05], [0.72, 0.013, 0.3], [0.82, 0.013, 0.72], [1.15, 0.013, 0.75], [1.3, 0.013, 0.5]].map(([x, y, z]) => new T.Vector3(x, y, z)));
    put(new T.TubeGeometry(tail, 160, 0.012, 8), stuff(u, "felt", 0xd2e600, { lit: 0, scale: 5 }), 0, 0, 0);
    // a stub of pencil, sharpened with a knife
    const pencil = put(new T.CylinderGeometry(0.036, 0.036, 0.78, 6), stuff(u, "paint", 0xc33a22, { lit: 0, scale: 4.5 }), -0.98, 0.034, 0.36, 0, Math.PI / 2, 0.6);
    pencil.rotation.set(Math.PI / 2, 0, -0.62);
    const tip = new T.Mesh(new T.ConeGeometry(0.036, 0.13, 18), wood), lead = new T.Mesh(new T.ConeGeometry(0.0115, 0.042, 10), new T.MeshStandardMaterial({ color: 0x15130f, roughness: 0.5, envMapIntensity: 0.4 }));
    tip.position.y = 0.455;
    lead.position.y = 0.5;
    tip.castShadow = tip.receiveShadow = true;
    pencil.add(tip, lead);
    // two screws and a nut
    for (const [x, z, a] of [[-0.78, 0.86, 0.5], [-0.93, 0.98, 2.1]]) {
      const k = put(new T.CylinderGeometry(0.017, 0.012, 0.17, 14), steel, x, 0.03, z, a, Math.PI / 2 - 0.1);
      const head = new T.Mesh(lathe([[0.001, 0.022], [0.026, 0.017], [0.037, 0], [0.018, -0.008], [0.001, -0.008]]), steel);
      head.position.y = 0.086;
      head.castShadow = true;
      k.add(head);
    }
    put(new T.TorusGeometry(0.04, 0.018, 4, 6).rotateX(Math.PI / 2), steel, 0.72, 0.014, 0.98, 0.3);
    // a card that missed
    this.scene.add(this.props);
  }

  private buildCarton() {
    const { w, h, d } = BOX, th = 0.09, mat = stuff(this.u, "board", 0xa97c4c, { lit: 0, scale: 0.7 });
    const side = (width: number, off: number, a: number, at: number, low: number, len: number) => {
      const root = new T.Group(), wall = new T.Group(), flap = new T.Group();
      root.position.set(BOX.x, 0.04, BOX.z);
      root.rotation.y = a;
      wall.position.z = off;
      const skin = new T.Mesh(new RoundedBoxGeometry(width, h - low, th, 2, 0.02).translate(0, (h - low) / 2, 0), mat);
      const lid = new T.Mesh(new RoundedBoxGeometry(width - 0.03, len, th, 2, 0.02).translate(0, len / 2, 0), mat);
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
      const m = new T.Mesh(new T.PlaneGeometry(pw, pw / 2), new T.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.75, envMapIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.receiveShadow = true;
      m.position.set(x, y, th / 2 + 0.004);
      to.add(m);
      this.prints.push(m);
    };
    print(boxPrint("mark"), 5, -0.55, 3.5, front);
    print(boxPrint("mark"), 7.6, -0.55, 3.4, left);
    print(boxPrint("up"), 2.4, 1.7, 1.1, front);

    this.tape = new T.Mesh(new T.BoxGeometry(w + 0.1, 0.02, 0.7), stuff(this.u, "plastic", LIME, { lit: 0, roughness: 0.8 }));
    this.tape.position.set(BOX.x, h + 0.04 + th / 2 + 0.012, BOX.z);
    const tail = new T.Mesh(new T.BoxGeometry(0.02, 1.25, 0.7), this.tape.material);
    tail.position.set(-w / 2 - 0.056, -0.57, 0);
    this.tape.castShadow = tail.castShadow = this.tape.receiveShadow = tail.receiveShadow = true;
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
    const col = new T.Color(), raw = new T.Color(0xb98a55), dark = new T.Color(0x2b2724), light = new T.Color(LIME), order = at.map((p, i) => [p[0] + (hash(i) - 0.5) * 1.6, i] as const).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < BLOCKS; i++) {
      this.rnd[i] = hash(i + 500);
      const p = i < order.length ? at[order[i][1]] : null;
      this.shell.set(p ? [p[0], p[1], p[2], V] : [BOX.x, BOX.h / 2, BOX.z, 0], i * 4);
      const odd = hash(i + 9000);
      this.blocks.setColorAt(i, p?.[3] || odd > 0.95 ? col.copy(light) : col.copy(odd < 0.12 ? dark : raw).multiplyScalar(0.8 + hash(i + 77) * 0.4));
    }
    // a phone made of blocks, lying down
    const pw = 12, ph = 25, cell = (CELL.d * BIG) / ph, to: number[][] = [];
    for (let l = 0; l < 2; l++) for (let x = 0; x < pw; x++) for (let z = 0; z < ph; z++) {
      if ((x === 0 || x === pw - 1) && (z === 0 || z === ph - 1)) continue;
      to.push([BOX.x + (x - (pw - 1) / 2) * cell, BIG_Y + (l - 0.5) * 0.17, BOX.z + (z - (ph - 1) / 2) * cell, cell * 0.97, -1, 0, 0, 0]);
    }
    this.scatter(to, this.pack, this.packPic);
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
  /** Draws the wall behind, once, for public/pack/wall.webp. */
  async bake() {
    const { drawWall } = await import("./wall");
    await drawWall(this.r, this.film, this.u);
  }
  jump(s: number) {
    this.aim = this.s = s;
    this.dirty = true;
  }
  /** What the visitor typed; empty lets the sample names go round. */
  setName(typed: string) {
    this.typed = typed.trim().slice(0, 18);
    this.call.draw(this.mode, this.typed);
    this.show(this.typed || NAMES[this.who]);
    this.dirty = true;
  }
  setMode(mode: Ring) {
    this.mode = mode;
    this.call.draw(mode, this.typed);
    this.dirty = true;
  }
  /** Something on the panel moved. */
  touch() {
    this.dirty = true;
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
  drag(dx: number, dy = 0) {
    this.spin = dx * 0.006;
    if (this.look.free) {
      this.look.az -= dx * 0.006;
      this.look.pol = clamp(this.look.pol - dy * 0.25, 12, 86);
    } else this.turn -= this.spin;
    this.dirty = true;
  }
  zoom(d: number) {
    this.look.near = clamp(this.look.near * Math.exp(d * 0.0012), 0.12, 2.5);
    this.dirty = true;
  }
  point(x: number, y: number) {
    this.mouse.set(x, y);
    if (this.s > 3.55 && this.s < 4.2) this.dirty = true;
  }
  resize() {
    const c = this.o.canvas, w = c.clientWidth || 1, h = c.clientHeight || 1;
    this.size = { w, h, narrow: w <= 900 && w / h <= 1.2 };
    this.r.setPixelRatio(this.ratio);
    this.r.setSize(w, h, false);
    this.film?.resize(c.width, c.height);
    this.u.uRes.value.set(c.width, c.height);
    this.dirty = true;
  }
  start() {
    this.last = performance.now();
    const go = (now: number) => {
      if (this.dead) return;
      this.raf = requestAnimationFrame(go);
      this.frame(now);
    };
    this.raf = requestAnimationFrame(go);
  }
  /** For stills and tests: the exact picture at a moment, from as many takes as asked. */
  async draw(s: number, t: number, takes = 64) {
    this.aim = this.s = s;
    this.t = t;
    this.morph = 1;
    this.pose();
    this.film.count = 0;
    for (let i = 0; i < takes; i++) {
      this.shoot(i);
      if (i % 4 === 3) {
        this.r.getContext().finish();
        await new Promise((f) => setTimeout(f));
      }
    }
    this.film.show(1, 1.05 * this.look.exposure, 0);
  }
  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.o.canvas.removeEventListener("webglcontextrestored", this.back);
    this.scene.traverse((o) => {
      const m = o as T.Mesh;
      m.geometry?.dispose();
      for (const x of [m.material].flat()) x?.dispose();
    });
    for (const k in this.forms) for (const g of this.forms[k]) g.dispose();
    this.scene.environment?.dispose();
    for (const k of ["uPosts", "uFeed", "uCall", "uMarks", "uWall"]) (this.u[k].value as T.Texture | null)?.dispose();
    this.film?.dispose();
    this.r.dispose();
  }

  // ---------------------------------------------------------------- every frame

  /** Is anything on stage moving by itself right now? Between moves everything holds still, and the picture refines. */
  private busy() {
    const { s, t } = this;
    if (this.o.still || !this.look.play) return false;
    if (s > 4.86) return this.mode !== "sent" && t % 3.4 < 1.3;
    if (s > 3.05) return false;
    if (s < 0.7) return t % CYCLE > CYCLE * 0.56 && t % CYCLE < CYCLE * 0.68;
    return (t / CYCLE) % 1 < (s > 1.25 ? 0.86 : 0.7);
  }
  private frame(now: number) {
    const raw = (now - this.last) / 1000, dt = Math.min(raw, 0.05), was = this.s;
    this.last = now;
    if (!this.o.still && this.look.play) this.t += dt;
    this.s += (this.aim - this.s) * (1 - Math.exp(-dt * 6.5));
    if (Math.abs(this.aim - this.s) < 0.0006) this.s = this.aim;
    if (!this.typed && !this.o.still && this.look.play && this.s > 3.6 && this.s < 4.35 && this.t - this.turnAt > 5) {
      this.who = (this.who + 1) % NAMES.length;
      this.show(NAMES[this.who]);
    }
    const morphing = this.morph < 1;
    this.morph = Math.min(1, this.morph + dt / 1.25);
    let swing = false;
    if (!this.grabbed && !this.look.free && (Math.abs(this.turn) > 0.0008 || Math.abs(this.spin) > 0.0008)) {
      this.spin *= Math.exp(-dt * 4);
      this.turn = (this.turn - this.spin * dt * 20) * Math.exp(-dt * 0.9);
      swing = true;
    }
    const scroll = Math.abs(this.s - was) > 1e-5, moving = scroll || morphing || swing || this.dirty, alive = moving || this.busy(), { film } = this;
    this.dirty = false;
    if (!alive && film.count >= this.look.samples) return; // it's done: let the machine rest
    if (alive) film.count = 0;
    const n = this.takes, to = this.s;
    if (alive) this.pose();
    // half the fibres while things move; nobody can count them then
    if (!this.o.still) for (const { mesh, all } of this.wool) mesh.geometry.instanceCount = Math.floor(all * this.look.fuzz * (alive ? 0.5 : 1));
    for (let i = 0; i < n; i++) {
      // the shutter stays open for half a frame
      if (scroll && n > 3 && !this.look.free) this.camera(mix(to, was, ((i + 0.5) / n) * 0.5));
      this.shoot(alive ? (moving ? i : (this.tick % 8) * n + i) : film.count);
    }
    if (scroll) this.camera(to);
    this.tick++;
    // old frames linger for a set time, not a set number, so a slow machine leaves no ghosts
    film.show(moving || alive ? 1 - Math.exp(-raw * (moving ? 76 : 21)) : clamp(film.count / 90, 0.25, 1), 1.05 * this.look.exposure, (this.tick % 64) * 1.37);
    // a machine that can't keep up takes fewer pictures, then smaller ones; a fast one takes more
    if (alive && raw < 2) {
      this.slow += raw;
      if (++this.frames === 40 || (this.slow > 1.6 && this.frames > 3)) {
        const ms = (this.slow / this.frames) * 1000;
        if (ms > 21) {
          if (this.takes > 3) this.takes = Math.max(3, Math.floor((this.takes * 17) / ms));
          else if (this.ratio > 0.7) {
            this.ratio = Math.max(0.6, this.ratio * 0.82);
            if (this.look.fuzz > 0.3) this.look.fuzz *= 0.7;
            this.resize();
          } else if (ms > 110) this.o.onSlow?.();
        } else if (ms < 17.6 && this.takes < 12) this.takes++;
        this.slow = this.frames = 0;
      }
    }
  }

  /** One take: the lens, both lights and the pixel grid each move a little. */
  private shoot(i: number) {
    const { cam, eye, key, sky, look } = this, [a, d, side, up] = [this.v[0], this.v[1], this.v[2], this.v[3]], P = cam.projectionMatrix.elements;
    // ---- lens
    const [lx, ly] = disc(r2(i, 0.31, 0.77)), [jx, jy] = r2(i, 0.13, 0.41), ap = this.focus * 0.0115 * look.aperture, rx = cam.matrixWorld.elements;
    side.set(rx[0], rx[1], rx[2]);
    up.set(rx[4], rx[5], rx[6]);
    cam.position.copy(eye).addScaledVector(side, lx * ap).addScaledVector(up, ly * ap);
    P[8] = this.lens.x - (P[0] * lx * ap) / this.focus + ((jx - 0.5) * 2) / this.u.uRes.value.x;
    P[9] = this.lens.y - (P[5] * ly * ap) / this.focus + ((jy - 0.5) * 2) / this.u.uRes.value.y;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
    // ---- a point on a lamp
    const c = this.u.uAt.value as T.Vector3, R = c.z * 1.5 + 0.4, aim = (l: T.DirectionalLight, dir: T.Vector3) => {
      l.target.position.set(c.x, this.mid, c.y);
      l.position.copy(l.target.position).addScaledVector(dir, R * 3);
      l.target.updateMatrixWorld();
      const s = l.shadow.camera;
      s.left = s.bottom = -R;
      s.right = s.top = R;
      s.near = R * 0.5;
      s.far = R * 6;
      s.updateProjectionMatrix();
      l.shadow.normalBias = R * 0.0016;
      l.shadow.bias = -0.0003;
      l.shadow.radius = (l.shadow.mapSize.x / 1024) * 6 + i * 0.0013;
    };
    const lamp = (dir: T.Vector3, r: number, p: [number, number]) => {
      const [x, y] = disc(p);
      a.set(0, 1, 0).cross(dir).normalize();
      d.crossVectors(dir, a);
      return a.multiplyScalar(x * r * look.light).addScaledVector(d, y * r * look.light).add(dir).normalize();
    };
    // somebody swings the softbox round to the front for the name
    const front = soft(seg(this.s, 3.4, 3.7)) * (1 - soft(seg(this.s, 4.3, 4.7)));
    aim(key, lamp(this.v[12].copy(KEY).setZ(KEY.z + front * 0.95).normalize(), 0.22, r2(i, 0.62, 0.18)));
    key.color.setRGB(0.86, 0.95, 1.08);
    key.intensity = 5;
    // ---- the other light is the rim for one take in four, and the whole room for the rest
    if (i % 4 === 3) {
      aim(sky, lamp(RIM, 0.2, r2(i >> 2, 0.2, 0.6)));
      sky.color.setRGB(1, 0.93, 0.86);
      sky.intensity = 3.4 * 4;
    } else {
      const [x, y] = r2(i - (i >> 2), 0.44, 0.09), h = 1 - 2 * x, f = y * Math.PI * 2, w = Math.sqrt(1 - h * h);
      a.set(w * Math.cos(f), h, w * Math.sin(f));
      aim(sky, a);
      room(a, sky.color);
      sky.intensity = Math.PI * 4 * (4 / 3);
    }
    this.u.uSeed.value = i % 64;
    this.film.expose(this.scene, cam);
  }
  private mid = 0;

  private pose() {
    const { s } = this;
    this.camera(s);
    this.poseCells(s);
    this.poseCarton(s);
    this.poseBlocks(s);
    this.u.uRing.value = s > 4.4 ? 1 : 0;
    const glass = this.inst.glass.material as T.MeshPhysicalMaterial;
    glass.envMapIntensity = s > 4.4 ? 0.1 : 0.32;
    glass.specularIntensity = s > 4.4 ? 0.12 : 0.42;
    for (const k in this.inst) this.inst[k].instanceMatrix.needsUpdate = true;
    this.scr.needsUpdate = this.cardScr.needsUpdate = this.pic.needsUpdate = this.lit.needsUpdate = true;
    const near = s < 1.5 || s > 4.7;
    for (const { mesh, on, at, all } of this.wool) {
      const from = this.inst[on];
      mesh.visible = near && from.visible;
      if (!mesh.visible) continue;
      from.getMatrixAt(at, mesh.matrix);
      mesh.matrixWorldNeedsUpdate = true;
      if (Math.abs(mesh.matrix.elements[5]) + Math.abs(mesh.matrix.elements[6]) < 1e-5) mesh.visible = false;
      mesh.geometry.instanceCount = Math.floor(all * clamp(this.look.fuzz, 0, 1));
    }
    // the odds and ends get out of the way
    const go = io(seg(s, 1.0, 1.28));
    this.props.visible = go < 1;
    this.props.position.set(-go * 1.5, 0, go * 5);
    this.props.rotation.y = go * 0.25;
  }

  private camera(s: number) {
    if (!this.views.length) {
      const block = { lo: [-0.5, 0, Z1], hi: [X1, Y1, 1] }, one = [[-0.5, 0, -1], [0.5, 0.12, 1]], lot = [[-0.5, 0, -1], [0.5, 1.3, 1]];
      this.views = [
        view(0, one[0], one[1], -0.62, 63), view(0.16, one[0], one[1], -0.62, 63),
        view(0.72, lot[0], lot[1], -0.6, 74), view(1.04, lot[0], lot[1], -0.6, 74),
        view(1.42, [-0.6, 0, Z1], [X1, 1.5, 1.1], -0.66, 60), view(1.82, block.lo, block.hi, -0.66, 71), view(2.12, block.lo, block.hi, -0.66, 71),
        view(2.42, [wide.lo[0] - 3.6, 0, wide.lo[2] - 3.4], [wide.hi[0] + 3.6, 5.6, wide.hi[2] + 3.4], -0.6, 60),
        view(2.9, wide.lo, wide.hi, -0.66, 73), view(3.12, wide.lo, wide.hi, -0.66, 73),
      ];
    }
    const { cam, look } = this, w2 = CELL.w * BIG * 0.5, d2 = CELL.d * BIG * 0.5, end = [BOX.x - w2, 0, BOX.z - d2], end2 = [BOX.x + w2, 2, BOX.z + d2];
    const all = [...this.views, { ...this.word, s: 3.75 }, { ...this.word, s: 4.16 }, view(4.8, end, end2, -0.5, 63), view(5, end, end2, -0.5, 63)];
    let i = 0;
    while (i < all.length - 2 && s > all[i + 1].s) i++;
    const a = all[i], b = all[i + 1], k = soft(seg(s, a.s, b.s)), [c, h, p, dir] = [this.v[4], this.v[5], this.v[6], this.v[7]];
    const ra = a.h.length(), rb = b.h.length(), rad = Math.exp(mix(Math.log(ra), Math.log(rb), k)), kc = Math.abs(rb - ra) < 1e-3 ? k : (rad - ra) / (rb - ra);
    c.lerpVectors(a.c, b.c, kc);
    h.lerpVectors(a.h, b.h, kc);
    const az = look.free ? look.az : mix(a.az, b.az, k) + this.turn, pol = T.MathUtils.degToRad(look.free ? look.pol : mix(a.pol, b.pol, k)), near = look.free ? look.near : 1;
    if (look.free) c.y += look.up;
    dir.set(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az));
    const { w, h: H, narrow } = this.size, A = w / H, tan = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
    const free = look.free, form = narrow ? soft(seg(s, 4.3, 4.8)) : 0, low = !narrow && H <= 600, ox = narrow || free ? 0 : 0.35, oy = free ? 0 : narrow ? mix(0.36, 0.44, form) : low ? -0.04 : 0.07;
    const fh = (narrow ? mix(0.42, 0.3, form) : 0.74) * tan, fw = (narrow || free ? 0.9 : 0.55) * A * tan;
    // stand back just far enough for every corner to fit
    cam.position.copy(c).add(dir);
    cam.up.set(0, 1, 0);
    cam.lookAt(c);
    cam.updateMatrixWorld();
    let far = 0;
    for (let n = 0; n < 8; n++) {
      p.set((n & 1 ? h.x : -h.x) * near, (n & 2 ? h.y : -h.y) * near, (n & 4 ? h.z : -h.z) * near).transformDirection(cam.matrixWorldInverse).multiplyScalar(h.length() * near);
      far = Math.max(far, Math.abs(p.x) / fw + p.z, Math.abs(p.y) / fh + p.z);
    }
    cam.aspect = A;
    cam.near = far * 0.08;
    cam.far = far * 12;
    cam.updateProjectionMatrix();
    this.lens.set(-ox, -oy);
    this.eye.copy(c).addScaledVector(dir, far);
    cam.position.copy(this.eye);
    cam.updateMatrixWorld();
    // the lens looks at whoever is nearest: the worker's face, or the front of the pile
    const who = s < 1.3 ? seg(s, 0.6, 0.8) * (1 - seg(s, 1.05, 1.3)) : 0;
    p.set(DOLL_AT.x, CELL.floor + 0.5, DOLL_AT.z + 0.14).sub(this.eye);
    this.focus = mix(far - h.length() * near * (s > 3.5 && s < 4.3 ? 0 : 0.34), -p.dot(dir), who);
    if (s > 4.8) this.focus = far - 0.6;
    this.u.uAt.value.set(c.x, c.z, rad * (free ? Math.max(near, 0.6) : 1));
    this.mid = c.y * 0.6;
    this.u.uAway.value.set(-Math.sin(az), -Math.cos(az));
    this.u.uSoft.value = this.focus * 0.0115 * look.aperture * cam.projectionMatrix.elements[5] * 0.5 * this.u.uRes.value.y;
    this.u.uFocus.value = this.focus;
    // where the bench stops, the wall begins
    const reach = rad * 2.1 * (free ? Math.max(near, 0.6) : 1);
    p.set(c.x - Math.sin(az) * reach, 0, c.z - Math.cos(az) * reach).applyMatrix4(cam.matrixWorldInverse);
    const line = p.z < 0 ? (cam.projectionMatrix.elements[5] * p.y) / -p.z + oy : 2, span = Math.max(2.3, ((1 - Math.min(line, 0.9)) * 8) / 3 / A);
    this.u.uHang.value.set(-(az + 0.6) * 0.35 + (narrow ? -0.5 : 0), line, 2 / span, 8 / 3 / (span * A));

    // where the pointer touches the upright plane the name stands in
    cam.projectionMatrix.elements[8] = this.lens.x;
    cam.projectionMatrix.elements[9] = this.lens.y;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    this.near.set(this.mouse.x, this.mouse.y, 0.5).unproject(cam).sub(this.eye);
    const t = (BOX.z - this.eye.z) / this.near.z;
    this.near.multiplyScalar(t).add(this.eye);
  }

  private put(key: string, i: number, m: T.Matrix4) {
    this.inst[key].setMatrixAt(i, m);
  }

  private poseCells(s: number) {
    const boxed = s > 2.98, last = s > 4.7, many = s > 1.5 && !last ? 1 : 0, count = last || s <= 1.02 ? 1 : many ? N : COLS * ROWS;
    const SHEDS = ["wall", "roof", "dark", "wood", "rub", "metal", "glow"], ENDS = ["phone", "glass", ...DOLLS];
    for (const k in this.forms) {
      const it = this.inst[k];
      it.geometry = this.forms[k][many];
      // in a crowd only the big shapes throw a shadow anyone can see
      it.castShadow = it.receiveShadow && (!many || BIGGEST.includes(k));
    }
    for (const k in this.inst) {
      if (k === "blocks") continue;
      // before anything falls there is only the phone
      this.inst[k].visible = s < 0.24 ? k === "phone" || k === "glass" : !boxed || (last && ENDS.includes(k));
      this.inst[k].count = ["arm", "mitt", "pupil"].includes(k) ? count * 2 : count;
    }
    if (boxed && !last) return;
    const { m, m2, q, e } = this, p = this.v[8], up = this.v[9];
    for (let i = 0; i < count; i++) {
      const col = i % COLS, row = Math.floor(i / COLS) % ROWS, lvl = Math.floor(i / (COLS * ROWS)), x = col * CELL.px, y = lvl * CELL.py, z = -row * CELL.pz, far = (col * 0.55 + (row * 0.45 * (COLS - 1)) / (ROWS - 1)) / (COLS - 1);
      const offset = i ? hash(i) * 0.16 : 0, clock = Math.max(0, this.t / CYCLE - offset) + (i ? 0 : 0), n = Math.floor(clock), c = clock - n, now = (n + i * 3) % 8, next = (now + 1) % 8, sw = soft(seg(c, 0.58, 0.67));
      let drop = 1, whole = 1, move = 1, puff = 1;
      if (last) {
        // ---- the last phone, with the boss on it
        const live = s > 4.86 && this.mode !== "sent" && this.t % 3.4 < 1.25 && !this.o.still ? Math.sin(this.t * 46) * 0.008 : 0, g = out(seg(s, 4.7, 4.84));
        e.set(0, live, 0);
        m.compose(p.set(BOX.x, 0.01, BOX.z), q.setFromEuler(e), up.setScalar(BIG * mix(0.95, 1, g)));
        this.put("phone", 0, m2.copy(m).multiply(this.lie));
        this.put("glass", 0, m2);
        this.scr.setXYZW(0, now, next, 0, 1.15);
        const hop = land(seg(s, 4.82, 4.97));
        m.multiply(m2.makeTranslation(-0.06, (1 - hop) * 1.6, -1.17)).scale(up.setScalar(s > 4.82 ? 1 : 0));
        this.doll(0, m, live ? 0.75 : this.mode === "sent" ? 0.9 : 0.5, -0.42, this.mode === "sent" || live ? 1 : 0.35, live * 8, 0);
        return;
      }
      if (i === 0) {
        drop = land(seg(s, 0.24, 0.64));
        move = seg(s, 0.62, 0.86);
        puff = out(seg(s, 0.84, 1));
      } else if (!lvl) {
        drop = land(seg(s, 1.3 + far * 0.18, 1.5 + far * 0.18));
        move = seg(s, 1.46 + far * 0.18, 1.6 + far * 0.18);
        puff = 0;
      } else {
        const a = 1.46 + (lvl - 1) * 0.055 + far * 0.12;
        whole = land(seg(s, a, a + 0.17));
        puff = 0;
      }
      if (lvl === LEVELS - 1) puff = seg(s, 1.93, 2.0);
      puff *= 1 - seg(s, 2.04, 2.1);
      if (i === 0 && s > 1.3) puff *= 1 - seg(s, 1.3, 1.45);
      // ---- the phone: it is the floor
      let px = x, py = y + (1 - whole) * 13, pz = z, ry = i && !lvl ? (hash(i + 3) - 0.5) * 0.02 : 0, k = whole > 0 ? 1 : 0;
      if (i && !lvl) {
        const g = io(seg(s, 1.03 + far * 0.12, 1.22 + far * 0.12));
        // dealt out like cards, from over the right shoulder
        px = x + (1 - g) * 7;
        pz = z - (1 - g) * 2;
        py = (1 - g) ** 1.6 * 4.5;
        ry += (1 - g) * 2.4;
        k = g > 0 ? 1 : 0;
      }
      m.compose(p.set(px, py, pz), q.setFromEuler(e.set(0, ry, 0)), up.setScalar(k));
      this.put("phone", i, m2.copy(m).multiply(this.lie));
      this.put("glass", i, m2);
      this.scr.setXYZW(i, now, next, sw, 1.0);
      this.put("posts", i, lvl ? m : this.none);
      // ---- the shed comes down on it
      const seen = drop > 0 && k, fall = (1 - drop) * (i ? 9 : 4.2);
      m2.copy(m).multiply(this.b.makeTranslation(0, CELL.floor + fall, 0));
      for (const kk of SHEDS) this.put(kk, i, seen ? m2 : this.none);
      const free = lvl === LEVELS - 1 || !many, tall = free ? 0.96 : CELL.py - CELL.floor - 0.02;
      this.put("stack", i, seen ? this.b.copy(m2).scale(up.set(1, tall, 1)) : this.none);
      this.put("collar", i, seen ? this.b : this.none);
      const [cx, cz] = SHED.chimney;
      this.put("puff", i, seen && puff > 0 && free ? this.b.copy(m2).multiply(this.b2.compose(p.set(cx, tall - 0.02, cz), q.identity(), up.setScalar(puff * 0.82))) : this.none);
      // ---- a post rides the belt, tips off the end and becomes the picture on the screen
      const ride = soft(seg(c, 0.02, 0.3)), off = seg(c, 0.46, 0.58), gone = seg(c, 0.6, 0.66), zz = mix(SHED.z1 - 0.32, SHED.out - 0.16, ride);
      if (seen && move === 1 && gone < 1 && c > 0.02) {
        e.set(-Math.PI / 2 + Math.sin(off * Math.PI) * 0.75, 0, off * 0.12 + (hash(n + i) - 0.5) * 0.12);
        this.b.compose(p.set(mix(SHED.bx, 0.02, soft(off)), mix(SHED.belt + 0.002, 0.004, off * off) + Math.sin(off * Math.PI) * 0.07 + CELL.floor, mix(zz, 0.66, soft(off))), q.setFromEuler(e), up.setScalar(1 - soft(gone)));
        this.put("card", i, this.b.premultiply(m));
      } else this.put("card", i, this.none);
      this.cardScr.setXYZW(i, next, 0, 0, 1);
      // ---- the worker hops in, then keeps an eye on the belt
      const j = i === 0 ? soft(move) : move, hop = i ? 0 : Math.abs(Math.sin(move * Math.PI * 2)) * 0.3 * (1 - move * 0.4), thump = Math.sin(seg(c, 0.31, 0.43) * Math.PI) ** 2, cheer = Math.sin(seg(c, 0.56, 0.72) * Math.PI);
      if (move > 0 && k && whole > 0) {
        this.b.compose(p.set(mix(DOLL_AT.x - 1.1, DOLL_AT.x, i ? 1 : j), CELL.floor + hop + cheer * 0.045 + (i ? (1 - j) * 1.5 : 0), DOLL_AT.z + (i ? 0 : (1 - j) * 0.35)), q.setFromEuler(e.set(0, i ? (hash(i + 60) - 0.5) * 0.7 - 0.2 : 0, 0)), this.one).premultiply(m);
        const follow = seg(c, 0.03, 0.2) * (1 - seg(c, 0.66, 0.74));
        this.doll(i, this.b, 0.44 + cheer * 0.42 + thump * 0.12 + (move < 1 ? 0.3 : 0), mix(-0.36, 0.42 - off * 0.35, follow) * (move < 1 ? 0 : 1), cheer, thump, hash(Math.floor(this.t * 0.6) + i) > 0.7 ? Math.sin(seg((this.t * 0.6) % 1, 0, 0.12) * Math.PI) : 0);
      } else this.hide(i);
    }
  }
  private b = new T.Matrix4();
  private b2 = new T.Matrix4();
  private b3 = new T.Matrix4();
  private hide(i: number) {
    for (const k of DOLLS) for (const j of ["arm", "mitt", "pupil"].includes(k) ? [i * 2, i * 2 + 1] : [i]) this.put(k, j, this.none);
  }
  /** One worker. `open` is the mouth, `turn` where it looks, `joy` arms up, `hit` the right hand comes down. Eyes go first, the head follows. */
  private doll(i: number, at: T.Matrix4, open: number, turn: number, joy: number, hit: number, blink: number) {
    const { q, e, b2, b3 } = this, p = this.v[10], up = this.v[11], lean = turn * 0.25;
    // ---- the sack: squash a little, lean into the turn
    b2.compose(p.set(0, 0, 0), q.setFromEuler(e.set(0.02 + hit * 0.09 - joy * 0.05, lean, -turn * 0.05)), up.set(1 + hit * 0.03 - joy * 0.02, 1 - hit * 0.045 + joy * 0.03, 1 + hit * 0.03 - joy * 0.02)).premultiply(at);
    for (const k of ["body", "lipLow", "gum", "tongue"]) this.put(k, i, b2);
    for (const s of [0, 1]) {
      const d = s ? -1 : 1, lift = s === 0 ? Math.max(joy * 1.9, hit * -0.5 + 0.55 * (hit > 0 ? 1 : 0.6)) : joy * 2.1;
      e.set(-0.25 - (s === 0 ? 0.75 - hit * 0.45 : 0.15) * (1 - joy) - joy * 0.35, 0, d * (0.42 + lift * 0.62));
      b3.compose(p.set(d * DOLL.arm[0], DOLL.arm[1], 0.03), q.setFromEuler(e), this.one).premultiply(b2);
      this.put("arm", i * 2 + s, b3);
      this.put("mitt", i * 2 + s, b3);
    }
    // ---- the head, on its hinge
    b3.compose(p.set(0, DOLL.mouth + 0.014, DOLL.hinge), q.setFromEuler(e.set(-open * 0.62, turn * 0.32, turn * 0.06, "YXZ")), this.one).premultiply(b2);
    e.order = "XYZ";
    for (const k of ["head", "lipUp", "vault", "eyeWhite", "hat"]) this.put(k, i, b3);
    this.put("lids", i, b3);
    const [ex, ey, ez] = DOLL.eyes;
    for (const s of [0, 1]) this.put("pupil", i * 2 + s, b2.compose(p.set(s ? ex : -ex, ey, ez - DOLL.hinge), q.setFromEuler(e.set(0.16 + open * 0.3 + Math.abs(turn) * 0.3 + blink * 0.6, turn * 0.95 - 0.1, 0)), this.one).premultiply(b3));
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
    if (!on) return;
    const { m, q, e, shell, pack, from, goal, rnd } = this, [p, up] = [this.v[4], this.v[5]], mk = this.morph, nx = this.near.x, ny = this.near.y;
    for (let i = 0; i < BLOCKS; i++) {
      const j = i * 4, r = rnd[i];
      // place in the name (itself on the way from the last name to this one)
      const k = io(clamp(mk * 1.5 - r * 0.5)), hump = Math.sin(k * Math.PI);
      let x = mix(from[j], goal[j], k), y = mix(from[j + 1], goal[j + 1], k) + hump * (0.5 + r * 1.4), z = mix(from[j + 2], goal[j + 2], k) + hump * (r - 0.3) * 3, sz = mix(from[j + 3], goal[j + 3], k);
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
        z += Math.exp(-w * w * 1.6) * 0.8;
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
      m.compose(p.set(x, Math.max(y, sz * 0.5), z), q.setFromEuler(e), up.setScalar(Math.max(sz, 0)));
      this.blocks.setMatrixAt(i, m);
      const from_ = b > 0.5 ? this.packPic : k > 0.5 ? this.goalPic : this.fromPic, fade = b > 0 ? Math.abs(b * 2 - 1) : k < 1 ? Math.abs(k * 2 - 1) : 1;
      this.pic.setXYZW(i, from_[j], from_[j + 1], from_[j + 2], from_[j + 3]);
      this.lit.setX(i, seg(a, 0.6, 1) * fade);
    }
  }
}
