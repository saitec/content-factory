/**
 * The light round the elephant, drawn on a 2D canvas laid over the film: glowing tubes of light and
 * bokeh specks placed in 3D, seen through a camera that makes the same move as the film (behind the head,
 * round the side, then back to the full figure).
 *
 * Depth of field is faked the way a lens would do it: anything at the elephant's distance is sharp, things
 * nearer or further are softer, bigger in their glow and dimmer. The blurred looks are drawn once into
 * sprites at a few blur levels, so each frame is only image draws and works the same in every browser.
 */

type V3 = [number, number, number];
type Tube = { c: V3; dir: V3; len: number; r: number; spin: number; phase: number };
type Speck = { p: V3; s: number; tw: number; drift: number };

/** Blur levels for the tubes and specks, sharpest first. */
const LEVELS = [0, 4, 10, 20, 34];
const FOCUS = 4.4;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** The colours of the light in each world: "r,g,b" for the core, the glow round it and the bloom. */
/** haze: how strongly the big out-of-focus lights show. */
type Palette = { core: string; mid: string; bloom: string; add: boolean; haze: number };
const PALETTES: Record<string, Palette> = {
  // White-hot tubes with a red bloom, added onto the red studio.
  red: { core: "255,248,244", mid: "255,170,160", bloom: "255,70,60", add: true, haze: 1 },
  // Pink neon on black.
  black: { core: "255,240,248", mid: "255,140,200", bloom: "232,62,156", add: true, haze: 0.9 },
  // Light can't be added to white, so here the tubes are solid pink.
  white: { core: "232,62,156", mid: "238,110,178", bloom: "244,150,200", add: false, haze: 0.4 },
};

/** A tube sprite: a bright core with a soft bloom, blurred by `blur` px. Drawn horizontally. */
function tubeSprite(blur: number, pal: Palette) {
  const core = 10;
  const pad = 26 + blur * 2.2;
  const w = 220 + pad * 2;
  const h = core + pad * 2;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.lineCap = "round";
  const line = (width: number, style: string, shadow: number, shadowColor: string) => {
    g.save();
    if (blur) g.filter = `blur(${blur}px)`;
    g.shadowBlur = shadow;
    g.shadowColor = shadowColor;
    g.strokeStyle = style;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(pad, h / 2);
    g.lineTo(w - pad, h / 2);
    g.stroke();
    g.restore();
  };
  line(core * 2.6, `rgba(${pal.bloom},0.22)`, 26, `rgba(${pal.bloom},0.9)`);
  line(core * 1.5, `rgba(${pal.mid},0.55)`, 12, `rgba(${pal.mid},0.9)`);
  line(core, `rgba(${pal.core},1)`, 4, `rgba(${pal.core},1)`);
  // filter blur is missing in some browsers; a wider, softer glow stands in for it there.
  if (blur && !("filter" in g)) line(core * (1 + blur / 6), `rgba(${pal.mid},${0.4 / (1 + blur / 8)})`, blur * 2, `rgba(${pal.bloom},0.8)`);
  return { c, pad, core };
}

/** A bokeh disc: soft at the centre with a slightly brighter rim, like an out-of-focus highlight. */
function speckSprite(blur: number, pal: Palette) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = size / 2;
  if (blur < 6) {
    const grd = g.createRadialGradient(r, r, 0, r, r, r);
    grd.addColorStop(0, `rgba(${pal.core},1)`);
    grd.addColorStop(0.18, `rgba(${pal.mid},0.9)`);
    grd.addColorStop(0.45, `rgba(${pal.bloom},0.25)`);
    grd.addColorStop(1, `rgba(${pal.bloom},0)`);
    g.fillStyle = grd;
  } else {
    const grd = g.createRadialGradient(r, r, 0, r, r, r * 0.9);
    grd.addColorStop(0, `rgba(${pal.mid},0.32)`);
    grd.addColorStop(0.78, `rgba(${pal.mid},0.42)`);
    grd.addColorStop(0.9, `rgba(${pal.mid},0.55)`);
    grd.addColorStop(1, `rgba(${pal.bloom},0)`);
    g.fillStyle = grd;
  }
  g.beginPath();
  g.arc(r, r, r, 0, Math.PI * 2);
  g.fill();
  return c;
}

