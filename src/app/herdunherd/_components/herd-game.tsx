"use client";

import type * as THREE from "three";
import { useEffect, useRef, useState } from "react";
import { SHEEP_COLOURS, buildSheepGeometry, makeHeroSheep, sheepMaterials } from "./sheep";

/**
 * Herd the sheep: a small three.js game. Your pointer is the sheepdog; sheep step away from it, keep near each
 * other and wander. Push all eleven white ones through the gap into the pen. The purple one never stays in.
 * It only runs while it is on screen.
 */

const HERD = 11;
const R = 0.34; // a sheep's radius, for fences and for each other

type Wall = { axis: "x" | "z"; at: number; from: number; to: number; gap?: [number, number] };
type Layout = { hx: number; hz: number; pen: { x0: number; x1: number; z0: number; z1: number }; walls: Wall[]; exit: { x: number; z: number } };

/** The field and pen, landscape (pen on the right, gate on its left side) or portrait (pen at the top, gate below). */
function layoutFor(aspect: number): Layout {
  if (aspect >= 1) {
    const hx = 7.2;
    const hz = 4.2;
    const pen = { x0: 2.6, x1: 6.4, z0: -3.4, z1: 0.6 };
    return {
      hx,
      hz,
      pen,
      exit: { x: pen.x0 - 1.4, z: -1.4 },
      walls: [
        { axis: "x", at: pen.x0, from: pen.z0, to: pen.z1, gap: [-2.6, -0.2] },
        { axis: "x", at: pen.x1, from: pen.z0, to: pen.z1 },
        { axis: "z", at: pen.z0, from: pen.x0, to: pen.x1 },
        { axis: "z", at: pen.z1, from: pen.x0, to: pen.x1 },
      ],
    };
  }
  const hx = 3.6;
  const hz = 6.4;
  const pen = { x0: -2.1, x1: 2.1, z0: -5.8, z1: -2.4 };
  return {
    hx,
    hz,
    pen,
    exit: { x: 0, z: pen.z1 + 1.4 },
    walls: [
      { axis: "z", at: pen.z1, from: pen.x0, to: pen.x1, gap: [-0.9, 0.9] },
      { axis: "z", at: pen.z0, from: pen.x0, to: pen.x1 },
      { axis: "x", at: pen.x0, from: pen.z0, to: pen.z1 },
      { axis: "x", at: pen.x1, from: pen.z0, to: pen.z1 },
    ],
  };
}

type Sheep = { x: number; z: number; vx: number; vz: number; yaw: number; hop: number; odd: boolean; seed: number };

