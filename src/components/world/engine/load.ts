import * as THREE from "three";
import hall from "./hall.json";

type Packed = { v: number; i: number; lo: number[]; hi: number[]; at: number; len: number; map?: string };
export type HallData = {
  chunks: (Packed & { map: "floor" | "near" | "shell" })[];
  movers: Record<string, Packed>;
  light: Record<string, number>;
  probes: number[][];
  env: { day: number; night: number };
};
export const HALL = hall as unknown as HallData;
const BASE = "/world";

/** The mirror image of pack() in blender/world/export.py. */
function unpack(all: Uint8Array, h: Packed): THREE.BufferGeometry {
  const { v, i } = h;
  let o = h.at;
  const u16 = (stride: number, out: Uint16Array, k: number) => {
    let a = 0;
    for (let j = 0; j < v; j++) {
      a = (a + (all[o + j] << 8) + all[o + v + j]) & 0xffff;
      out[j * stride + k] = a;
    }
    o += 2 * v;
  };
  const pos = new Uint16Array(v * 4);
  for (let k = 0; k < 3; k++) u16(4, pos, k);
  const nor = new Int8Array(v * 4);
  for (let k = 0; k < 3; k++) {
    let a = 0;
    for (let j = 0; j < v; j++) nor[j * 4 + k] = a = ((a + all[o + j]) << 24) >> 24;
    o += v;
  }
  const col = new Uint8Array(v * 4);
  const mat = new Uint8Array(v * 4);
  for (const out of [col, mat]) for (let k = 0; k < 4; k++, o += v) for (let j = 0; j < v; j++) out[j * 4 + k] = all[o + j];
  const luv = new Uint16Array(v * 2);
  for (let k = 0; k < 2; k++) u16(2, luv, k);
  const idx = v > 65535 ? new Uint32Array(i) : new Uint16Array(i);
  let a = 0;
  for (let j = 0; j < i; j++) {
    const z = all[o + j] | (all[o + i + j] << 8) | (all[o + 2 * i + j] << 16);
    a += (z >>> 1) ^ -(z & 1);
    idx[j] = a;
  }
  // back to metres: positions stay 16 bit on the GPU, the box goes into the mesh's own matrix... simpler as floats
  const p = new Float32Array(v * 3);
  for (let k = 0; k < 3; k++) {
    const lo = h.lo[k], s = Math.max(h.hi[k] - lo, 1e-6) / 65535;
    for (let j = 0; j < v; j++) p[j * 3 + k] = lo + pos[j * 4 + k] * s;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("aN", new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute("aC", new THREE.BufferAttribute(col, 4, true));
  g.setAttribute("aM", new THREE.BufferAttribute(mat, 4, true));
  g.setAttribute("aL", new THREE.BufferAttribute(luv, 2, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.boundingBox = new THREE.Box3(new THREE.Vector3(...(h.lo as [number, number, number])), new THREE.Vector3(...(h.hi as [number, number, number])));
  g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
  return g;
}

const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

export async function loadGeometry(signal: AbortSignal) {
  const res = await fetch(`${BASE}/hall.bin`, { signal });
  if (!res.ok || !res.body) throw new Error("hall.bin");
  const buf = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const all = new Uint8Array(buf);
  const chunks: { map: "floor" | "near" | "shell"; geo: THREE.BufferGeometry }[] = [];
  for (const c of HALL.chunks) {
    chunks.push({ map: c.map, geo: unpack(all, c) });
    await breathe(); // never hold the page up for more than a few milliseconds
  }
  const movers = Object.fromEntries(Object.entries(HALL.movers).map(([k, m]) => [k, unpack(all, m)]));
  return { chunks, movers };
}

type TexOpts = { flip?: boolean; repeat?: boolean; mips?: boolean; half?: boolean; srgb?: boolean; alpha?: boolean };

/** Decodes off the main thread. sRGB pictures come out linear when sampled. */
export async function loadTexture(name: string, signal: AbortSignal, { flip = false, repeat = false, mips = true, half = false, srgb = true, alpha = false }: TexOpts = {}) {
  const res = await fetch(name.startsWith("/") ? name : `${BASE}/${name}`, { signal });
  if (!res.ok) throw new Error(name);
  const blob = await res.blob();
  const opts: ImageBitmapOptions = { imageOrientation: flip ? "flipY" : "none", premultiplyAlpha: alpha ? "premultiply" : "none", colorSpaceConversion: "none" };
  let bmp = await createImageBitmap(blob, opts);
  if (half) {
    const small = await createImageBitmap(bmp, { resizeWidth: bmp.width >> 1, resizeHeight: bmp.height >> 1, resizeQuality: "high" });
    bmp.close();
    bmp = small;
  }
  const t = new THREE.Texture(bmp);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = mips;
  t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeat) t.anisotropy = 8;
  t.needsUpdate = true;
  t.onUpdate = () => bmp.close(); // the GPU has it now
  return t;
}
