import type * as THREE from "three";

type Three = typeof THREE;
type Merge = (geos: THREE.BufferGeometry[]) => THREE.BufferGeometry | null;

/**
 * One cartoon sheep, built in code and shared by the hero flock and the herding game. A cloud of wool puffs,
 * a cream face with big glossy black eyes and a little nose, pink ears and four dark legs. It stands on y = 0
 * and faces +z.
 *
 * Each material gets one merged geometry, so a whole flock is four InstancedMeshes sharing one set of matrices.
 */

export const SHEEP_COLOURS = {
  wool: "#f1ebe1",
  face: "#efe4d8",
  ear: "#e9b2ab",
  leg: "#3b312c",
  eye: "#161312",
  shine: "#ffffff",
  glow: "#a259ff",
} as const;

/** Points on the sheep (local space) for labels to point at. */
export const SHEEP_ANCHORS = {
  head: [0, 1.12, 0.42],
  eye: [0.1, 0.86, 0.7],
  wool: [-0.52, 0.66, 0.02],
  legs: [0.2, 0.12, 0.26],
} as const;

// A tiny seeded random, so every sheep is built the same way.
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export type SheepParts = { wool: THREE.BufferGeometry; face: THREE.BufferGeometry; eye: THREE.BufferGeometry; pupil: THREE.BufferGeometry; hull: THREE.BufferGeometry };

export function buildSheepGeometry(T: Three, merge: Merge, detail: 0 | 1 = 1): SheepParts {
  const rand = rng(11);
  const m4 = new T.Matrix4();
  const q = new T.Quaternion();
  const e = new T.Euler();
  const v = new T.Vector3();
  const s = new T.Vector3();

  const tintOf = (hex: string) => new T.Color(hex);
  /** Ready a part for merging: non-indexed, no uv, transformed, with a vertex colour (a tint, times an optional shade by height). */
  const part = (geo: THREE.BufferGeometry, pos: [number, number, number], scale: [number, number, number], rot: [number, number, number] = [0, 0, 0], tint = "#ffffff", shade?: (y: number) => number) => {
    let g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute("uv");
    // Unit spheres and puffs: normals straight out from the centre, so they shade round.
    if (geo.type !== "CapsuleGeometry") {
      const p = g.attributes.position;
      const nrm = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).normalize();
        nrm[i * 3] = v.x;
        nrm[i * 3 + 1] = v.y;
        nrm[i * 3 + 2] = v.z;
      }
      g.setAttribute("normal", new T.BufferAttribute(nrm, 3));
    }
    e.set(...rot);
    q.setFromEuler(e);
    m4.compose(v.set(...pos), q, s.set(...scale));
    g = g.applyMatrix4(m4);
    const c = tintOf(tint);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const k = shade ? shade(g.attributes.position.getY(i)) : 1;
      col[i * 3] = c.r * k;
      col[i * 3 + 1] = c.g * k;
      col[i * 3 + 2] = c.b * k;
    }
    g.setAttribute("color", new T.BufferAttribute(col, 3));
    return g;
  };

  // Wool: a core plus round puffs spread over an ellipsoid. Lower wool is darker, like soft occlusion, so
  // sheep packed together still read one by one.
  const body = { c: [0, 0.64, -0.02] as const, r: [0.46, 0.36, 0.56] as const };
  const woolShade = (y: number) => 0.6 + 0.4 * Math.min(1, Math.max(0, (y - 0.28) / 0.66));
  const seg = detail ? 1 : 0.6;
  const sphere = (w: number, h: number) => new T.SphereGeometry(1, Math.max(8, Math.round(w * seg)), Math.max(6, Math.round(h * seg)));
  const puffs: THREE.BufferGeometry[] = [part(sphere(18, 12), [...body.c], [body.r[0] * 0.92, body.r[1] * 0.92, body.r[2] * 0.92], [0, 0, 0], "#ffffff", woolShade)];
  const N = detail ? 46 : 26;
  for (let i = 0; i < N; i++) {
    // Fibonacci sphere, skipping most of the belly.
    const y = 1 - ((i + 0.5) / N) * 2;
    if (y < -0.72) continue;
    const r = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    const pr = (detail ? 0.13 : 0.15) + rand() * 0.07;
    const p: [number, number, number] = [body.c[0] + Math.cos(th) * r * body.r[0], body.c[1] + y * body.r[1], body.c[2] + Math.sin(th) * r * body.r[2]];
    puffs.push(part(new T.IcosahedronGeometry(1, 1), p, [pr, pr * 0.92, pr], [rand() * 3, rand() * 3, 0], "#ffffff", woolShade));
  }
  // A tuft on the head.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pr = 0.07 + rand() * 0.03;
    puffs.push(part(new T.IcosahedronGeometry(1, 1), [Math.cos(a) * 0.09, 1.05 + rand() * 0.03, 0.43 + Math.sin(a) * 0.06], [pr, pr, pr]));
  }
  const wool = merge(puffs)!;

  // Face, ears, nose and legs: one material, coloured per part.
  const face = merge([
    part(sphere(24, 18), [0, 0.86, 0.5], [0.19, 0.24, 0.18], [-0.28, 0, 0], SHEEP_COLOURS.face),
    // Ears: small, flat and drooping a little.
    part(sphere(14, 10), [0.2, 0.92, 0.45], [0.1, 0.034, 0.058], [0, 0.25, -0.5], SHEEP_COLOURS.ear),
    part(sphere(14, 10), [-0.2, 0.92, 0.45], [0.1, 0.034, 0.058], [0, -0.25, 0.5], SHEEP_COLOURS.ear),
    part(sphere(12, 8), [0, 0.75, 0.665], [0.036, 0.022, 0.02], [0, 0, 0], SHEEP_COLOURS.ear),
    ...[
      [0.2, 0.25],
      [-0.2, 0.25],
      [0.2, -0.28],
      [-0.2, -0.28],
    ].map(([x, z]) => part(new T.CapsuleGeometry(0.055, 0.26, detail ? 4 : 2, detail ? 10 : 6), [x, 0.18, z], [1, 1, 1], [0, 0, 0], SHEEP_COLOURS.leg)),
  ])!;

  // Big glossy black eyes, each with a white glint.
  const eye = merge([part(sphere(16, 12), [0.08, 0.9, 0.635], [0.055, 0.068, 0.04]), part(sphere(16, 12), [-0.08, 0.9, 0.635], [0.055, 0.068, 0.04])])!;
  const pupil = merge([part(sphere(10, 8), [0.093, 0.92, 0.67], [0.017, 0.019, 0.01]), part(sphere(10, 8), [-0.067, 0.92, 0.67], [0.017, 0.019, 0.01])])!;

  // The outline shell: everything but the eyes, pushed out along its normals in the shader.
  const hull = merge([wool.clone(), face.clone()])!;

  return { wool, face, eye, pupil, hull };
}