export type Lights = {
  resize(w: number, h: number, dpr: number): void;
  /**
   * filmT is how far through the film we are (0 to 1), t the clock in seconds, lit how far the lights are up,
   * shiftX how far the elephant has slid from the centre, in pixels: the lights go with it.
   */
  draw(filmT: number, t: number, lit: number, look: [number, number], shiftX: number): void;
  /** Switch the light to another world's colours. */
  world(name: string): void;
};

export function createLights(canvas: HTMLCanvasElement, still: boolean): Lights {
  const g = canvas.getContext("2d")!;
  // Sprites are made the first time a world is shown.
  const made = new Map<string, { tubes: ReturnType<typeof tubeSprite>[]; specks: HTMLCanvasElement[]; add: boolean; haze: number }>();
  const sprites = (name: string) => {
    const pal = PALETTES[name] ?? PALETTES.red;
    if (!made.has(name)) made.set(name, { tubes: LEVELS.map((b) => tubeSprite(b, pal)), specks: LEVELS.map((b) => speckSprite(b, pal)), add: pal.add, haze: pal.haze });
    return made.get(name)!;
  };
  let { tubes, specks, add, haze } = sprites("red");
  const rnd = rng(11);

  // Tubes sit on a loose shell round the elephant, at varied heights and angles. Two come close to the
  // camera at points in the move, so they sweep past large and soft, as on hape.
  const TUBES: Tube[] = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2 + rnd() * 0.5;
    const r = i < 2 ? 3.4 + rnd() * 0.4 : 1.7 + rnd() * 1.6;
    const tilt = -1.1 + rnd() * 2.2;
    const yaw = rnd() * Math.PI;
    return {
      c: [Math.cos(a) * r, -1.1 + rnd() * 2.1, Math.sin(a) * r],
      dir: [Math.cos(tilt) * Math.cos(yaw), Math.sin(tilt), Math.cos(tilt) * Math.sin(yaw)],
      len: 0.45 + rnd() * 0.9,
      r: 0.022 + rnd() * 0.02,
      spin: (rnd() - 0.5) * 0.25,
      phase: rnd() * 6.28,
    };
  });
  const SPECKS: Speck[] = Array.from({ length: 120 }, () => ({
    p: [(rnd() - 0.5) * 11, (rnd() - 0.5) * 5.5, (rnd() - 0.5) * 11],
    s: 0.012 + rnd() * 0.03,
    tw: rnd() * 6.28,
    drift: 0.02 + rnd() * 0.05,
  }));

  let W = 0;
  let H = 0;
  const resize = (w: number, h: number, dpr: number) => {
    W = w;
    H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  /** The film's camera: starts behind the head, swings half a circle to the front, then pulls back. */
  const camera = (f: number) => {
    const swing = clamp(f / 0.78);
    const ease = swing * swing * (3 - 2 * swing);
    const yaw = Math.PI * (1 - ease) + 0.12;
    const back = clamp((f - 0.62) / 0.38);
    const dist = 3.1 + back * back * 2.6;
    return { yaw, dist, lift: -0.35 + back * 0.35 };
  };

  const blurFor = (z: number) => clamp(Math.abs(z - FOCUS) / 3.2) * (LEVELS.length - 1);

  const draw = (filmT: number, t: number, lit: number, look: [number, number], shiftX: number) => {
    g.clearRect(0, 0, W, H);
    if (!W) return;
    const cam = camera(filmT);
    const cos = Math.cos(cam.yaw + look[0] * 0.05);
    const sin = Math.sin(cam.yaw + look[0] * 0.05);
    const f = Math.max(W, H * 1.2) * 0.62;
    const cx = W / 2 + shiftX;
    // On a phone the elephant fills most of the width, so the column kept clear of lights is wider there.
    const wide = W <= 760 ? (add ? 0.16 : 0.3) : 0;
    const cy = H * 0.46 + look[1] * 6;
    const view = (p: V3) => {
      const x = p[0] * cos - p[2] * sin;
      const z = p[0] * sin + p[2] * cos + cam.dist;
      return [x, p[1] + cam.lift, z] as V3;
    };
    const screen = (v: V3) => ({ x: cx + (v[0] * f) / v[2], y: cy + (v[1] * f) / v[2], k: f / v[2] });

    // Gather everything, then draw back to front so near, soft lights sit over far, sharp ones.
    const items: { z: number; fn: () => void }[] = [];

    for (const s of SPECKS) {
      const drift = still ? 0 : t * s.drift;
      const y = (((s.p[1] + 2.75 - drift) % 5.5) + 5.5) % 5.5 - 2.75;
      const p: V3 = [s.p[0], y, s.p[2]];
      const v = view(p);
      if (v[2] < 0.25) continue;
      const q = screen(v);
      const lvl = Math.round(blurFor(v[2]));
      const near = v[2] < FOCUS ? 1 + (FOCUS - v[2]) * 0.9 : 1;
      const size = Math.min(46, Math.max(2, s.s * q.k * 2.2 * near));
      const tw = 0.55 + 0.45 * Math.sin(t * 1.2 + s.tw);
      // Over the elephant a speck reads as a mark on it: big soft ones stay off it, small sharp ones go faint.
      const off = clamp((Math.abs(q.x - cx) / W - 0.1 - wide) / 0.1);
      const a = (0.35 + 0.65 * lit) * tw * (lvl > 2 ? 0.32 * haze : 0.9) * (add ? (lvl > 2 ? off : 0.4 + 0.6 * off) : off);
      if (q.x < -size || q.x > W + size || q.y < -size || q.y > H + size) continue;
      items.push({
        z: v[2],
        fn: () => {
          g.globalAlpha = a;
          g.drawImage(specks[lvl], q.x - size, q.y - size, size * 2, size * 2);
        },
      });
    }

    for (const tb of TUBES) {
      const ang = still ? 0 : t * tb.spin + Math.sin(t * 0.3 + tb.phase) * 0.08;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const d: V3 = [tb.dir[0] * ca - tb.dir[2] * sa, tb.dir[1], tb.dir[0] * sa + tb.dir[2] * ca];
      const bob = still ? 0 : Math.sin(t * 0.45 + tb.phase) * 0.05;
      const h = tb.len / 2;
      const a = view([tb.c[0] - d[0] * h, tb.c[1] - d[1] * h + bob, tb.c[2] - d[2] * h]);
      const b = view([tb.c[0] + d[0] * h, tb.c[1] + d[1] * h + bob, tb.c[2] + d[2] * h]);
      if (a[2] < 0.3 || b[2] < 0.3) continue;
      const A = screen(a);
      const B = screen(b);
      const z = (a[2] + b[2]) / 2;
      // Tubes at or behind the elephant keep out of the column it stands in, so they read as behind it.
      // Tubes well in front of it may cross, large and soft, as if passing the lens.
      const midX = Math.abs((A.x + B.x) / 2 - cx) / W;
      const inFront = z < FOCUS - 1.2;
      const column = clamp((midX - 0.13 - wide) / 0.1);
      const clear = inFront && !wide ? 0.4 + 0.6 * column : column;
      if (clear <= 0) continue;
      const lvl = Math.round(blurFor(z));
      const sp = tubes[lvl];
      const thick = Math.max(2.2, tb.r * ((A.k + B.k) / 2) * 2);
      const scale = thick / sp.core;
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const alpha = (0.4 + 0.6 * lit) * clear * (lvl >= 3 ? 0.6 * haze : lvl === 2 ? 0.5 + 0.5 * haze : 1);
      items.push({
        z,
        fn: () => {
          g.save();
          g.translate((A.x + B.x) / 2, (A.y + B.y) / 2);
          g.rotate(Math.atan2(B.y - A.y, B.x - A.x));
          g.globalAlpha = alpha;
          // Three slices: the rounded ends keep their shape, the middle stretches to the length.
          const sw = sp.c.width;
          const sh = sp.c.height;
          const cap = sp.pad + 8;
          const capW = cap * scale;
          const dh = sh * scale;
          const mid = Math.max(0, len - 16 * scale);
          const x0 = -len / 2 - sp.pad * scale;
          g.drawImage(sp.c, 0, 0, cap, sh, x0, -dh / 2, capW, dh);
          g.drawImage(sp.c, cap, 0, sw - cap * 2, sh, x0 + capW, -dh / 2, mid, dh);
          g.drawImage(sp.c, sw - cap, 0, cap, sh, x0 + capW + mid, -dh / 2, capW, dh);
          g.restore();
        },
      });
    }

    items.sort((p, q) => q.z - p.z);
    g.globalCompositeOperation = add ? "lighter" : "source-over";
    for (const it of items) it.fn();
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };

  const world = (name: string) => void ({ tubes, specks, add, haze } = sprites(name));

  return { resize, draw, world };
}
