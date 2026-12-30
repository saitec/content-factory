// The Memory picture: a real chip, standing straight on the white page. Each turn of the dial drops one more layer on it. It falls, lands flat on the ones below, and light sinks through every layer and runs out along the gold: more with each drop. The last drop is the lid.
// It was modelled, animated and lit in Blender (tools/memory-chip) and saved as a run of small pictures on white, which the page multiplies in, so the white is not seen. The dial only says which layer is due; the drop then plays in its own time, so it has weight however slowly or quickly someone scrolls. Turning back lifts the layer off again.
// At rest, light runs along the gold lines: inwards in each discipline's own colour, and at Memory back out again, all one warm light.
import { win, calm as reduced, updaters } from './stage.js';
const STEP = 28, DROPS = 5, LAST = STEP * DROPS, KEEP = 16, AHEAD = 8, FPS = 30, HUES = [[96, 112, 140], [214, 122, 12], [226, 62, 14], [38, 84, 232]], WARM = [255, 168, 40];
const HIT = .46, END = 1.75, TIMES = [...Array.from({ length: 12 }, (_, i) => HIT * i / 11), ...Array.from({ length: 6 }, (_, i) => HIT + .32 * (i + 1) / 6), ...Array.from({ length: 11 }, (_, i) => HIT + .32 + (END - HIT - .32) * (i + 1) / 11)]; // the second of a drop at which each of its pictures happens (the same list as in chip.py)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), key = (f) => String(f).padStart(3, '0');
const frameAt = (t) => { const d = Math.floor(t / END), r = t - d * END; if (d >= DROPS) return LAST; let i = 0; while (i < STEP - 1 && TIMES[i + 1] <= r) i++; return d * STEP + i + clamp((r - TIMES[i]) / (TIMES[i + 1] - TIMES[i])); };
const STILLS = Array.from({ length: DROPS + 1 }, (_, i) => i * STEP), ORDER = [...new Set([...Array.from({ length: STEP + 1 }, (_, i) => i), ...STILLS, ...Array.from({ length: LAST + 1 }, (_, i) => i)])]; // the first drop, then the resting places, then the rest in order

