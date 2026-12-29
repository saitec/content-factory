// The loading-screen mark. At rest it is a flat grey ShopOS logo, flush with the black.
// jump(): it slides up out of its socket as a solid object, makes one slow turn, lines up, and slides back in.
// The black is a real surface: anything below z = 0 is clipped, so the body disappears into it.
import * as THREE from 'three';
import { shape } from './mark-shape.js';
import { reduced, plain } from './stage.js';
const gsap = window.gsap;
const DEPTH = .62, FACE = DEPTH / 2 + .02;
const REST = { a: 0, lift: 0, s: .76, rx: 0, ry: 0, rz: 0, flat: 1, socket: 0, o: 1 }; // lift = height of the face above the surface

const toShape = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
// Average the normals across gentle angles only, so curves shade smoothly and real corners stay crisp.
function smooth(g, crease = .6) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map(), key = (i) => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`, c = Math.cos(crease);
  const src = n.array.slice(); for (let i = 0; i < p.count; i++) { const k = key(i); map.has(k) ? map.get(k).push(i) : map.set(k, [i]); }
  for (let i = 0; i < p.count; i++) { const x = src[i * 3], y = src[i * 3 + 1], z = src[i * 3 + 2]; let a = 0, b = 0, d = 0; for (const j of map.get(key(i))) { const u = src[j * 3], v = src[j * 3 + 1], w = src[j * 3 + 2]; if (u * x + v * y + w * z > c) { a += u; b += v; d += w; } } const l = Math.hypot(a, b, d) || 1; n.setXYZ(i, a / l, b / l, d / l); }
  return g;
}
const slab = (pts, depth, bevel) => { const g = new THREE.ExtrudeGeometry(toShape(pts), { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5 }); g.translate(0, 0, bevel - depth / 2); return smooth(g); };

// A dark studio with a few softboxes, baked once into a reflection map.
function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x050506);
  const box = (w, h, x, y, z, k, tint = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.setRGB(tint[0] * k, tint[1] * k, tint[2] * k); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(7, 3, -3, 6, 4, 9); box(2.2, 8, -8, 0, 2, 5); box(1.4, 9, 8, 1, 1, 7); box(8, 1.2, 0, -7, 3, 2.2, [.8, .86, 1]);
  box(3, 5, 5, 2, -7, 4); box(3, 5, -5, -1, -7, 3); box(3.5, 2.4, -2.6, 2.8, 8, 1.5); box(2.6, 5, 4.5, 2.5, 7, 3.2); box(6, 1.4, 1, -4.5, 7, 2);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}

// The resting face: one linear gradient of grey, light at the top left and sinking towards the black.
const gradient = () => new THREE.ShaderMaterial({ transparent: true, uniforms: { uO: { value: 1 } },
  vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec2 p; uniform float uO; void main(){ float g=clamp(dot(p,normalize(vec2(-.35,1.)))/2.3+.54,0.,1.); gl_FragColor=vec4(mix(vec3(.13,.13,.137),vec3(.6,.6,.615),g),uO); }' });

// CSS-style cubic-bezier for GSAP.
const bezier = (x1, y1, x2, y2) => (x) => {
  if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1; const f = (a, b, t) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t; let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 24; i++) { f(x1, x2, t) < x ? (lo = t) : (hi = t); t = (lo + hi) / 2; } return f(y1, y2, t);
};
const OUT = bezier(.32, 0, .1, 1), TURN = bezier(.42, 0, .22, 1), IN = bezier(.6, 0, .82, .62); // soft start and long glide | even turn | gathers speed and lands hard

export function createMark(canvas) {
  if (plain) return { HIT: 1.6, on: true, rest() {}, jump() {}, async appear() {}, dispose() {} }; // the flat logo is in the CSS
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(2 * Math.atan(8 / 22) * 180 / Math.PI, 1, .1, 60); cam.position.z = 22; // 16 units across the canvas
  renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)];
  scene.environment = studio(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 3.4); key.position.set(-3, 4, 5); scene.add(key);
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd4d6dc, metalness: 1, roughness: .17 });
  const rim = new THREE.MeshStandardMaterial({ color: 0xf2f3f7, metalness: .55, roughness: .3, envMapIntensity: 1.1 }); // the flat silver edge around each face
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x060607, metalness: .1, roughness: .34, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .75 });
  const flat = gradient(), hole = new THREE.MeshBasicMaterial({ color: 0x020203, transparent: true, toneMapped: false, depthWrite: false }), lip = new THREE.LineBasicMaterial({ color: 0x111114, transparent: true, toneMapped: false, depthWrite: false });

  const root = new THREE.Group(), solid = new THREE.Group(), socket = new THREE.Group(); scene.add(root, socket); root.add(solid);
  const MID = .115; // the arrowhead hangs low, so nudge the whole mark up to its optical middle
  for (const [body, face] of [[shape.star, shape.starFace], [shape.arrow, shape.arrowFace]]) {
    const add = (g, m, z = 0, to = solid) => { const o = new THREE.Mesh(g, m); o.position.set(0, MID, z); to.add(o); return o; };
    add(slab(body, DEPTH, .022), [rim, chrome]); add(slab(face, DEPTH + .014, .012), glass);
    const plane = new THREE.ShapeGeometry(toShape(body));
    add(plane, flat, FACE, root); add(plane, hole, .002, socket).renderOrder = -3;
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(body.map(([x, y]) => new THREE.Vector3(x, y, 0))), lip); line.position.set(0, MID, .003); line.renderOrder = -2; socket.add(line);
  }

  socket.scale.setScalar(REST.s);
  const t = { ...REST, o: 0 };
  let alive = true, size = 0, current = null;
  const draw = () => {
    if (!alive || !api.on) return; const w = canvas.clientWidth; if (w && w !== size) { size = w; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, w, false); }
    root.position.set(Math.sin(t.a) * .5, (1 - Math.cos(t.a)) * .28, t.lift - FACE * t.s + .006); root.rotation.set(t.rx, t.ry, t.rz); root.scale.setScalar(t.s);
    solid.visible = t.lift > .004; flat.uniforms.uO.value = t.flat; flat.visible = t.flat > .002;
    socket.visible = t.socket > .002; hole.opacity = lip.opacity = t.socket;
    canvas.style.opacity = t.o; renderer.render(scene, cam);
  };
  const HIT = 1.6; // seconds from the first movement until it is seated
  function jump() {
    if (current?.isActive()) return current;
    Object.assign(t, REST);
    const tl = current = gsap.timeline();
    // One quick gesture: up, round and back in overlap, so nothing waits for the step before it.
    tl.to(t, { lift: 4.4, s: 1, duration: .82, ease: OUT }, 0).to(t, { flat: 0, duration: .3, ease: 'sine.inOut' }, .1).to(t, { socket: 1, duration: .2, ease: 'sine.out' }, .08)
      .to(t, { ry: Math.PI * 2, a: Math.PI * 2, duration: 1.2, ease: TURN }, .12)
      .to(t, { rx: .46, rz: -.12, duration: .5, ease: 'sine.inOut' }, .12).to(t, { rx: 0, rz: 0, duration: .66, ease: 'sine.inOut' }, .62)
    // square to the surface before it touches, then in, hard, with one small settle
      .to(t, { lift: 0, s: REST.s * .93, duration: HIT - 1.0, ease: IN }, 1.0)
      .to(t, { flat: 1, duration: .2, ease: 'sine.in' }, HIT - .2)
      .to(t, { s: REST.s, duration: .5, ease: 'back.out(2.6)' }, HIT)
      .to(t, { socket: 0, duration: .15, ease: 'sine.out' }, HIT - .03);
    return tl;
  }
  const api = {
    on: true, HIT, jump, state: t,
    // First appearance: the flat logo is simply there, then it moves.
    appear: () => gsap.timeline().to(t, { o: 1, duration: .5, ease: 'power1.out' }),
    rest() { Object.assign(t, REST); },
    dispose() { alive = false; gsap.ticker.remove(draw); scene.traverse((o) => o.geometry?.dispose()); scene.environment.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
  gsap.ticker.add(draw);
  return api;
}
