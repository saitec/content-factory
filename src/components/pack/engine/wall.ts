import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { type Film, disc, r2 } from "./film";
import { type Uniforms, stuff } from "./stuff";

/** The workshop wall, photographed once with the lens wide open. The page hangs the picture behind the bench. */
export async function drawWall(r: T.WebGLRenderer, film: Film, u: Uniforms) {
  const s = new T.Scene(), rnd = ((n) => () => (n = (n * 16807) % 2147483647) / 2147483647)(99), c = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  const mesh = (g: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number, ry = 0, rz = 0) => {
    const o = new T.Mesh(g, mat);
    o.position.set(x, y, z);
    o.rotation.set(0, ry, rz);
    o.castShadow = o.receiveShadow = true;
    s.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number) => new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.12), old = (k: string, more = {}) => stuff(u, "paint", k, { lit: 0, scale: 0.8, ...more });
  // ---- bricks, each its own block
  const bw = 0.46, bh = 0.15, rows = 28, cols = 26, bricks = new T.InstancedMesh(new RoundedBoxGeometry(bw - 0.03, bh - 0.026, 0.2, 3, 0.022), stuff(u, "rubber", 0xffffff, { lit: 0, scale: 2 }), rows * cols);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    e.set((rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.03);
    m.compose(new T.Vector3((x - cols / 2 + (y % 2) * 0.5 + (rnd() - 0.5) * 0.02) * bw, y * bh - 0.3, -0.1 + rnd() * 0.045), q.setFromEuler(e), new T.Vector3(1 - rnd() * 0.05, 1 - rnd() * 0.08, 1));
    bricks.setMatrixAt(y * cols + x, m);
    bricks.setColorAt(y * cols + x, c.set(["#a4502f", "#8d4128", "#b8623c", "#70382a", "#94573e"][Math.floor(rnd() * 5)]).multiplyScalar(0.75 + rnd() * 0.4));
  }
  bricks.castShadow = bricks.receiveShadow = true;
  bricks.frustumCulled = false;
  s.add(bricks);
  mesh(new T.PlaneGeometry(14, 6), stuff(u, "felt", 0x4b4038, { lit: 0 }), 0, 1.5, -0.045);
  // ---- two shelves and what has collected on them
  const plank = stuff(u, "wood", 0x6b4224, { lit: 0, grain: [0.4, 4, 4] });
  for (const [x, y, w] of [[-2.1, 0.5, 3.3], [-2.1, 1.16, 3.3], [2.9, 0.4, 1.7]]) {
    mesh(box(w, 0.06, 0.42), plank, x, y, 0.24);
    for (const k of [-0.42, 0.42]) mesh(box(0.04, 0.2, 0.3), old("#22201d"), x + k * w, y - 0.12, 0.17);
  }
  const lathe = (p: [number, number][]) => new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), 40), jar = lathe([[0.001, 0], [0.1, 0], [0.11, 0.02], [0.11, 0.24], [0.08, 0.29], [0.08, 0.33], [0.001, 0.33]]), spool = lathe([[0.001, 0], [0.12, 0], [0.12, 0.03], [0.1, 0.05], [0.1, 0.24], [0.12, 0.26], [0.12, 0.29], [0.001, 0.29]]);
  const tones = ["#c8482f", "#1d7a70", "#d79a2b", "#d8cdb8", "#5a4a8c", "#2f3e46", "#b7c40f"];
  let x = -3.6;
  while (x < -0.6) {
    const k = rnd(), y = 0.53;
    if (k < 0.35) mesh(spool, stuff(u, "felt", tones[Math.floor(rnd() * 7)], { lit: 0 }), x, y, 0.24 + rnd() * 0.08);
    else if (k < 0.65) mesh(jar, stuff(u, "plastic", tones[Math.floor(rnd() * 7)], { lit: 0, clearcoat: 1 }), x, y, 0.24);
    else mesh(box(0.1 + rnd() * 0.16, 0.2 + rnd() * 0.24, 0.26), old(tones[Math.floor(rnd() * 7)]), x, y + 0.16, 0.22, (rnd() - 0.5) * 0.3);
    x += 0.24 + rnd() * 0.18;
  }
  for (x = -3.55; x < -0.6; x += 0.1 + rnd() * 0.09) {
    const h = 0.3 + rnd() * 0.18;
    if (rnd() < 0.8) mesh(box(0.05 + rnd() * 0.06, h, 0.27), old(tones[Math.floor(rnd() * 7)]), x, 1.19 + h / 2, 0.22, 0, rnd() < 0.15 ? 0.16 : 0);
  }
  // an old set on the short shelf, left on
  mesh(box(0.72, 0.56, 0.46), old("#2b2a27"), 2.45, 0.72, 0.24, -0.16);
  mesh(box(0.5, 0.42, 0.03), new T.MeshBasicMaterial({ color: new T.Color(0.26, 0.6, 0.62) }), 2.4, 0.74, 0.48, -0.16);
  mesh(jar, stuff(u, "metal", 0x9a7a48, { lit: 0, metalness: 0.9 }), 3.2, 0.43, 0.26);
  // ---- the sign: a factory in one bent tube
  const line = [[0, 0], [0, 0.42], [0.26, 0.66], [0.26, 0.42], [0.52, 0.66], [0.52, 0.42], [0.78, 0.66], [0.78, 0.42], [0.86, 0.42], [0.9, 1.0], [1.04, 1.0], [1.08, 0]].map(([a, b]) => new T.Vector3(a * 0.85 + 0.86, b * 0.85 + 0.58, 0.2)), tube = new T.CurvePath<T.Vector3>();
  [...line, line[0]].slice(1).forEach((p, i) => tube.add(new T.LineCurve3(line[i], p)));
  const neon = new T.MeshBasicMaterial({ color: new T.Color(3.6, 4.6, 0.5) });
  for (let i = 0; i < line.length; i++) {
    const a = line[i], b = line[(i + 1) % line.length], d = b.clone().sub(a), o = new T.Mesh(new T.CapsuleGeometry(0.021, d.length(), 4, 10), neon);
    o.position.copy(a).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    s.add(o);
  }
  // ---- a tin lamp over it all
  mesh(lathe([[0.03, 0.2], [0.06, 0.18], [0.09, 0.1], [0.3, 0], [0.31, 0.004], [0.1, 0.12], [0.03, 0.22]]), old("#28352f", { side: T.DoubleSide }), -0.3, 1.42, 0.5);
  mesh(new T.SphereGeometry(0.075, 20, 14), new T.MeshBasicMaterial({ color: new T.Color(8, 4.6, 1.7) }), -0.3, 1.43, 0.5);
  mesh(new T.CylinderGeometry(0.012, 0.012, 1.4, 8), old("#1b1a18"), -0.3, 2.3, 0.5);

  const pool = [new T.SpotLight(0xff8a44, 24, 0, 0.62, 0.9), new T.SpotLight(0xffa55a, 15, 0, 0.8, 1)], sky = new T.DirectionalLight(0xffffff, 1), near = [0, 1, 2].map(() => new T.PointLight(0xc9ff20, 0.5));
  for (const l of [...pool, sky]) {
    l.castShadow = true;
    l.shadow.mapSize.setScalar(2048);
    l.shadow.bias = -0.0006;
    s.add(l, l.target);
  }
  Object.assign(sky.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 0.1, far: 30 });
  s.add(...near);
  const cam = new T.PerspectiveCamera(14.2, 8 / 3, 0.1, 40), eye = new T.Vector3(0, 0.8, 6.6), P = cam.projectionMatrix.elements;
  cam.updateProjectionMatrix();
  const p0 = P[0], p5 = P[5], w = 2048, h = 768, focus = 3.6, ap = 0.055;
  r.setPixelRatio(1);
  r.setSize(w, h, false);
  film.resize(w, h);
  u.uRes.value.set(w, h);
  s.environment = null;
  for (let i = 0; i < 200; i++) {
    const [lx, ly] = disc(r2(i, 0.3, 0.7));
    cam.position.set(eye.x + lx * ap, eye.y + ly * ap, eye.z);
    P[8] = (-p0 * lx * ap) / focus;
    P[9] = (-p5 * ly * ap) / focus;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const [a, b] = disc(r2(i, 0.1, 0.9));
    pool[0].position.set(1.5 + a * 0.22, 2.9, 1.0 + b * 0.22);
    pool[0].target.position.set(1.5, 0.2, 0);
    pool[1].position.set(-0.3 + a * 0.1, 1.36, 0.5 + b * 0.1);
    pool[1].target.position.set(-0.4, -0.6, 0.1);
    near.forEach((l, k) => l.position.copy(line[(i * 5 + k * 4) % line.length]).setZ(0.34));
    const [g, f] = r2(i, 0.4, 0.2), z = g, ww = Math.sqrt(1 - z * z);
    sky.position.set(ww * Math.cos(f * 6.283) * 12, ww * Math.sin(f * 6.283) * 12 + 1.4, z * 12 + 0.5);
    sky.target.position.set(0, 1.4, 0);
    sky.color.setRGB(0.028, 0.03, 0.038);
    sky.intensity = 6.283;
    for (const l of [...pool, sky]) l.target.updateMatrixWorld();
    film.expose(s, cam);
    if (i % 4 === 3) {
      r.getContext().finish();
      await new Promise((f) => setTimeout(f));
    }
  }
  film.raw();
}