export function recall(canvas) {
  const x = canvas.getContext('2d'), files = new Map(), bitmaps = new Map(), tries = new Map(); let W = 0, H = 0, at = 0, t = 0, wait = 0, dirn = 1, seen = false, on = false, stale = true, last = -1, lines = null, dir = 'big', begun = false, light = 0, line = [];
  async function load() {
    if (begun) return; begun = true; dir = win.w < 768 ? 'small' : 'big'; fetch('img/chip/lines.json').then((r) => r.json()).then((d) => { lines = d; }).catch(() => {});
    line = reduced ? [...STILLS] : [...ORDER]; for (let i = 0; i < 8; i++) next();
  }
  function again(f) { const n = (tries.get(f) || 0) + 1; tries.set(f, n); if (n < 8) setTimeout(() => { line.push(f); next(); }, 1500 * n); } // a picture that did not arrive is asked for again, later each time
  async function next() { for (let f; (f = line.shift()) !== undefined;) { try { const r = await fetch(`img/chip/${dir}/${key(f)}.webp`, { priority: on ? 'high' : 'low' }); if (r.ok) { files.set(f, await r.blob()); stale = true; } else if (!r.ok) again(f); } catch { again(f); /* until it comes, a missing moment is bridged by its neighbours */ } }
  }
  function open(f) { // unpack a picture; only a few stay unpacked, they are large
    if (bitmaps.has(f) || !files.has(f)) return; bitmaps.set(f, null);
    createImageBitmap(files.get(f)).then((b) => { bitmaps.set(f, b); stale = true; if (bitmaps.size > KEEP) [...bitmaps.keys()].sort((a, c) => Math.abs(c - frameAt(t)) - Math.abs(a - frameAt(t))).slice(0, bitmaps.size - KEEP).forEach((k) => { if (bitmaps.get(k)) { bitmaps.get(k).close(); bitmaps.delete(k); } }); }).catch(() => { bitmaps.delete(f); });
  }
  const near = (f, step) => { for (; f >= 0 && f <= LAST; f += step) if (files.has(f)) return f; return -1; }, ready = (f) => { let best = null, d = 1e9; bitmaps.forEach((b, k) => { if (b && Math.abs(k - f) < d) { d = Math.abs(k - f); best = b; } }); return best; };
  function paint(time) {
    const f = frameAt(t), a = near(Math.floor(f), -1), b = near(Math.ceil(f), 1); [a, b, ...Array.from({ length: AHEAD }, (_, k) => k + 1).map((k) => (dirn > 0 ? Math.ceil(f) + k : Math.floor(f) - k))].forEach((k) => { if (k >= 0 && k <= LAST) open(k); });
    const A = bitmaps.get(a), B = bitmaps.get(b), raw = b > a ? (f - a) / (b - a) : 0, mix = b - a > 1 ? clamp((raw - .5) * (b - a) * 1.2 + .5) : raw; if (!W || !(A || B || ready(f))) return; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high';
    if (A && B && mix > .004 && mix < .996) { x.drawImage(A, 0, 0, W, H); x.globalAlpha = mix; x.drawImage(B, 0, 0, W, H); } else x.drawImage((mix > .5 ? B || A : A || B) || ready(f), 0, 0, W, H);
    if (light > .01 && lines) pulses(time); canvas.fresh = true; // cloth.js picks it up
  }
  function pulses(time) { // one soft light per line, gliding: a glow in the colour of its discipline, and a bright core as wide as the gold
    const stop = Math.round(t / END) - 1, all = stop === DROPS - 1; if (stop < 0) return; x.lineCap = 'round'; x.lineJoin = 'round';
    lines[stop].forEach((l, i) => { if (l.s > stop) return; const n = l.p.length - 1, u = (time * (.17 + (i * 7 % 11) * .007) + i * .381) % 1.7; if (u >= 1) return; const e = u * u * (3 - 2 * u), q = (all ? e : 1 - e) * n, k = Math.min(n - 1, Math.floor(q)), m = q - k, a = l.p[k], b = l.p[k + 1], px = (a[0] + (b[0] - a[0]) * m) * W, py = (a[1] + (b[1] - a[1]) * m) * H, power = light * (a[2] + (b[2] - a[2]) * m) * Math.min(1, u * 7, (1 - u) * 7); if (power < .02) return;
      const path = new Path2D(); let down = false; l.p.forEach((c) => { if (c[2] <= 0) { down = false; return; } const X = c[0] * W, Y = c[1] * H; if (Math.abs(X - px) + Math.abs(Y - py) > W * .12) { down = false; return; } down ? path.lineTo(X, Y) : path.moveTo(X, Y); down = true; });
      for (const [wide, far, colour, o] of [[W / 110, .034, all ? WARM : HUES[l.s], .3], [W / 230, .05, all ? WARM : HUES[l.s], .75], [W / 330, .026, [255, 252, 244], 1]]) { const g = x.createRadialGradient(px, py, 0, px, py, W * far); [[0, 1], [.35, .72], [.7, .2], [1, 0]].forEach(([t, v]) => g.addColorStop(t, `rgba(${colour},${(v * o * power).toFixed(3)})`)); x.strokeStyle = g; x.lineWidth = wide; x.stroke(path); } });
  }
  new ResizeObserver(() => { const d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (!w || (w === W && h === H)) return; canvas.width = W = w; canvas.height = H = h; stale = true; paint(Math.max(0, last)); }).observe(canvas);
  setTimeout(load, 2500); // on its way while the opening and the companies are read
  new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: '300% 0px' }).observe(canvas);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting || seen) return; seen = true; t = Math.round(at) * END; stale = true; }, { threshold: .7 }).observe(canvas); // the layer that is due drops in once the chip is properly on screen
  updaters.add((dt, time) => {
    if (!on) return; const due = (seen ? Math.round(at) + 1 : 0) * END, gap = due - t;
    if (reduced) { const v = (Math.round(at) + 1) * END; if (v !== t) { t = v; stale = true; } } else if (gap) {
      dirn = Math.sign(gap); const f = frameAt(t), next = clamp(dirn > 0 ? Math.floor(f) + 1 : Math.ceil(f) - 1, 0, LAST); // hold for a picture that is still on its way, but not for long
      if (!bitmaps.get(next) && wait < 1.2) { wait += dt; open(next); } else { wait = Math.max(0, wait - dt * .5); const far = Math.abs(gap) > END + .01, r = t % END, light_ = dirn > 0 ? r >= HIT + .32 : r === 0 || r > HIT + .3, rate = dirn > 0 ? (far ? (light_ ? 6 : 1.7) : 1) : (light_ ? 7 : far ? 2.4 : 1.5), step = Math.min(dt, .05) * rate; t = Math.abs(gap) <= step ? due : t + dirn * step; stale = true; }
    }
    const rest = !reduced && Math.abs(due - t) < .01 && t > 0 ? 1 : 0; light += (rest - light) * (1 - Math.exp(-dt * (rest ? 2 : 14))); if (!stale && (light < .01 || time - last < 1 / FPS)) return; last = time; stale = false; paint(time);
  });
  return { set(v) { at = v; }, run(v) { on = v; stale = true; if (v) load(); } };
}
