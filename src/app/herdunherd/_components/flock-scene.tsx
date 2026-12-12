"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import type * as THREE from "three";
import { services, why } from "../_content/site";
import { connectHref } from "./paths";
import { MASCOT_READY } from "./transition-mask";

/**
 * The whole home page in one scroll: a 3D field of sheep, all identical but one.
 *
 * The sheep are CGI cut-outs (design/herdunherd-sheep/cutouts), rendered on a green screen and keyed
 * in the shader, standing as camera-facing cards in a real three.js field with grass, contact shadows
 * and haze. So the camera can truly move: it starts over one side of the flock, drifts across it while
 * the copy plays, finds the pink sheep deep in the crowd, then drops between the rows and lands face
 * to face with it. Every line of copy on the page plays over the scene.
 */

/** Scroll progress (0 to 1 through the section) where each piece of copy is on screen. */
type Beat = { key: string; from: number; to: number };
const WHY_AT = 0.15;
const WHY_STEP = 0.054;
const SVC_AT = 0.75;
const SVC_STEP = 0.04;
const BEATS: Beat[] = [
  { key: "hero", from: -1, to: 0.05 },
  { key: "cue", from: -1, to: 0.02 },
  { key: "feed", from: 0.07, to: 0.135 },
  ...why.map((_, i) => ({ key: `why-${i}`, from: WHY_AT + i * WHY_STEP, to: WHY_AT + i * WHY_STEP + 0.048 })),
  { key: "closer", from: 0.445, to: 0.53 },
  { key: "one", from: 0.585, to: 0.68 },
  { key: "make", from: 0.715, to: 2 },
  ...services.map((_, i) => ({ key: `svc-${i}`, from: SVC_AT + i * SVC_STEP, to: 2 })),
  { key: "talk", from: 0.93, to: 2 },
];

// The scene, in metres. A sheep is 1 tall. The pink one stands deep in the flock, off to the right.
const PINK = { x: 7.5, z: -14 };
const CREAM = "#faf6ef";
const CREAM_SRGB = [250 / 255, 246 / 255, 239 / 255] as const;
const WHITE = ["w1", "w2", "w3", "w4"] as const;

