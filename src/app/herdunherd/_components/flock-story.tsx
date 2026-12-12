"use client";

import type * as THREE from "three";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { BASE } from "./paths";
import { MASCOT_READY } from "./transition-mask";
import { SHEEP_ANCHORS, SHEEP_COLOURS, buildSheepGeometry, makeHeroSheep, sheepMaterials } from "./sheep";

/**
 * The home page's opening: one long scroll through a 3D flock, drawn in three.js.
 *
 *  0.00  The whole flock fills the screen, every sheep at full size. Sheep near the pointer turn to look at it.
 *  0.10  One sheep gets a purple outline, then a glow. The rest go a little grey.
 *  0.30  It hops out of the flock and lands in front, and the camera drops to its eye level.
 *  0.46  The camera circles it while four labels point at what makes it different.
 *  0.88  It turns to face you for the closing line.
 *
 * The text is plain DOM over the canvas: beats switch on and off with the scroll, and the current label is
 * pinned to its point on the sheep each frame.
 */

type Beat = { id: string; from: number; to: number };
const BEATS: Beat[] = [
  { id: "hero", from: -1, to: 0.1 },
  { id: "spot", from: 0.13, to: 0.29 },
  { id: "pop", from: 0.36, to: 0.46 },
  { id: "spec", from: 0.47, to: 0.87 },
  { id: "outro", from: 0.89, to: 2 },
];

type Callout = { key: keyof typeof SHEEP_ANCHORS; kicker: string; title: string; body: string; side: "l" | "r" };
const CALLOUTS: Callout[] = [
  {
    key: "head",
    kicker: "01 Memory",
    title: "It remembers your brand.",
    body: "Every post, rule and reference you've made lives in one brand memory. It learns every week, so week ten is sharper than week one.",
    side: "r",
  },
  {
    key: "eye",
    kicker: "02 Feed read",
    title: "It watches the herd.",
    body: "We keep a running read of everything your category posts. If the herd is already doing it, we're not.",
    side: "r",
  },
  {
    key: "wool",
    kicker: "03 Hybrid shoots",
    title: "Real craft, then AI.",
    body: "Real sets, real crews, real people. Then AI and mixed media on top, only where they earn a place.",
    side: "l",
  },
  {
    key: "legs",
    kicker: "04 Pace",
    title: "It ships every week.",
    body: "Brand films, reels, campaigns and stills. Every format, every week, and none of it slop.",
    side: "l",
  },
];
const SPEC = { from: 0.47, to: 0.87 };

