import * as T from "three";
import { CONTENT_D, FACTORY_D } from "@/components/brand/logo";
import { type Uniforms, mirrorsOnly, stuff } from "./stuff";

const INK = "#171310", LIME = "#e4ff00";
const FACE = "Arial, Helvetica, sans-serif";

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};
const asTexture = (c: HTMLCanvasElement) => {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** What sits over every post on a phone: the clock, the island, a like, a comment, a caption. */
export function feedSkin() {
  const [c, g] = canvas(378, 818);
  const low = g.createLinearGradient(0, 560, 0, 818);
  low.addColorStop(0, "rgba(0,0,0,0)");
  low.addColorStop(1, "rgba(0,0,0,.62)");
  g.fillStyle = low;
  g.fillRect(0, 560, 378, 258);
  g.fillStyle = "#000";
  g.beginPath();
  g.roundRect(136, 20, 106, 31, 16);
  g.fill();
  g.fillStyle = "#fff";
  g.font = `600 21px ${FACE}`;
  g.fillText("9:41", 44, 43);
  g.fillRect(292, 28, 34, 15);
  const heart = new Path2D("M12 21C5 15.5 2 12 2 8.2 2 5.300 4.200 3 7 3c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 2.800 0 5 2.300 5 5.200C22 12 19 15.500 12 21z");
  const talk = new Path2D("M12 3C6.500 3 2 6.700 2 11.300c0 2.700 1.500 5 3.900 6.500L5 22l4.600-2.600c.8.100 1.600.200 2.400.200 5.500 0 10-3.700 10-8.300S17.500 3 12 3z");
  const send = new Path2D("M21.500 2.500 2 10l7.500 3.500L13 21l8.500-18.500z");
  for (const [p, y] of [[heart, 470], [talk, 545], [send, 620]] as const) {
    g.save();
    g.translate(312, y);
    g.scale(1.75, 1.75);
    g.fill(p);
    g.restore();
  }
  g.beginPath();
  g.arc(50, 700, 20, 0, 7);
  g.fill();
  g.beginPath();
  g.roundRect(82, 692, 118, 14, 7);
  g.roundRect(30, 738, 230, 11, 6);
  g.roundRect(30, 760, 168, 11, 6);
  g.roundRect(126, 800, 126, 5, 3);
  g.fill();
  return asTexture(c);
}

export type Ring = "ringing" | "sending" | "sent" | "chat";
/** The last screen: the visitor's own phone, and we're calling. */
export function callSkin() {
  const [c, g] = canvas(378, 818), t = asTexture(c);
  const draw = (mode: Ring, brand: string) => {
    const bg = g.createLinearGradient(0, 0, 0, 818);
    bg.addColorStop(0, "#1d242a");
    bg.addColorStop(1, "#0a0d10");
    g.fillStyle = bg;
    g.fillRect(0, 0, 378, 818);
    g.fillStyle = "#000";
    g.beginPath();
    g.roundRect(136, 20, 106, 31, 16);
    g.fill();
    g.fillStyle = LIME;
    g.beginPath();
    g.roundRect(99, 150, 180, 180, 46);
    g.fill();
    g.save();
    g.translate(117, 199);
    g.scale(144 / 682, 144 / 682);
    g.translate(-171, -366);
    g.fillStyle = "#0b0d0f";
    g.fill(new Path2D(CONTENT_D), "evenodd");
    g.fill(new Path2D(FACTORY_D), "evenodd");
    g.restore();
    g.textAlign = "center";
    g.fillStyle = "#fff";
    g.font = `400 35px ${FACE}`;
    g.fillText("Content Factory", 189, 396);
    g.fillStyle = "rgba(255,255,255,.66)";
    g.font = `400 21px ${FACE}`;
    const who = brand ? `for ${brand}` : "for your brand";
    g.fillText({ ringing: `calling ${who}`, sending: "sending your details", sent: "Got it. Talk soon.", chat: "One tap left" }[mode], 189, 432, 320);
    const handset = new Path2D("M6.600 10.800a15.100 15.100 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.24 11.400 11.400 0 0 0 3.600.570 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1 11.400 11.400 0 0 0 .570 3.600 1 1 0 0 1-.25 1z");
    for (const [x, col, turn] of mode === "sent" ? ([[189, "#22c55e", 0]] as const) : ([[104, "#ef4444", 2.35], [274, "#22c55e", 0]] as const)) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, 664, 48, 0, 7);
      g.fill();
      g.save();
      g.translate(x, 664);
      g.rotate(turn);
      g.scale(2, 2);
      g.translate(-12, -12);
      g.fillStyle = "#fff";
      g.fill(handset);
      g.restore();
    }
    g.textAlign = "left";
    t.needsUpdate = true;
  };
  draw("ringing", "");
  return { texture: t, draw };
}

/** Print on the box: the mark on one side, which way is up on the other. */
export function boxPrint(side: "mark" | "up") {
  const [c, g] = canvas(1024, 512);
  g.fillStyle = INK;
  if (side === "mark") {
    g.save();
    g.translate(60, 60);
    g.scale(0.86, 0.86);
    g.translate(-171, -366);
    g.fill(new Path2D(CONTENT_D), "evenodd");
    g.fill(new Path2D(FACTORY_D), "evenodd");
    g.restore();
    g.font = "400 36px ui-monospace, Menlo, Consolas, monospace";
    g.fillText("A NETWORK OF PAGES. RUN FOR YOU.", 72, 470);
  } else {
    for (const x of [300, 560]) {
      g.beginPath();
      g.moveTo(x, 90);
      g.lineTo(x + 90, 210);
      g.lineTo(x + 36, 210);
      g.lineTo(x + 36, 350);
      g.lineTo(x - 36, 350);
      g.lineTo(x - 36, 210);
      g.lineTo(x - 90, 210);
      g.fill();
    }
    g.fillRect(190, 384, 480, 14);
  }
  return asTexture(c);
}