/** Camera stops: [progress, position, look-at]. The camera eases into each one, so copy can be read. */
type Key = [number, [number, number, number], [number, number, number]];
const KEYS: Key[] = [
  [0.0, [-13, 4.0, 13], [-10, 0.3, -8]],
  [0.14, [-9, 3.7, 11], [-5.5, 0.3, -9]],
  [0.3, [-3.5, 3.4, 9], [0.5, 0.3, -10]],
  [0.44, [1.5, 3.2, 7], [5.5, 0.4, -12]],
  [0.53, [4.8, 2.7, 3.5], [PINK.x, 0.5, PINK.z]],
  [0.63, [7.2, 1.9, -4], [PINK.x, 0.6, PINK.z]],
  [0.72, [PINK.x, 0.8, -10.8], [PINK.x, 0.62, PINK.z]],
  [1.0, [PINK.x, 0.78, -11.1], [PINK.x, 0.62, PINK.z]],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

const SPRITE_VERT = /* glsl */ `
  attribute vec3 offset;
  attribute float scale;
  attribute float shade;
  attribute float phase;
  uniform float uAspect;
  uniform float uTime;
  uniform float uBreathe;
  uniform vec2 uFog;
  varying vec2 vUv;
  varying float vShade;
  varying float vFog;
  varying float vNear;
  void main() {
    vUv = uv;
    vShade = shade;
    // Turn to face the camera about the vertical axis, so the sheep stay upright.
    vec2 d = cameraPosition.xz - offset.xz;
    float len = length(d);
    d = len > 1e-4 ? d / len : vec2(0.0, 1.0);
    vec3 right = vec3(d.y, 0.0, -d.x);
    float h = scale * (1.0 + uBreathe * 0.014 * sin(uTime * 1.7 + phase * 6.2832));
    vec3 p = offset + right * position.x * scale * uAspect + vec3(0.0, position.y * h, 0.0);
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vFog = smoothstep(uFog.x, uFog.y, -mv.z);
    // Sheep the camera passes right by melt away instead of clipping.
    vNear = smoothstep(0.4, 1.25, length(cameraPosition - offset - vec3(0.0, 0.5 * scale, 0.0)));
  }
`;

const SPRITE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uFogColor;
  varying vec2 vUv;
  varying float vShade;
  varying float vFog;
  varying float vNear;
  void main() {
    vec3 c = texture2D(uMap, vUv).rgb;
    // Green-screen key, then pull the green spill out of the wool's edges.
    float g = c.g - max(c.r, c.b);
    float a = (1.0 - smoothstep(0.05, 0.19, g)) * vNear;
    if (a < 0.02) discard;
    c.g = min(c.g, max(c.r, c.b) + 0.01);
    c *= vShade;
    gl_FragColor = vec4(mix(c, uFogColor, vFog), a);
  }
`;

const SHADOW_VERT = /* glsl */ `
  attribute vec3 offset;
  attribute float scale;
  uniform vec2 uFog;
  varying vec2 vUv;
  varying float vFog;
  void main() {
    vUv = uv;
    vec3 p = offset + vec3(position.x * 0.95, 0.004, position.y * 0.62 - 0.04) * scale;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vFog = smoothstep(uFog.x, uFog.y, -mv.z);
  }
`;

const SHADOW_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying float vFog;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float a = 0.42 * (1.0 - smoothstep(0.25, 1.0, r)) * (1.0 - vFog);
    gl_FragColor = vec4(0.13, 0.19, 0.08, a);
  }
`;

const GROUND_VERT = /* glsl */ `
  uniform vec2 uFog;
  varying vec3 vW;
  varying float vFog;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vec4 mv = viewMatrix * w;
    gl_Position = projectionMatrix * mv;
    vFog = smoothstep(uFog.x, uFog.y, -mv.z);
  }
`;

const GROUND_FRAG = /* glsl */ `
  uniform vec3 uFogColor;
  varying vec3 vW;
  varying float vFog;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec2 p = vW.xz;
    float n = noise(p * 0.18) * 0.5 + noise(p * 1.3) * 0.3 + noise(p * 7.0) * 0.2;
    vec3 c = mix(vec3(0.3, 0.4, 0.17), vec3(0.5, 0.58, 0.27), n);
    gl_FragColor = vec4(mix(c, uFogColor, vFog), 1.0);
  }
`;

export function FlockScene() {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current!;
    const el = host.current!;
    const ready = () => window.dispatchEvent(new Event(MASCOT_READY));
    const beats = BEATS.map((b) => ({ ...b, el: root.querySelector<HTMLElement>(`[data-beat="${b.key}"]`) }));
    const veils = {
      top: root.querySelector<HTMLElement>(".veil-top")!,
      low: root.querySelector<HTMLElement>(".veil-low")!,
      side: root.querySelector<HTMLElement>(".veil-side")!,
    };
    let disposed = false;
    let cleanup = () => {};

    const progress = () => {
      const r = root.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    // The copy and the veils behind it follow the scroll, with or without WebGL.
    const copy = (p: number) => {
      for (const b of beats) b.el?.classList.toggle("is-on", p >= b.from && p < b.to);
      veils.top.style.opacity = String(1 - span(p, 0.62, 0.7));
      veils.low.style.opacity = String(span(p, 0.13, 0.16) * (1 - span(p, 0.42, 0.45)));
      veils.side.style.opacity = String(span(p, 0.7, 0.76));
    };

    (async () => {
      const T = await import("three");
      if (disposed) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      } catch {
        root.classList.add("no-webgl");
        const onScroll = () => copy(progress());
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        cleanup = () => window.removeEventListener("scroll", onScroll);
        ready();
        return;
      }
      const small = window.matchMedia("(max-width: 760px)").matches;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
      renderer.setClearColor(CREAM);
      el.appendChild(renderer.domElement);

      const loader = new T.TextureLoader();
      const load = async (name: string) => {
        const tex = await loader.loadAsync(`/herdunherd/home/sheep/${name}.jpg`);
        // Left as raw sRGB on purpose: the shader keys and fogs in the colours as stored.
        tex.colorSpace = T.NoColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return tex;
      };
      let maps: THREE.Texture[];
      try {
        maps = await Promise.all([...WHITE, "p1"].map(load));
      } catch {
        root.classList.add("no-webgl");
        renderer.dispose();
        renderer.domElement.remove();
        ready();
        return;
      }
      if (disposed) {
        maps.forEach((t) => t.dispose());
        renderer.dispose();
        return;
      }

      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(30, 1, 0.1, 140);
      const fog = new T.Vector2(14, 58);
      const fogColor = new T.Vector3(...CREAM_SRGB);
      const time = { value: 0 };

      // Ground.
      const groundMat = new T.ShaderMaterial({
        vertexShader: GROUND_VERT,
        fragmentShader: GROUND_FRAG,
        uniforms: { uFog: { value: fog }, uFogColor: { value: fogColor } },
      });
      const ground = new T.Mesh(new T.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), groundMat);
      ground.position.z = -40;
      scene.add(ground);

      // Lay out the flock: staggered rows with a little jitter, and a small pocket in front of the pink
      // sheep for the camera to land in. Sheep it flies through on the way down melt away (vNear).
      let s = 11;
      const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      const halfW = small ? 18 : 26;
      const far = small ? -48 : -60;
      const groups: number[][] = WHITE.map(() => []);
      const all: number[] = [];
      // Packed like the reference: wool touching wool, a little uneven so it never reads as a grid.
      for (let row = 0, z0 = 10; z0 > far; row++, z0 -= 0.64) {
        for (let x0 = -halfW + (row % 2) * 0.42; x0 < halfW; x0 += 0.84) {
          const x = x0 + (rnd() - 0.5) * 0.34;
          const z = z0 + (rnd() - 0.5) * 0.24;
          const dx = x - PINK.x;
          const dz = z - PINK.z;
          if (Math.hypot(dx, dz) < 0.62) continue;
          if (Math.abs(dx) < 0.95 && z > PINK.z + 0.4 && z < -10.4) continue;
          const sc = 0.9 + rnd() * 0.2;
          const v = Math.floor(rnd() * WHITE.length);
          groups[v].push(x, z, sc, 0.9 + rnd() * 0.1, rnd());
          all.push(x, z, sc);
        }
      }

      const quad = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
      const makeSprites = (data: number[], map: THREE.Texture) => {
        const n = data.length / 5;
        const geo = new T.InstancedBufferGeometry();
        geo.index = quad.index;
        geo.setAttribute("position", quad.getAttribute("position"));
        geo.setAttribute("uv", quad.getAttribute("uv"));
        const off = new Float32Array(n * 3);
        const scl = new Float32Array(n);
        const shd = new Float32Array(n);
        const phs = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          off.set([data[i * 5], 0, data[i * 5 + 1]], i * 3);
          scl[i] = data[i * 5 + 2];
          shd[i] = data[i * 5 + 3];
          phs[i] = data[i * 5 + 4];
        }
        geo.setAttribute("offset", new T.InstancedBufferAttribute(off, 3));
        geo.setAttribute("scale", new T.InstancedBufferAttribute(scl, 1));
        geo.setAttribute("shade", new T.InstancedBufferAttribute(shd, 1));
        geo.setAttribute("phase", new T.InstancedBufferAttribute(phs, 1));
        geo.instanceCount = n;
        const img = map.image as { width: number; height: number };
        const mat = new T.ShaderMaterial({
          vertexShader: SPRITE_VERT,
          fragmentShader: SPRITE_FRAG,
          uniforms: {
            uMap: { value: map },
            uAspect: { value: img.width / img.height },
            uTime: time,
            uBreathe: { value: still ? 0 : 1 },
            uFog: { value: fog },
            uFogColor: { value: fogColor },
          },
        });
        mat.alphaToCoverage = true;
        const mesh = new T.Mesh(geo, mat);
        mesh.frustumCulled = false;
        mesh.renderOrder = 2;
        return mesh;
      };

      // Soft contact shadows, one per sheep.
      const shadowGeo = new T.InstancedBufferGeometry();
      shadowGeo.index = quad.index;
      shadowGeo.setAttribute("position", new T.PlaneGeometry(1, 1).getAttribute("position"));
      shadowGeo.setAttribute("uv", quad.getAttribute("uv"));
      all.push(PINK.x, PINK.z, 1.04);
      const n = all.length / 3;
      const sOff = new Float32Array(n * 3);
      const sScl = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        sOff.set([all[i * 3], 0, all[i * 3 + 1]], i * 3);
        sScl[i] = all[i * 3 + 2];
      }
      shadowGeo.setAttribute("offset", new T.InstancedBufferAttribute(sOff, 3));
      shadowGeo.setAttribute("scale", new T.InstancedBufferAttribute(sScl, 1));
      shadowGeo.instanceCount = n;
      const shadowMat = new T.ShaderMaterial({
        vertexShader: SHADOW_VERT,
        fragmentShader: SHADOW_FRAG,
        uniforms: { uFog: { value: fog } },
        transparent: true,
        depthWrite: false,
      });
      const shadows = new T.Mesh(shadowGeo, shadowMat);
      shadows.frustumCulled = false;
      shadows.renderOrder = 1;
      scene.add(shadows);

      const flock = groups.map((g, v) => makeSprites(g, maps[v]));
      const pink = makeSprites([PINK.x, PINK.z, 1.04, 1, 0.37], maps[4]);
      [...flock, pink].forEach((m) => scene.add(m));

      // The camera path: Catmull-Rom curves through the stops, eased into each stop.
      const posCurve = new T.CatmullRomCurve3(KEYS.map((k) => new T.Vector3(...k[1])), false, "centripetal");
      const lookCurve = new T.CatmullRomCurve3(KEYS.map((k) => new T.Vector3(...k[2])), false, "centripetal");
      const along = (p: number) => {
        let i = 0;
        while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
        const t = smooth(span(p, KEYS[i][0], KEYS[i + 1][0]));
        return (i + t) / (KEYS.length - 1);
      };
      const camPos = posCurve.getPoint(0);
      const camLook = lookCurve.getPoint(0);
      const goalPos = camPos.clone();
      const goalLook = camLook.clone();
      const pointer = new T.Vector2();
      const sway = new T.Vector2();

      let W = 0;
      let H = 0;
      const resize = () => {
        W = el.clientWidth;
        H = el.clientHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.fov = W / H < 0.8 ? 46 : 30;
        camera.updateProjectionMatrix();
      };
      resize();

      let raf = 0;
      let last = performance.now();
      let visible = true;
      const frame = (now: number) => {
        raf = visible ? requestAnimationFrame(frame) : 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time.value = now / 1000;
        const p = progress();
        copy(p);

        const u = along(p);
        posCurve.getPoint(u, goalPos);
        lookCurve.getPoint(u, goalLook);
        const k = 1 - Math.exp(-dt * 7);
        camPos.lerp(goalPos, k);
        camLook.lerp(goalLook, k);
        sway.lerp(pointer, 1 - Math.exp(-dt * 3));
        camera.position.copy(camPos);
        // A little give toward the pointer, less once we're face to face.
        const give = still ? 0 : 0.35 * (1 - 0.7 * span(p, 0.62, 0.72));
        camera.lookAt(camLook.x + sway.x * give, camLook.y - sway.y * give * 0.5, camLook.z);

        // Slide the frame (a lens shift, so perspective is untouched). On phones the flock rides up to
        // fill the tall screen; once we land, the pink sheep moves clear of the copy: beside it on wide
        // screens, above it on phones.
        const land = smooth(span(p, 0.7, 0.78));
        if (W / H < 0.8) camera.setViewOffset(W, H, 0, H * (0.16 + 0.15 * land), W, H);
        else camera.setViewOffset(W, H, -W * 0.19 * land, 0, W, H);

        renderer.render(scene, camera);
      };

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(root);
      const onPointer = (e: PointerEvent) => pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("resize", resize);

      // Compile and draw once before the loader lifts, so the first frame is already there.
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      await renderer.compileAsync(scene, camera).catch(() => null);
      if (disposed) return;
      frame(performance.now());
      ready();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("resize", resize);
        [...flock, pink, shadows, ground].forEach((m) => {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        });
        quad.dispose();
        maps.forEach((t) => t.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <section ref={section} className="scene" aria-labelledby="hu-hero">
      <div className="scene-stage">
        <div ref={host} className="scene-canvas" data-mascot aria-hidden="true" />
        <Image src="/herdunherd/home/flock.jpg" alt="" fill sizes="100vw" className="scene-fallback" />
        <div className="veil veil-top" aria-hidden="true" />
        <div className="veil veil-low" aria-hidden="true" />
        <div className="veil veil-side" aria-hidden="true" />

        <div className="beat at-top is-on" data-beat="hero">
          <h1 id="hu-hero" className="mk">
            <span>A creative studio for a post-slop world.</span>
          </h1>
          <p className="mk sub">
            <span>Everyone&apos;s making the same thing now.</span>
          </p>
        </div>
        <div className="beat at-foot is-on" data-beat="cue" aria-hidden="true">
          <p className="mk mono cue">
            <span>Scroll to find the one</span>
          </p>
        </div>

        <div className="beat at-top" data-beat="feed">
          <h2 className="mk">
            <span>The feed is full of sheep.</span>
          </h2>
          <p className="mk sub">
            <span>AI made content cheap, so now it all looks the same. Here&apos;s why ours doesn&apos;t.</span>
          </p>
        </div>

        <h2 className="sr-only">Why it matters</h2>
        {why.map((w, i) => (
          <div key={w.name} className="beat at-card" data-beat={`why-${i}`}>
            <p className="mk mono kicker">
              <span>
                Why it matters · {String(i + 1).padStart(2, "0")}/{String(why.length).padStart(2, "0")}
              </span>
            </p>
            <h3 className="mk">
              <span>{w.name}</span>
            </h3>
            <p className="mk line">
              <span>{w.line}</span>
            </p>
          </div>
        ))}

        <div className="beat at-top" data-beat="closer">
          <p className="mk big">
            <span>Look closer.</span>
          </p>
        </div>
        <div className="beat at-top" data-beat="one">
          <p className="mk big">
            <span>There&apos;s always one.</span>
          </p>
        </div>

        <div className="beat at-side" data-beat="make">
          <p className="mk mono kicker">
            <span>What we do</span>
          </p>
          <h2 className="mk">
            <span>We make that one.</span>
          </h2>
          <ol className="svc-list">
            {services.map((sv, i) => (
              <li key={sv.n} className="beat-item" data-beat={`svc-${i}`} style={{ "--k": i } as CSSProperties}>
                <span className="mk">
                  <span>
                    <b>{sv.title}</b>
                    <em>{sv.short}</em>
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className="beat-item" data-beat="talk">
            <span className="mk">
              <Link href={connectHref} className="talk-link">
                Talk to us →
              </Link>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
