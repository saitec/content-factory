"""Packs the baked hall for the page: geometry, light maps, reflection probes, surface detail."""
import gzip
import json
import math
import os

import numpy as np
from PIL import Image

import textures


def save(a, path, q=88):
    Image.fromarray(np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8)).save(path, quality=q, method=6)


def to_srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def delta16(col):
    """A column of uint16 as differences, high bytes then low bytes: gzip likes it."""
    d = np.diff(col.astype(np.int32), prepend=0).astype(np.int64) & 0xFFFF
    return (d >> 8).astype(np.uint8).tobytes() + (d & 255).astype(np.uint8).tobytes()


def pack(v, n, c, w, m, uv, f):
    """Dedupe corners and return (header, bytes)."""
    fl = f.ravel()
    lo, hi = v.min(0), v.max(0)
    span = np.maximum(hi - lo, 1e-6)
    P = np.round((v[fl] - lo) / span * 65535).astype(np.int64)
    N = np.round(n[fl] * 127).astype(np.int64)
    C = np.round(np.c_[c[fl], w[fl]] * 255).astype(np.int64)
    M = np.round(m[fl] * [255, 255, 16, 255]).astype(np.int64)
    U = np.round(np.clip(uv, 0, 1) * 65535).astype(np.int64)
    row = np.c_[P, N, C, M, U]
    u, inv = np.unique(row, axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    # keep first-use order, so indices climb slowly
    first = np.full(len(u), len(fl), np.int64)
    np.minimum.at(first, inv, np.arange(len(fl)))
    order = np.argsort(first)
    rank = np.empty(len(u), np.int64)
    rank[order] = np.arange(len(u))
    u, idx = u[order], rank[inv]
    out = b"".join(delta16(u[:, i]) for i in range(3))
    out += b"".join(np.diff(u[:, i], prepend=0).astype(np.int64).astype(np.uint8).tobytes() for i in range(3, 6))
    out += b"".join(u[:, i].astype(np.uint8).tobytes() for i in range(6, 14))
    out += b"".join(delta16(u[:, i]) for i in (14, 15))
    d = np.diff(idx, prepend=0)
    z = ((d << 1) ^ (d >> 63)).astype(np.uint32)
    out += b"".join(((z >> s) & 255).astype(np.uint8).tobytes() for s in (0, 8, 16))
    return dict(v=len(u), i=len(idx), lo=[round(float(x), 5) for x in lo], hi=[round(float(x), 5) for x in hi]), out


def yup(a):
    return np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)


def tile_noise(n, freq, seed, octaves=5, gain=0.5, stretch=(1, 1)):
    """Tileable fractal noise from random spectra."""
    r = np.random.default_rng(seed)
    out = np.zeros((n, n))
    amp = 1.0
    for o in range(octaves):
        fx, fy = max(1, int(freq * 2**o * stretch[0])), max(1, int(freq * 2**o * stretch[1]))
        if max(fx, fy) > n // 2:
            break
        g = r.standard_normal((fy, fx))
        y, x = np.arange(n) * fy / n, np.arange(n) * fx / n
        xi, yi = x.astype(int), y.astype(int)
        tx, ty = x - xi, y - yi
        tx, ty = tx**3 * (tx * (tx * 6 - 15) + 10), ty**3 * (ty * (ty * 6 - 15) + 10)
        a = g[np.ix_(yi, xi)] * (1 - tx) + g[np.ix_(yi, (xi + 1) % fx)] * tx
        b = g[np.ix_((yi + 1) % fy, xi)] * (1 - tx) + g[np.ix_((yi + 1) % fy, (xi + 1) % fx)] * tx
        out += amp * (a * (1 - ty[:, None]) + b * ty[:, None])
        amp *= gain
    return out


def norm01(a, lo=1, hi=99):
    p, q = np.percentile(a, [lo, hi])
    return np.clip((a - p) / (q - p), 0, 1)


def grunge(out):
    """Blotches, scratches and fine mottling, laid over everything at several sizes."""
    from scipy.ndimage import gaussian_filter
    n, r = 1024, np.random.default_rng(3)
    blot = norm01(tile_noise(n, 3, 21, 7, 0.58))
    scr = np.zeros((n, n))
    for _ in range(520):
        x, y, a, L = r.random() * n, r.random() * n, r.normal(0, 0.5) + (math.pi / 2 if r.random() < 0.25 else 0), r.random() ** 3 * 420 + 20
        t = np.arange(0, L, 0.5)
        bend = r.normal(0, 0.0012)
        np.add.at(scr, ((y + np.sin(a + bend * t) * t).astype(int) % n, (x + np.cos(a + bend * t) * t).astype(int) % n), r.random() ** 2 * np.sin(np.pi * t / L))
    scr = np.clip(gaussian_filter(scr, 0.55, mode="wrap") * 1.5, 0, 1)
    save(np.stack([blot, scr, norm01(tile_noise(n, 28, 33, 5, 0.7))], 2), f"{out}/grunge.webp", 80)