// The scene, in metres. The flock's front row is at FRONT; the sheep that stands out starts at START and lands at LAND.
const FRONT = 3.6;
const FAR = -22;
const START = { x: 0.45, z: 1.3 };
const LAND = { x: 0, z: 4.7 };
const CREAM = "#faf6ef";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function FlockStory() {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current;
    const el = host.current;
    if (!root || !el) return;
    let disposed = false;
    let cleanup = () => {};
    const ready = () => window.dispatchEvent(new Event(MASCOT_READY));

    (async () => {
      const [T, { mergeGeometries }, { RoomEnvironment }] = await Promise.all([
        import("three"),
        import("three/addons/utils/BufferGeometryUtils.js"),
        import("three/addons/environments/RoomEnvironment.js"),
      ]);
      if (disposed) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new T.WebGLRenderer({ antialias: true, stencil: true, powerPreference: "high-performance" });
      } catch {
        root.classList.add("no-webgl");
        ready();
        return;
      }
      const small = window.matchMedia("(max-width: 760px)").matches;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
      renderer.setPixelRatio(dpr);
      renderer.outputColorSpace = T.SRGBColorSpace;
      // No tone mapping: the fog and the clear colour then match the page's cream exactly.
      renderer.toneMapping = T.NoToneMapping;
      renderer.setClearColor(CREAM);
      el.appendChild(renderer.domElement);

      const scene = new T.Scene();
      const fog = new T.Fog(CREAM, 14, 44);
      scene.fog = fog;
      const pmrem = new T.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.3;
      scene.add(new T.HemisphereLight("#fffaf0", "#9a8d78", 0.45));
      const sun = new T.DirectionalLight("#fff2dc", 2);
      sun.position.set(-6, 7, 5);
      scene.add(sun);

      const camera = new T.PerspectiveCamera(40, 1, 0.1, 80);

      // The flock: four instanced meshes (wool, face, eyes, pupils) sharing one set of matrices.
      const lite = buildSheepGeometry(T, mergeGeometries, 0);
      const mats = sheepMaterials(T, true);
      const MAX = small ? 520 : 1000;
      const wool = new T.InstancedMesh(lite.wool, mats.wool, MAX);
      wool.instanceMatrix.setUsage(T.DynamicDrawUsage);
      const parts = [wool, ...[lite.face, lite.eye, lite.pupil].map((g, i) => new T.InstancedMesh(g, [mats.face, mats.eye, mats.pupil][i], MAX))];
      parts.forEach((m) => {
        m.instanceMatrix = wool.instanceMatrix;
        m.frustumCulled = false;
        scene.add(m);
      });

      const px = new Float32Array(MAX);
      const pz = new Float32Array(MAX);
      const base = new Float32Array(MAX);
      const yaw = new Float32Array(MAX);
      const scl = new Float32Array(MAX);
      const seed = new Float32Array(MAX);
      let count = 0;
      let builtFor = 0;

      /** Fill the view with sheep: rows from the front to the fog, each as wide as the camera sees at that depth. */
      const layFlock = (aspect: number, fov: number, camZ: number) => {
        let s = 7;
        const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
        const tanH = Math.tan(T.MathUtils.degToRad(fov / 2)) * aspect;
        const col = new T.Color();
        count = 0;
        for (let row = 0; count < MAX; row++) {
          const z0 = FRONT - row * 0.9;
          if (z0 < FAR) break;
          const hw = (camZ - z0) * tanH + 1.4;
          for (let x0 = -hw + (row % 2) * 0.52; x0 <= hw && count < MAX; x0 += 1.04) {
            const x = x0 + (rnd() - 0.5) * 0.3;
            const z = z0 + (rnd() - 0.5) * 0.3;
            if (Math.hypot(x - START.x, z - START.z) < 0.85) continue;
            px[count] = x;
            pz[count] = z;
            base[count] = yaw[count] = (rnd() - 0.5) * 0.7;
            scl[count] = 0.9 + rnd() * 0.18;
            seed[count] = rnd();
            wool.setColorAt(count, col.setScalar(0.9 + rnd() * 0.1));
            count++;
          }
        }
        parts.forEach((m) => (m.count = count));
        if (wool.instanceColor) wool.instanceColor.needsUpdate = true;
        builtFor = aspect;
      };

      // The one that stands out: full detail, its own materials, an outline shell and a glow.
      const full = buildSheepGeometry(T, mergeGeometries, 1);
      const hero = makeHeroSheep(T, full);
      scene.add(hero.group);
      const glowLight = new T.PointLight(SHEEP_COLOURS.glow, 0, 3.2, 1.6);
      glowLight.position.set(0, 0.9, 0.3);
      hero.group.add(glowLight);
      const greyWool = new T.Color(SHEEP_COLOURS.wool).multiplyScalar(0.86);
      const whiteWool = new T.Color(SHEEP_COLOURS.wool);

      // Camera stops.
      const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
      const wide = { pos: v3(0, 3.4, 7.6), look: v3(0, 0.2, -1.5) };
      const near = { pos: v3(0.4, 3.5, 5.9), look: v3(START.x, 0.5, START.z) };
      const centre = v3(LAND.x, 0.62, LAND.z);
      let R = 3.4;
      const orbit = (th: number, pos: THREE.Vector3) => pos.set(centre.x + Math.sin(th) * R, 1.12, centre.z + Math.cos(th) * R);
      const end = { pos: v3(0, 1.5, LAND.z + 4.8), look: v3(0, 1.75, LAND.z - 1) };
      const camPos = v3(0, 0, 0);
      const camLook = v3(0, 0, 0);
      const tmpA = v3(0, 0, 0);
      const tmpB = v3(0, 0, 0);
      const placeCamera = (p: number) => {
        if (p < 0.1) {
          camPos.copy(wide.pos);
          camLook.copy(wide.look);
        } else if (p < 0.3) {
          const t = ease(span(p, 0.1, 0.27));
          camPos.lerpVectors(wide.pos, near.pos, t);
          camLook.lerpVectors(wide.look, near.look, t);
        } else if (p < SPEC.from) {
          const t = ease(span(p, 0.3, SPEC.from));
          camPos.lerpVectors(near.pos, orbit(-0.5, tmpA), t);
          camLook.lerpVectors(near.look, centre, t);
        } else if (p < SPEC.to) {
          orbit(lerp(-0.5, 0.5, span(p, SPEC.from, SPEC.to)), camPos);
          camLook.copy(centre);
        } else {
          const t = ease(span(p, SPEC.to, 0.97));
          camPos.lerpVectors(orbit(0.5, tmpB), end.pos, t);
          camLook.lerpVectors(centre, end.look, t);
        }
        camera.position.copy(camPos);
        camera.lookAt(camLook);
      };

      let fovNow = 40;
      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        const aspect = w / h;
        fovNow = aspect < 0.8 ? 58 : aspect < 1.2 ? 48 : 40;
        R = aspect < 0.8 ? 4.6 : 3.4;
        // Tall screens: look further down, so the flock fills the frame instead of the sky.
        const tall = aspect < 0.8;
        wide.pos.set(0, tall ? 5.6 : 3.4, 7.6);
        wide.look.set(0, tall ? -0.6 : 0.2, tall ? -0.5 : -1.5);
        near.pos.set(0.4, tall ? 4.4 : 3.5, tall ? 6.4 : 5.9);
        camera.aspect = aspect;
        camera.fov = fovNow;
        camera.updateProjectionMatrix();
        if (Math.abs(aspect - builtFor) > 0.15) layFlock(aspect, fovNow, wide.pos.z);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // Pointer, as a point on the ground. The flock turns to look at it.
      const ray = new T.Raycaster();
      const ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
      const ndc = new T.Vector2();
      const aim = v3(0, 0, 0);
      let pointerAt = -1;
      const onPointer = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        if (e.clientY < b.top || e.clientY > b.bottom) return;
        ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(ground, aim)) pointerAt = performance.now();
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      // DOM: beats and labels.
      const beats = BEATS.map((b) => ({ ...b, el: root.querySelector<HTMLElement>(`[data-beat="${b.id}"]`) }));
      const labels = CALLOUTS.map((c) => ({ ...c, el: root.querySelector<HTMLElement>(`[data-callout="${c.key}"]`), anchor: v3(SHEEP_ANCHORS[c.key][0], SHEEP_ANCHORS[c.key][1], SHEEP_ANCHORS[c.key][2]) }));
      const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
      const projected = v3(0, 0, 0);

      const dummy = new T.Object3D();
      const clock = new T.Clock();
      let shown = 0;
      let raf = 0;
      let first = true;
      let visible = true;

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      });
      io.observe(root);

      // If frames run slow for a couple of seconds, draw at a lower resolution.
      let slow = 0;
      let lastT = performance.now();
      const watchSpeed = () => {
        const now = performance.now();
        const dt = now - lastT;
        lastT = now;
        if (dt > 100) return; // a tab switch or a hitch, not the steady rate
        slow = dt > 26 ? slow + 1 : Math.max(0, slow - 2);
        if (slow > 120 && dpr > 1) {
          dpr = Math.max(1, dpr - 0.25);
          renderer.setPixelRatio(dpr);
          resize();
          slow = 0;
        }
      };

      function frame() {
        raf = 0;
        if (!visible && !first) return;
        watchSpeed();
        const t = clock.getElapsedTime();
        const r = root!.getBoundingClientRect();
        const target = clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
        shown = reduce ? target : shown + (target - shown) * 0.14;
        const p = Math.abs(target - shown) < 0.0005 ? target : shown;

        placeCamera(p);

        // The flock: breathing, the odd hop, heads turning to the pointer while the whole flock is in view.
        const looking = performance.now() - pointerAt < 2500 && p < 0.25;
        for (let i = 0; i < count; i++) {
          let want = base[i];
          if (looking) {
            const dx = aim.x - px[i];
            const dz = aim.z - pz[i];
            const d = Math.hypot(dx, dz);
            if (d < 4.5) want = lerp(Math.atan2(dx, dz), base[i], d / 4.5);
          }
          yaw[i] += (want - yaw[i]) * (reduce ? 1 : 0.06);
          const hopP = reduce ? 1 : (t * 0.14 + seed[i] * 7) % 1;
          const hop = hopP < 0.035 ? Math.sin((hopP / 0.035) * Math.PI) * 0.14 : 0;
          const breath = reduce ? 1 : 1 + Math.sin(t * 1.7 + seed[i] * 20) * 0.018;
          dummy.position.set(px[i], hop, pz[i]);
          dummy.rotation.set(0, yaw[i], 0);
          dummy.scale.set(scl[i], scl[i] * breath, scl[i]);
          dummy.updateMatrix();
          wool.setMatrixAt(i, dummy.matrix);
        }
        wool.instanceMatrix.needsUpdate = true;

        // The one: outline, glow, the hop out, then turning with the camera.
        const draw = ease(span(p, 0.1, 0.19));
        const glow = ease(span(p, 0.14, 0.26));
        const jump = span(p, 0.3, 0.42);
        const j = ease(jump);
        const g = hero.group;
        g.position.set(lerp(START.x, LAND.x, j), Math.sin(jump * Math.PI) * 1.5, lerp(START.z, LAND.z, j));
        const squash = 1 - Math.sin(span(p, 0.27, 0.3) * Math.PI) * 0.1 - Math.sin(span(p, 0.42, 0.45) * Math.PI) * 0.12;
        const breath = reduce ? 1 : 1 + Math.sin(t * 1.7) * 0.02;
        hero.body.scale.set(1 / Math.sqrt(squash), squash * breath, 1 / Math.sqrt(squash));
        const face = Math.atan2(camPos.x - g.position.x, camPos.z - g.position.z);
        g.rotation.y = p < 0.3 ? lerp(-0.15, face, glow * 0.6) : lerp(face * 0.6, face * 0.85, span(p, SPEC.from, SPEC.to)) + j * Math.PI * 2 * (1 - span(p, 0.42, 0.43));
        if (p > SPEC.to && !reduce) g.position.y += Math.abs(Math.sin(t * 3.2)) * 0.09 * span(p, SPEC.to, 0.93);
        hero.outline.uniforms.thickness.value = draw * lerp(0.045, 0.022, span(p, 0.3, SPEC.from));
        hero.outline.uniforms.opacity.value = Math.min(1, draw * 1.5);
        hero.shell.visible = draw > 0.001;
        hero.glow.visible = glow > 0.001;
        (hero.glow.material as THREE.SpriteMaterial).opacity = glow * 0.85;
        hero.glow.scale.setScalar(2.4 + Math.sin(t * 2.2) * 0.12 * glow);
        hero.mats.wool.emissive.set(SHEEP_COLOURS.glow);
        hero.mats.wool.emissiveIntensity = glow * 0.12;
        glowLight.intensity = glow * 5;
        mats.wool.color.lerpColors(whiteWool, greyWool, glow);

        // Fog closes in behind it once it's out front, so it reads on its own.
        const close = ease(span(p, 0.3, SPEC.from)) * (1 - ease(span(p, SPEC.to, 0.98)) * 0.5);
        fog.near = lerp(14, 3.4, close);
        fog.far = lerp(44, 13, close);

        renderer.render(scene, camera);

        // Text: switch beats on and off, and pin the current label to its point on the sheep.
        for (const b of beats) b.el?.classList.toggle("is-on", p >= b.from && p < b.to);
        const k = Math.min(CALLOUTS.length - 1, Math.floor(span(p, SPEC.from, SPEC.to) * CALLOUTS.length));
        const inSpec = p >= SPEC.from && p < SPEC.to;
        steps.forEach((s, i) => {
          s.classList.toggle("is-on", inSpec && i === k);
          s.classList.toggle("is-done", inSpec && i < k);
        });
        const W = el!.clientWidth;
        const H = el!.clientHeight;
        g.updateMatrixWorld();
        labels.forEach((l, i) => {
          if (!l.el) return;
          const on = inSpec && i === k;
          l.el.classList.toggle("is-on", on);
          if (!on) return;
          projected.copy(l.anchor).applyMatrix4(hero.body.matrixWorld).project(camera);
          const x = (projected.x * 0.5 + 0.5) * W;
          const y = (-projected.y * 0.5 + 0.5) * H;
          l.el.style.setProperty("--x", `${x.toFixed(1)}px`);
          l.el.style.setProperty("--y", `${y.toFixed(1)}px`);
        });

        if (first) {
          first = false;
          ready();
        }
        raf = requestAnimationFrame(frame);
      }

      await renderer.compileAsync(scene, camera).catch(() => null);
      if (!disposed) frame();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointer);
        [lite, full].forEach((ps) => Object.values(ps).forEach((geo) => geo.dispose()));
        [...Object.values(mats), ...Object.values(hero.mats), hero.outline, hero.glow.material].forEach((m) => m.dispose());
        hero.glowTex.dispose();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
      if (disposed) cleanup();
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <section ref={section} className="story" aria-labelledby="hu-hero">
      <div className="story-stage">
        <div ref={host} className="story-canvas" data-mascot aria-hidden="true" />

        <div className="beat beat-hero is-on" data-beat="hero">
          <h1 id="hu-hero" className="mk">
            <span>A creative studio for a post-slop world.</span>
          </h1>
          <p className="cue mono mk">
            <span>Scroll to find the one</span>
          </p>
        </div>

        <div className="beat beat-mid" data-beat="spot">
          <p className="mk">
            <span>It takes a little to stand out from the world.</span>
          </p>
        </div>

        <div className="beat beat-mid" data-beat="pop">
          <p className="mk">
            <span>Step out of line. Get noticed.</span>
          </p>
        </div>

        <div className="beat beat-spec" data-beat="spec">
          <p className="mono mk">
            <span>Why this one stands out</span>
          </p>
          <ol>
            {CALLOUTS.map((c) => (
              <li key={c.key} data-step className="mono">
                {c.kicker}
              </li>
            ))}
          </ol>
        </div>

        {CALLOUTS.map((c) => (
          <div key={c.key} className={`callout side-${c.side}`} data-callout={c.key}>
            <i className="dot" aria-hidden="true" />
            <i className="wire" aria-hidden="true" />
            <div className="card-note">
              <span className="mono">{c.kicker}</span>
              <h2>{c.title}</h2>
              <p>{c.body}</p>
            </div>
          </div>
        ))}

        <div className="beat beat-outro" data-beat="outro">
          <h2 className="mk">
            <span>We&rsquo;re the best for a reason.</span>
          </h2>
          <p className="mk">
            <span>
              We make the content nobody else in your feed is making. Brand films, production, hybrid shoots and mixed
              media, all with taste. Different on purpose. Eternally.
            </span>
          </p>
          <p className="mk">
            <span>
              <Link href={`${BASE}/connect`} className="talk-link">
                Talk to us →
              </Link>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