/** Glass with a post behind it, or a post printed on card. `aScr` holds: post now, post next, how far it has swiped, brightness. */
export function screenMaterial(u: Uniforms, phone: boolean) {
  const m = new T.MeshPhysicalMaterial(phone ? { color: 0x050607, roughness: 0.09, specularIntensity: 0.42, envMapIntensity: 0.4 } : { color: 0xffffff, roughness: 0.55, envMapIntensity: 0.1 });
  m.defines = { ...m.defines, ...(phone ? { PHONE: "" } : {}) };
  m.customProgramCacheKey = () => `screen${phone}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    mirrorsOnly(s);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aScr; varying vec4 vScr; varying vec2 vP; varying float vF;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvScr = aScr; vP = uv; vF = normal.z;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec4 vScr; varying vec2 vP; varying float vF; uniform sampler2D uPosts, uFeed, uCall, uMarks; uniform float uRing;
vec3 post(float n, vec2 p) {
  #ifdef PHONE
  p.x = .5 + (p.x - .5) * .821;
  #endif
  vec2 k = vec2(.25, .5), o = vec2(mod(n, 4.), 1. - floor(n / 4.));
  vec2 g = clamp(p, .003, .997);
  return textureGrad(uPosts, (o + g) * k, dFdx(vP) * k, dFdy(vP) * k).rgb;
}`)
      // the lamps are points, and glass would show each one with holes where something stands in front: it mirrors the room only
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n#ifdef PHONE\nreflectedLight.directSpecular = reflectedLight.directDiffuse = vec3(0.);\n#endif")
      .replace("#include <emissivemap_fragment>", `
float y = vP.y - vScr.z; vec3 pic = y >= 0. ? post(vScr.x, vec2(vP.x, y)) : post(vScr.y, vec2(vP.x, y + 1.));
#ifdef PHONE
vec4 ui = texture2D(uFeed, vP); pic = mix(pic, ui.rgb, ui.a);
pic = mix(pic, texture2D(uCall, vP).rgb, uRing);
totalEmissiveRadiance += pic * vScr.w;
// one soft sheen from the window side, nothing with an edge in it
float sheen = smoothstep(.35, 1.25, vP.x * .75 + vP.y * .55); totalEmissiveRadiance += vec3(.2, .225, .25) * sheen * sheen * (1. - uRing * .6);
#else
vec2 b = min(vP, 1. - vP) * vec2(.2, .355); diffuseColor.rgb = mix(vec3(.8, .78, .73), pic * .92, step(.007, min(b.x, b.y)) * step(.5, vF));
#endif`);
  };
  return m;
}

/** Painted wooden blocks. Each front may carry one piece of a printed post: `aPic` is which post (or -1), left, bottom, size; `aLit` how far it shows. */
export function blockMaterial(u: Uniforms) {
  const m = stuff(u, "paint", 0xffffff, { lit: 0, scale: 0.6, worn: 0.45 }), base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "blocks";
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aPic; attribute float aLit; varying vec4 vPic; varying float vLit;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPic = aPic; vLit = aLit;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vPic; varying float vLit; uniform sampler2D uPosts;").replace("surface(diffuseColor.rgb);", `surface(diffuseColor.rgb);
if (vPic.x > -.5) {
  float n = floor(vPic.x + .5); vec2 k = vec2(.25, .5) * vec2(1., .5625) * vPic.w, q = vPic.yz + (vO.xy + .5) * vPic.w;
  q.y = .5 + (q.y - .5) * .5625;
  vec3 c = textureGrad(uPosts, (vec2(mod(n, 4.), 1. - floor(n / 4.)) + clamp(q, .004, .996)) * vec2(.25, .5), dFdx(vO.xy) * k, dFdy(vO.xy) * k).rgb;
  vec2 e = .5 - abs(vO.xy); float torn = texture2D(uMarks, vO.xy * .4 + vId * .31).r;
  float on = smoothstep(.55, .95, vON.z) * vLit * smoothstep(.0, .03, min(e.x, e.y) - max(0., torn - .62) * .5);
  // printed thin on cream paint, so the letters read before the pictures do
  c = mix(c, vec3(.97, .92, .8), .42) * (.92 + torn * .2); diffuseColor.rgb = mix(diffuseColor.rgb, c, on); sR = mix(sR, .62, on);
}`);
  };
  return m;
}

/** What shiny things see: a dark workshop, one big cool softbox, a strip behind, a warm wall. */
export function studio(renderer: T.WebGLRenderer) {
  const s = new T.Scene(), flat = (r: number, g: number, b: number, side: T.Side = T.DoubleSide) => new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side });
  s.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), flat(0.05, 0.055, 0.065, T.BackSide)));
  const lamp = (w: number, h: number, x: number, y: number, z: number, c: [number, number, number]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), flat(...c));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  lamp(5, 4, -5.2, 5.4, 5, [9, 10.4, 12]);
  lamp(1.2, 7, 7, 4, -7, [6, 5.6, 5.2]);
  lamp(16, 4, 0, 1.5, -9.6, [0.9, 0.34, 0.09]);
  lamp(3, 1, 8, 3, 6, [0.5, 0.6, 0.75]);
  const floor = new T.Mesh(new T.PlaneGeometry(20, 20), flat(0.07, 0.045, 0.03));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3;
  s.add(floor);
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.012);
  pm.dispose();
  return rt.texture;
}