/** The flock's materials. `lite` swaps the wool's soft sheen for a plain material, for big crowds. */
export function sheepMaterials(T: Three, lite = false) {
  return {
    wool: lite ? new T.MeshStandardMaterial({ color: SHEEP_COLOURS.wool, roughness: 0.95, vertexColors: true }) : new T.MeshPhysicalMaterial({ color: SHEEP_COLOURS.wool, roughness: 0.95, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new T.Color("#fff6ee"), vertexColors: true }),
    face: new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, vertexColors: true }),
    eye: new T.MeshStandardMaterial({ color: SHEEP_COLOURS.eye, roughness: 0.18 }),
    pupil: new T.MeshBasicMaterial({ color: SHEEP_COLOURS.shine }),
  };
}

/** A back-face shell pushed out along the normals: a cartoon outline. Raise `thickness` to draw it on. */
export function outlineMaterial(T: Three, colour: string = SHEEP_COLOURS.glow) {
  return new T.ShaderMaterial({
    uniforms: { thickness: { value: 0 }, color: { value: new T.Color(colour) }, opacity: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float thickness;
      void main() {
        vec3 p = position + normal * thickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float opacity;
      void main() { gl_FragColor = vec4(color, opacity); }`,
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    // Only outside the sheep itself (makeHeroSheep marks it in the stencil), so no seams show between puffs.
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: T.NotEqualStencilFunc,
  });
}

/** A soft round glow for a sprite: purple at the middle, clear at the edge. */
export function glowTexture(T: Three, colour: string = SHEEP_COLOURS.glow) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  const col = new T.Color(colour);
  const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
  g.addColorStop(0, `rgba(${rgb},0.9)`);
  g.addColorStop(0.35, `rgba(${rgb},0.45)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

/** One sheep as its own group (not instanced), with an outline shell and a glow, for the sheep that stands out. */
export function makeHeroSheep(T: Three, parts: SheepParts) {
  const mats = sheepMaterials(T);
  for (const m of Object.values(mats)) {
    m.stencilWrite = true;
    m.stencilRef = 1;
    m.stencilFunc = T.AlwaysStencilFunc;
    m.stencilZPass = T.ReplaceStencilOp;
  }
  const group = new T.Group();
  const body = new T.Group();
  group.add(body);
  body.add(new T.Mesh(parts.wool, mats.wool), new T.Mesh(parts.face, mats.face), new T.Mesh(parts.eye, mats.eye), new T.Mesh(parts.pupil, mats.pupil));
  const outline = outlineMaterial(T);
  const shell = new T.Mesh(parts.hull, outline);
  shell.visible = false;
  body.add(shell);
  const glowTex = glowTexture(T);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, depthWrite: false, transparent: true, opacity: 0 }));
  glow.position.set(0, 0.62, -0.1);
  glow.scale.setScalar(2.6);
  glow.visible = false;
  body.add(glow);
  return { group, body, mats, outline, shell, glow, glowTex };
}