export function HerdGame() {
  const host = useRef<HTMLDivElement>(null);
  const resetRef = useRef<() => void>(() => {});
  const [inPen, setInPen] = useState(0);
  const won = inPen >= HERD;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const [T, { mergeGeometries }] = await Promise.all([import("three"), import("three/addons/utils/BufferGeometryUtils.js")]);
      if (disposed) return;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new T.WebGLRenderer({ antialias: true, stencil: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      el.appendChild(renderer.domElement);

      const scene = new T.Scene();
      scene.background = new T.Color("#cfe0a8");
      scene.add(new T.HemisphereLight("#fffbea", "#8fae5e", 1.2));
      const sun = new T.DirectionalLight("#fff1d6", 2);
      sun.position.set(-5, 12, 6);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
      sun.shadow.radius = 4;
      scene.add(sun);
      const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);

      const groundMat = new T.MeshStandardMaterial({ color: "#b9d38a", roughness: 1 });
      const ground = new T.Mesh(new T.PlaneGeometry(60, 60), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      // Grass tufts and a few pink flowers, scattered once.
      const tuftGeo = new T.ConeGeometry(0.05, 0.22, 4);
      tuftGeo.translate(0, 0.11, 0);
      const tuftMat = new T.MeshStandardMaterial({ color: "#8db35a", roughness: 1 });
      const tufts = new T.InstancedMesh(tuftGeo, tuftMat, 1400);
      const flowerGeo = new T.SphereGeometry(0.06, 8, 6);
      flowerGeo.translate(0, 0.08, 0);
      const flowerMat = new T.MeshStandardMaterial({ color: "#f07cbd", roughness: 0.6 });
      const flowers = new T.InstancedMesh(flowerGeo, flowerMat, 90);
      const d = new T.Object3D();
      let s = 3;
      const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      for (let i = 0; i < tufts.count; i++) {
        d.position.set((rnd() - 0.5) * 22, 0, (rnd() - 0.5) * 18);
        d.rotation.set((rnd() - 0.5) * 0.4, rnd() * 6, (rnd() - 0.5) * 0.4);
        d.scale.setScalar(0.6 + rnd());
        d.updateMatrix();
        tufts.setMatrixAt(i, d.matrix);
      }
      for (let i = 0; i < flowers.count; i++) {
        d.position.set((rnd() - 0.5) * 20, 0, (rnd() - 0.5) * 16);
        d.rotation.set(0, 0, 0);
        d.scale.setScalar(0.7 + rnd() * 0.6);
        d.updateMatrix();
        flowers.setMatrixAt(i, d.matrix);
      }
      scene.add(tufts, flowers);

      // The pen: cream posts and rails, rebuilt when the layout flips.
      const fence = new T.Group();
      scene.add(fence);
      const postGeo = new T.CylinderGeometry(0.07, 0.08, 0.7, 8);
      postGeo.translate(0, 0.35, 0);
      const fenceMat = new T.MeshStandardMaterial({ color: "#f3ead8", roughness: 0.8 });
      const gateMat = new T.MeshStandardMaterial({ color: "#e83e9c", roughness: 0.6 });
      const buildFence = (L: Layout) => {
        fence.children.forEach((c) => (c as THREE.Mesh).geometry !== postGeo && (c as THREE.Mesh).geometry.dispose());
        fence.clear();
        for (const w of L.walls) {
          const runs: [number, number][] = w.gap ? [[w.from, w.gap[0]], [w.gap[1], w.to]] : [[w.from, w.to]];
          for (const [a, b] of runs) {
            const len = b - a;
            const n = Math.max(1, Math.round(len / 0.8));
            for (let i = 0; i <= n; i++) {
              const t = a + (len * i) / n;
              const gatePost = w.gap && (t === w.gap[0] || t === w.gap[1]);
              const post = new T.Mesh(postGeo, gatePost ? gateMat : fenceMat);
              post.castShadow = true;
              post.position.set(w.axis === "x" ? w.at : t, 0, w.axis === "x" ? t : w.at);
              fence.add(post);
            }
            for (const y of [0.28, 0.56]) {
              const rail = new T.Mesh(new T.BoxGeometry(w.axis === "z" ? len : 0.05, 0.07, w.axis === "x" ? len : 0.05), fenceMat);
              rail.castShadow = true;
              rail.position.set(w.axis === "x" ? w.at : (a + b) / 2, y, w.axis === "x" ? (a + b) / 2 : w.at);
              fence.add(rail);
            }
          }
        }
      };

      // The herd: eleven white sheep instanced, and the purple one on its own.
      const geo = buildSheepGeometry(T, mergeGeometries, 1);
      const mats = sheepMaterials(T);
      const wool = new T.InstancedMesh(geo.wool, mats.wool, HERD);
      const meshes = [wool, ...[geo.face, geo.eye, geo.pupil].map((g, i) => new T.InstancedMesh(g, [mats.face, mats.eye, mats.pupil][i], HERD))];
      meshes.forEach((m) => {
        m.instanceMatrix = wool.instanceMatrix;
        m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        m.castShadow = true;
        m.frustumCulled = false;
        scene.add(m);
      });
      const odd = makeHeroSheep(T, geo);
      odd.outline.uniforms.thickness.value = 0.03;
      odd.shell.visible = odd.glow.visible = true;
      (odd.glow.material as THREE.SpriteMaterial).opacity = 0.75;
      odd.mats.wool.emissive.set(SHEEP_COLOURS.glow);
      odd.mats.wool.emissiveIntensity = 0.12;
      odd.body.children.forEach((c) => (c.castShadow = c.type === "Mesh"));
      scene.add(odd.group);

      // The dog: a pink ring that follows the pointer.
      const dog = new T.Mesh(new T.RingGeometry(0.32, 0.42, 40), new T.MeshBasicMaterial({ color: "#e83e9c", transparent: true, opacity: 0.9 }));
      dog.rotation.x = -Math.PI / 2;
      dog.position.y = 0.02;
      dog.visible = false;
      scene.add(dog);

      let L = layoutFor(1.6);
      const herd: Sheep[] = Array.from({ length: HERD + 1 }, (_, i) => ({ x: 0, z: 0, vx: 0, vz: 0, yaw: 0, hop: 0, odd: i === HERD, seed: rnd() }));
      const scatter = () => {
        for (const h of herd) {
          // Start them away from the pen: the left of the field in landscape, the bottom in portrait.
          if (L.hx > L.hz) {
            h.x = -L.hx + 1 + rnd() * (L.hx - 1);
            h.z = (rnd() - 0.5) * (L.hz * 2 - 2);
          } else {
            h.x = (rnd() - 0.5) * (L.hx * 2 - 1.6);
            h.z = 0.4 + rnd() * (L.hz - 1.4);
          }
          h.vx = h.vz = 0;
          h.yaw = rnd() * Math.PI * 2;
        }
      };
      resetRef.current = () => {
        scatter();
        setInPen(0);
      };

      const fit = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        const aspect = w / h;
        const next = layoutFor(aspect);
        const flipped = (next.hx > next.hz) !== (L.hx > L.hz);
        L = next;
        buildFence(L);
        if (flipped || !fitted) scatter();
        camera.aspect = aspect;
        // Far enough back that the whole field fits, seen from up and a little in front.
        const halfV = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
        const dist = Math.max((L.hz + 0.8) / halfV, (L.hx + 0.6) / (halfV * aspect)) * 0.95;
        camera.position.set(0, dist * 0.86, dist * 0.52);
        camera.lookAt(0, 0, 0.3);
        camera.updateProjectionMatrix();
        fitted = true;
      };
      let fitted = false;
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      fit();

      // Pointer → a point on the ground.
      const ray = new T.Raycaster();
      const plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
      const ndc = new T.Vector2();
      const hit = new T.Vector3();
      let dogOn = false;
      const move = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(plane, hit)) {
          dogOn = true;
          dog.visible = true;
          dog.position.x = hit.x;
          dog.position.z = hit.z;
        }
      };
      const leave = () => {
        dogOn = false;
        dog.visible = false;
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerdown", move);
      el.addEventListener("pointerleave", leave);
      const up = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") leave();
      };
      el.addEventListener("pointerup", up);

      const inside = (h: Sheep) => h.x > L.pen.x0 && h.x < L.pen.x1 && h.z > L.pen.z0 && h.z < L.pen.z1;
      const fences = (h: Sheep, px: number, pz: number) => {
        for (const w of L.walls) {
          const [along, prev] = w.axis === "x" ? [h.z, px] : [h.x, pz];
          if (along < w.from - R || along > w.to + R) continue;
          if (w.gap && along > w.gap[0] + R * 0.6 && along < w.gap[1] - R * 0.6) continue;
          const cur = w.axis === "x" ? h.x : h.z;
          let fixed = cur;
          if (prev <= w.at && cur > w.at - R) fixed = w.at - R;
          else if (prev >= w.at && cur < w.at + R) fixed = w.at + R;
          if (fixed === cur) continue;
          if (w.axis === "x") {
            h.x = fixed;
            h.vx *= -0.2;
          } else {
            h.z = fixed;
            h.vz *= -0.2;
          }
        }
        h.x = Math.max(-L.hx, Math.min(L.hx, h.x));
        h.z = Math.max(-L.hz, Math.min(L.hz, h.z));
      };

      const dummy = new T.Object3D();
      const clock = new T.Clock();
      let raf = 0;
      let visible = false;
      let last = -1;
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) {
          clock.getDelta();
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(el);

      function frame() {
        raf = 0;
        if (!visible) return;
        const dt = Math.min(clock.getDelta(), 1 / 30);
        const t = clock.elapsedTime;
        let cx = 0;
        let cz = 0;
        for (const h of herd) {
          cx += h.x;
          cz += h.z;
        }
        cx /= herd.length;
        cz /= herd.length;
        const pcx = (L.pen.x0 + L.pen.x1) / 2;
        const pcz = (L.pen.z0 + L.pen.z1) / 2;
        let count = 0;

        herd.forEach((h, i) => {
          let fx = 0;
          let fz = 0;
          const penned = inside(h);
          if (dogOn) {
            const dx = h.x - dog.position.x;
            const dz = h.z - dog.position.z;
            const dd = Math.hypot(dx, dz) || 1;
            if (dd < 2.8) {
              const k = ((2.8 - dd) / 2.8) * 14;
              fx += (dx / dd) * k;
              fz += (dz / dd) * k;
            }
          }
          for (const o of herd) {
            if (o === h) continue;
            const dx = h.x - o.x;
            const dz = h.z - o.z;
            const dd = Math.hypot(dx, dz) || 1;
            if (dd < 1.15) {
              fx += (dx / dd) * (1.15 - dd) * 26;
              fz += (dz / dd) * (1.15 - dd) * 26;
            }
          }
          if (penned && !h.odd) {
            // Once in, they settle and drift to the middle.
            fx += (pcx - h.x) * 0.6;
            fz += (pcz - h.z) * 0.6;
          } else {
            fx += (cx - h.x) * 0.12;
            fz += (cz - h.z) * 0.12;
            fx += Math.sin(t * 0.7 + h.seed * 40) * 0.6;
            fz += Math.cos(t * 0.6 + h.seed * 30) * 0.6;
          }
          if (h.odd && penned) {
            // The purple one heads for the gate and out.
            fx += (L.exit.x - h.x) * 3;
            fz += (L.exit.z - h.z) * 3;
          }
          h.vx = (h.vx + fx * dt) * Math.pow(0.12, dt);
          h.vz = (h.vz + fz * dt) * Math.pow(0.12, dt);
          const sp = Math.hypot(h.vx, h.vz);
          const cap = h.odd && penned ? 3 : 2.6;
          if (sp > cap) {
            h.vx *= cap / sp;
            h.vz *= cap / sp;
          }
          const px = h.x;
          const pz = h.z;
          h.x += h.vx * dt;
          h.z += h.vz * dt;
          // No two sheep in the same spot: nudge apart any pair that overlaps.
          for (const o of herd) {
            if (o === h) continue;
            const dx = h.x - o.x;
            const dz = h.z - o.z;
            const dd = Math.hypot(dx, dz) || 0.001;
            if (dd < 0.9) {
              const push = (0.9 - dd) / 2;
              h.x += (dx / dd) * push;
              h.z += (dz / dd) * push;
              o.x -= (dx / dd) * push;
              o.z -= (dz / dd) * push;
            }
          }
          fences(h, px, pz);
          if (sp > 0.12) {
            const want = Math.atan2(h.vx, h.vz);
            let dy = want - h.yaw;
            dy = Math.atan2(Math.sin(dy), Math.cos(dy));
            h.yaw += dy * Math.min(1, dt * 6);
          }
          h.hop += sp * dt * 9;
          const y = Math.abs(Math.sin(h.hop)) * 0.09 * Math.min(1, sp / 1.2);
          if (h.odd) {
            odd.group.position.set(h.x, y, h.z);
            odd.group.rotation.y = h.yaw;
          } else {
            if (inside(h)) count++;
            dummy.position.set(h.x, y, h.z);
            dummy.rotation.set(0, h.yaw, 0);
            dummy.updateMatrix();
            wool.setMatrixAt(i, dummy.matrix);
          }
        });
        wool.instanceMatrix.needsUpdate = true;
        odd.glow.scale.setScalar(2.2 + Math.sin(t * 2.4) * 0.15);
        dog.scale.setScalar(1 + Math.sin(t * 6) * 0.06);
        if (count !== last) setInPen((last = count));

        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      }

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerdown", move);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("pointerup", up);
        Object.values(geo).forEach((g) => g.dispose());
        [...Object.values(mats), ...Object.values(odd.mats), odd.outline, odd.glow.material, groundMat, tuftMat, flowerMat, fenceMat, gateMat, dog.material].forEach((m) => m.dispose());
        [tuftGeo, flowerGeo, postGeo, ground.geometry, dog.geometry].forEach((g) => g.dispose());
        fence.children.forEach((c) => (c as THREE.Mesh).geometry !== postGeo && (c as THREE.Mesh).geometry.dispose());
        odd.glowTex.dispose();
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
    <div className="herd-game">
      <div ref={host} className="herd-field" role="img" aria-label="A field with twelve sheep and a pen. Move your pointer to herd them in." />
      <div className="herd-hud mono" aria-live="polite">
        <span>
          In the pen: {Math.min(inPen, HERD)} / {HERD}
        </span>
        <span className="hint">{won ? "All in. Except the one that matters." : "One of them won't go."}</span>
        <button type="button" onClick={() => resetRef.current()}>
          Herd again
        </button>
      </div>
    </div>
  );
}