def probes(cache, out, k):
    """Equirect pictures blurred for rougher and rougher surfaces; the last one is what a matte surface sees."""
    W, H = 512, 256

    def grid(w, h):
        u, v = (np.arange(w) + 0.5) / w, (np.arange(h) + 0.5) / h
        lon, lat = (u - 0.5) * 2 * np.pi, (v - 0.5) * np.pi
        lo, la = np.meshgrid(lon, lat)
        d = np.stack([np.sin(lo) * np.cos(la), np.cos(lo) * np.cos(la), np.sin(la)], 2)
        return d.reshape(-1, 3).astype(np.float32), (np.cos(la) * (2 * np.pi / w) * (np.pi / h)).ravel().astype(np.float32)

    def shrink(a, f):
        h, w, _ = a.shape
        return a.reshape(h // f, f, w // f, f, 3).mean((1, 3))

    meta = {}
    PAD = 2
    lay = [(0, 0, 512, 256), (0, 256, 256, 128), (256, 256, 256, 128), (0, 384, 256, 128), (256, 384, 256, 128)]
    for group in ("day", "night"):
        src = [np.minimum(np.load(f"{cache}/probe_{group}_{i}.npy"), 24) for i in range(k)]
        rng = float(max(np.percentile(s, 99.9) for s in src))
        cols = 4
        sheet = np.zeros((512 * math.ceil(k / cols), 512 * cols, 3), np.float32)
        for li, rough in enumerate((0, 0.16, 0.36, 0.62, 1)):
            x0, y0, w, h = lay[li]
            iw, ih = w - 2 * PAD, h - 2 * PAD
            if li == 0:
                res = []
                for s in src:
                    ch = [np.asarray(Image.fromarray(s[:, :, c]).resize((iw, ih), Image.BILINEAR)) for c in range(3)]
                    res.append(np.stack(ch, 2))
            else:
                f = 2 if li == 1 else 4
                L, dw = grid(W // f, H // f)
                stack = np.stack([shrink(s, f).reshape(-1, 3) for s in src], 1).reshape(len(L), -1).astype(np.float32)
                N, _ = grid(iw // (1 if li < 3 else 2), ih // (1 if li < 3 else 2))
                acc = np.empty((len(N), stack.shape[1]), np.float32)
                for a in range(0, len(N), 1024):
                    c = N[a : a + 1024] @ L.T
                    if li == 4:
                        wt = np.maximum(c, 0) * dw
                    else:
                        a2 = (rough * rough) ** 2
                        nh2 = (1 + c) / 2
                        wt = a2 / (nh2 * (a2 - 1) + 1) ** 2 * np.maximum(c, 0) * dw
                    acc[a : a + 1024] = (wt @ stack) / wt.sum(1, keepdims=True)
                nh, nw = ih // (1 if li < 3 else 2), iw // (1 if li < 3 else 2)
                acc = acc.reshape(nh, nw, k, 3)
                res = []
                for i in range(k):
                    ch = [np.asarray(Image.fromarray(acc[:, :, i, c]).resize((iw, ih), Image.BILINEAR)) for c in range(3)]
                    res.append(np.stack(ch, 2))
            for i, im in enumerate(res):
                p = np.pad(im, ((PAD, PAD), (0, 0), (0, 0)), "edge")
                p = np.pad(p, ((0, 0), (PAD, PAD), (0, 0)), "wrap")
                bx, by = (i % cols) * 512, (i // cols) * 512
                sheet[by + y0 : by + y0 + h, bx + x0 : bx + x0 + w] = p
        save(to_srgb(sheet / rng), f"{out}/probe-{group}.webp", 90)
        meta[group] = round(rng, 4)
    return meta


def light_under(g, geos, obs, uvs, maps):
    """For every corner of every label: the baked light of the surface it sits on."""
    v, n, *_ = g.arrays()
    tri, nor, uv, src = [], [], [], []
    for k, name in enumerate(geos):
        gv = geos[name].arrays()[0]
        f = obs[name][1]
        t = gv[f]
        c = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        tri.append(t), nor.append(c / np.maximum(np.linalg.norm(c, axis=1, keepdims=True), 1e-12)), uv.append(uvs[name].reshape(-1, 3, 2)), src.append(np.full(len(f), k))
    tri, nor, uv, src = map(np.concatenate, (tri, nor, uv, src))
    lo, hi = tri.min(1) - 0.03, tri.max(1) + 0.03
    names = list(geos)
    out = np.zeros((len(v), 2, 3))
    quads = v.reshape(-1, 4, 3)
    missed = 0
    for i, p in enumerate(v):
        mid = quads[i // 4].mean(0)
        for pull in (0.12, 0.4, 1.0):  # a corner may hang over an edge: look closer to the middle
            q = p + (mid - p) * pull
            s = np.where(((q >= lo) & (q <= hi)).all(1) & (nor @ n[i] > 0.9))[0]
            if not len(s):
                continue
            a, b, c = tri[s, 0], tri[s, 1], tri[s, 2]
            off = np.abs(((q - a) * nor[s]).sum(1))
            e0, e1, e2 = b - a, c - a, q - a
            d00, d01, d11, d20, d21 = [(x * y).sum(1) for x, y in ((e0, e0), (e0, e1), (e1, e1), (e2, e0), (e2, e1))]
            den = np.maximum(d00 * d11 - d01 * d01, 1e-14)
            w1, w2 = (d11 * d20 - d01 * d21) / den, (d00 * d21 - d01 * d20) / den
            ok = (w1 > -0.02) & (w2 > -0.02) & (w1 + w2 < 1.02) & (off < 0.02)
            if not ok.any():
                continue
            j = np.where(ok)[0][np.argmin(off[ok])]
            at = uv[s[j], 0] * (1 - w1[j] - w2[j]) + uv[s[j], 1] * w1[j] + uv[s[j], 2] * w2[j]
            for m, a_map in enumerate(maps[names[src[s[j]]]]):
                h, w = a_map.shape[:2]  # row 0 is the bottom, as in v
                y, x = int(np.clip(at[1] * h, 1, h - 2)), int(np.clip(at[0] * w, 1, w - 2))
                out[i, m] = a_map[y - 1 : y + 2, x - 1 : x + 2].reshape(-1, 3).mean(0)
            break
        else:
            missed += 1
    print("labels:", len(quads), "corners without a surface:", missed)
    return out


def run(geos, obs, uvs, movers, cache, root, probe_at):
    out = f"{root}/public/world"
    os.makedirs(out, exist_ok=True)
    meta = {"chunks": [], "movers": {}, "light": {}, "probes": [[p[0], p[2], -p[1]] for p in probe_at]}
    blob = b""

    def put(group, name, v, n, c, w, m, uv, f):
        nonlocal blob
        h, b = pack(yup(v), yup(n), c, w, m, uv, f)
        h["at"], h["len"] = len(blob), len(b)
        blob += b
        return h

    for name, g in geos.items():
        v, n, c, w, m, f_all = g.arrays()
        f, uv = obs[name][1], uvs[name].reshape(-1, 3, 2)
        # the panes of sky were left out of the bake: put them back
        k = np.round(m[f_all[:, 0], 2] * 16).astype(int)
        sky = f_all[k == 3]
        f = np.concatenate([f, sky])
        uv = np.concatenate([uv, np.zeros((len(sky), 3, 2), uv.dtype)])
        x = v[f].mean(1)[:, 0]
        step = 1000 if name == "floor" else 16
        b = np.floor((x + 10) / step).astype(int)
        for q in np.unique(b):
            s = b == q
            h = put(name, name, v, n, c, w, m, uv[s].reshape(-1, 2), f[s])
            h["map"] = name
            meta["chunks"].append(h)
    maps = {}
    for name in geos:
        maps[name] = (np.load(f"{cache}/sky_{name}.npy") + np.load(f"{cache}/sun_{name}.npy"), np.load(f"{cache}/lamp_{name}.npy"))
    for name, g in movers.items():
        v, n, c, w, m, f = g.arrays()
        if name == "decals":
            under = light_under(g, geos, obs, uvs, maps)
            rd, rn = float(under[:, 0].max()), float((under[:, 1] @ [0.2126, 0.7152, 0.0722]).max())
            meta["light"]["decals-day"], meta["light"]["decals-night"] = round(rd, 4), round(rn / 0.8456, 4)
            c, w = np.clip(under[:, 0] / rd, 0, 1) ** (1 / 2.2), np.sqrt(np.clip(under[:, 1] @ [0.2126, 0.7152, 0.0722] / rn, 0, 1))
        meta["movers"][name] = put("m", name, v, n, c, w, m, np.array(g.uv)[f.ravel()] if g.uv else np.zeros((len(f) * 3, 2)), f)
    with open(f"{out}/hall.bin", "wb") as fh:
        fh.write(gzip.compress(blob, 9, mtime=0))

    for name in geos:
        day, night = maps[name]
        for key, a in (("day", day), ("night", night)):
            rng = float(np.percentile(a, 99.8))
            meta["light"][f"{name}-{key}"] = round(rng, 4)
            save(to_srgb(a / rng), f"{out}/{name}-{key}.webp", 86)
    meta["env"] = probes(cache, out, len(probe_at))
    grunge(out)
    textures.materials()
    textures.decals()
    json.dump(meta, open(f"{root}/src/components/world/engine/hall.json", "w"), separators=(",", ":"))
    for fn in sorted(os.listdir(out)):
        print(f"{os.path.getsize(f'{out}/{fn}') / 1024:8.0f} KB  {fn}")
