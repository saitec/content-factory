"""Surface relief for the hall, made from noise and drawing: no photographs.

Every material is three grey tiles side by side: height, roughness, tone. The page turns height into
normals on the graphics card, so nothing is lost to picture compression.
"""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, map_coordinates

N = 1024
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(f"{HERE}/../../public/world")
ORDER = ["concrete", "lacquer", "brushed", "galvanised", "rubber", "card", "wood", "bare"]


def noise(fx, fy, seed, octaves=5, gain=0.5):
    from export import tile_noise
    a = tile_noise(N, 1, seed, octaves, gain, (fx, fy))
    return a / (a.std() + 1e-9)


def n01(a, lo=0.5, hi=99.5):
    p, q = np.percentile(a, [lo, hi])
    return np.clip((a - p) / (q - p), 0, 1)


def blur(a, s):
    return gaussian_filter(a, s, mode="wrap")


def cells(count, seed):
    """Tileable cell pattern: distance to nearest and second nearest point, and which one it is."""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(seed)
    p = r.random((count, 2)) * N
    P = np.concatenate([p + [i * N, j * N] for i in (-1, 0, 1) for j in (-1, 0, 1)])
    y, x = np.mgrid[0:N, 0:N]
    d, i = cKDTree(P).query(np.c_[x.ravel(), y.ravel()], k=2, workers=-1)
    return d[:, 0].reshape(N, N), d[:, 1].reshape(N, N), (i[:, 0] % count).reshape(N, N)


def scratches(n, seed, spread=9.0, length=300, width=0.6, lean=0.0):
    r = np.random.default_rng(seed)
    a = np.zeros((N, N))
    for _ in range(n):
        th, L = lean + r.normal(0, spread), r.random() ** 2.5 * length + 15
        t = np.arange(0, L, 0.5)
        b = r.normal(0, 0.0014)
        x, y = r.random() * N + np.cos(th + b * t) * t, r.random() * N + np.sin(th + b * t) * t
        np.add.at(a, (y.astype(int) % N, x.astype(int) % N), (0.2 + 0.8 * r.random() ** 2) * np.sin(np.pi * t / L))
    return np.clip(blur(a, width) * width * 2.6, 0, 1)


def concrete():
    r = np.random.default_rng(5)
    d1, d2, k = cells(5200, 1)
    stone = np.clip((d2 - d1) / 5, 0, 1) * r.random(5200)[k]  # aggregate just under the skin
    skin = noise(6, 6, 2, 7, 0.6)
    pits = np.zeros((N, N))
    for s, c in ((1.3, 2600), (2.6, 420), (5.0, 60)):
        q = np.zeros((N, N))
        q[r.integers(0, N, c), r.integers(0, N, c)] = r.random(c)
        pits = np.maximum(pits, np.clip(blur(q, s) * s * s * 11, 0, 1))
    line = np.abs(noise(2, 2, 7, 7, 0.52))
    crack = np.clip(1 - line * 34, 0, 1) * (noise(2, 2, 8, 3) > 0.35)
    y, x = np.mgrid[0:N, 0:N] / N
    trowel = np.sin((x * 3 + y * 5 + 0.05 * noise(3, 3, 9, 3)) * 2 * np.pi * 14) * 0.5
    h = 0.55 + skin * 0.035 + stone * 0.05 + trowel * 0.012 - pits * 0.4 - blur(crack, 0.7) * 0.5
    rough = 0.45 + 0.10 * noise(4, 4, 11, 6, 0.6) + pits * 0.35 + crack * 0.3 - stone * 0.12 + scratches(420, 12) * 0.14
    tone = 0.5 + 0.09 * noise(3, 3, 13, 7, 0.62) + (r.random(5200)[k] - 0.5) * 0.14 * np.clip((d2 - d1) / 3, 0, 1) - pits * 0.22 - crack * 0.34
    return h, rough, tone


def lacquer():
    peel = blur(np.random.default_rng(1).standard_normal((N, N)), 5)
    peel /= peel.std()
    sc = scratches(460, 21, length=220, width=0.55)
    swirl = scratches(2600, 22, length=70, width=0.5)
    dust = np.clip(noise(90, 90, 23, 3, 0.7) - 1.9, 0, 1)
    h = 0.5 + peel * 0.055 + noise(8, 8, 24, 3) * 0.015 - sc * 0.22 + dust * 0.16
    rough = 0.34 + 0.09 * noise(4, 4, 25, 6, 0.6) + sc * 0.4 + swirl * 0.14 + dust * 0.4
    tone = 0.5 + 0.035 * noise(3, 3, 26, 6) + sc * 0.12
    return h, rough, tone


def brushed():
    line = noise(5, 420, 31, 2, 0.6) + 0.7 * noise(2, 500, 32, 1)
    sc = scratches(240, 33, spread=0.25, length=420)
    h = 0.5 + line * 0.045 - sc * 0.2
    rough = 0.42 + 0.07 * line + 0.09 * noise(3, 3, 34, 6, 0.6) + sc * 0.2
    return h, rough, 0.5 + line * 0.03 + 0.05 * noise(2, 4, 35, 5)


def galvanised():
    d1, d2, k = cells(900, 41)
    r = np.random.default_rng(42)
    tilt, g = r.random(900)[k], np.clip((d2 - d1) / 2.5, 0, 1)
    a = r.random(900)[k] * np.pi
    y, x = np.mgrid[0:N, 0:N]
    fern = np.sin((x * np.cos(a) + y * np.sin(a)) * 0.9) * 0.5
    white = np.clip(noise(3, 3, 43, 6, 0.6) - 1.2, 0, 1)
    h = 0.5 + g * 0.05 + fern * 0.02 + white * 0.1
    rough = 0.28 + tilt * 0.32 + fern * 0.05 + white * 0.4
    return h, rough, 0.42 + (tilt - 0.5) * 0.24 + white * 0.25 + 0.03 * noise(3, 3, 44, 5)


def rubber():
    d1, d2, k = cells(15000, 51)
    peb = np.clip((d2 - d1) / 4, 0, 1)
    sc = scratches(500, 52, length=160)
    return 0.4 + peb * 0.22 - sc * 0.15, 0.72 - peb * 0.12 + 0.05 * noise(4, 4, 53, 5) - sc * 0.15, 0.45 + 0.07 * noise(3, 3, 54, 6) + sc * 0.2


def card():
    y, x = np.mgrid[0:N, 0:N]
    flute = np.sin(x / N * 2 * np.pi * 96)
    fibre = noise(26, 160, 61, 3, 0.7)
    dent = np.clip(noise(3, 3, 62, 4) - 1.3, 0, 2)
    r = np.random.default_rng(63)
    fleck = np.zeros((N, N))
    fleck[r.integers(0, N, 2600), r.integers(0, N, 2600)] = 1
    fleck = np.clip(blur(fleck, 0.9) * 7, 0, 1)
    return 0.5 + flute * 0.06 + fibre * 0.02 - dent * 0.14, 0.85 + fibre * 0.03, 0.5 + fibre * 0.045 + flute * 0.022 - fleck * 0.22 + 0.04 * noise(2, 2, 64, 5)


def wood():
    y, x = np.mgrid[0:N, 0:N] / N
    warp = 0.05 * noise(2, 3, 71, 4)
    v = y + warp
    for cx, cy, s in ((0.3, 0.27, 0.05), (0.78, 0.66, 0.035)):  # knots push the grain aside
        dx, dy = (x - cx + 0.5) % 1 - 0.5, (y - cy + 0.5) % 1 - 0.5
        v = v + 0.55 * s * np.sign(dy) * np.exp(-(dx**2 / (6 * s * s) + dy**2 / (2 * s * s)))
    ring = np.sin(v * 2 * np.pi * 17) * 0.5 + 0.5
    ring = ring**3
    pore = np.clip(noise(12, 300, 72, 2) - 1.1, 0, 1)
    knot = np.zeros((N, N))
    for cx, cy, s in ((0.3, 0.27, 0.018), (0.78, 0.66, 0.013)):
        dx, dy = (x - cx + 0.5) % 1 - 0.5, (y - cy + 0.5) % 1 - 0.5
        knot = np.maximum(knot, np.exp(-(dx**2 / 2 + dy**2) / (2 * s * s)))
    return 0.55 + ring * 0.06 - pore * 0.2 - knot * 0.1, 0.62 - ring * 0.12 + pore * 0.2, 0.56 - ring * 0.16 - pore * 0.2 - knot * 0.36 + 0.04 * noise(2, 5, 73, 5)


def bare():
    """What shows where paint has gone: pitted steel with rust starting."""
    rust = n01(noise(6, 6, 81, 7, 0.66)) ** 1.6
    pit = np.clip(noise(60, 60, 82, 3, 0.7) - 0.9, 0, 1.4)
    sc = scratches(500, 83, length=200)
    return 0.5 + rust * 0.12 * noise(90, 90, 84, 2) * 0.5 - pit * 0.2 - sc * 0.1, 0.38 + rust * 0.5 - sc * 0.15, 0.62 - rust * 0.5 + sc * 0.2


def materials():
    rows = []
    for name in ORDER:
        rows.append(np.concatenate([np.clip(a, 0, 1) for a in globals()[name]()], 1))
        im = Image.fromarray((rows[-1] * 255 + 0.5).astype(np.uint8), "L")
        im.save(f"{OUT}/mat-{name}.webp", quality=66, method=6)
        im.resize((N * 3 // 2, N // 2), Image.LANCZOS).save(f"{OUT}/mat-{name}-s.webp", quality=70, method=6)  # phones
        print(name, os.path.getsize(f"{OUT}/mat-{name}.webp") // 1024, "KB")


# ---------------------------------------------------------------- printed things: labels, plates, gauges
# name -> x, y, w, h in the 2048 x 2048 sheet
CELLS = {
    "parcel": (0, 0, 512, 384), "fragile": (512, 0, 384, 384), "barcode": (896, 0, 384, 192), "up": (1280, 0, 384, 384), "pinch": (0, 384, 512, 320),
    "hot": (512, 384, 512, 320), "plate": (1024, 384, 640, 320), "volt": (1664, 0, 384, 384), "gauge": (1664, 384, 384, 384), "checks": (0, 704, 512, 640),
    "stencil": (512, 704, 1024, 256), "bay": (512, 960, 1024, 256), "panel": (1536, 768, 512, 320), "vent": (1536, 1088, 512, 256), "reader": (0, 1344, 1024, 256), "sort": (1024, 1344, 1024, 256),
    "drips": (0, 1600, 1024, 448), "scuff": (1024, 1600, 1024, 448),
}


def decals():
    S = Image.new("RGBA", (2048, 2048), (0, 0, 0, 0))
    r = np.random.default_rng(9)
    F = lambda s: ImageFont.truetype(f"{HERE}/rubik-black.ttf", s)
    ink, lime, paper, red, yel = (20, 20, 21, 255), (231, 255, 7, 255), (238, 234, 224, 255), (196, 34, 26, 255), (240, 196, 16, 255)

    def cell(name, bg=None, rad=18):
        x, y, w, h = CELLS[name]
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if bg:
            d.rounded_rectangle((10, 10, w - 11, h - 11), rad, fill=bg)
        return im, d, w, h

    def put(name, im):
        S.paste(im, CELLS[name][:2])

    def text(d, xy, t, s, c=ink, a="la"):
        d.text(xy, t, font=F(s), fill=c, anchor=a)

    def bars(d, x, y, w, h):
        while w > 0:
            b, g = r.integers(2, 9), r.integers(2, 8)
            d.rectangle((x, y, x + min(b, w), y + h), fill=ink)
            x, w = x + b + g, w - b - g

    im, d, w, h = cell("parcel", paper, 8)
    text(d, (34, 28), "TO: EVERY CHANNEL", 34)
    text(d, (34, 74), "FROM: CONTENT FACTORY", 26)
    d.rectangle((34, 118, w - 34, 122), fill=ink)
    text(d, (34, 136), "BATCH 24/7", 60)
    bars(d, 34, 222, w - 68, 104), put("parcel", im)
    im, d, w, h = cell("fragile", red, 14)
    text(d, (w / 2, 62), "HANDLE", 66, paper, "ma"), text(d, (w / 2, 138), "WITH", 66, paper, "ma"), text(d, (w / 2, 214), "TASTE", 84, paper, "ma"), put("fragile", im)
    im, d, w, h = cell("barcode", paper, 4)
    bars(d, 28, 26, w - 56, 108), text(d, (w / 2, 142), "5 901234 24 7", 24, ink, "ma"), put("barcode", im)
    im, d, w, h = cell("up")
    for x in (110, 274):
        d.polygon([(x, 40), (x + 74, 140), (x + 28, 140), (x + 28, 290), (x - 28, 290), (x - 28, 140), (x - 74, 140)], fill=ink)
    d.rectangle((36, 316, w - 36, 334), fill=ink), put("up", im)
    for name, l1, l2 in (("pinch", "KEEP HANDS", "OUT"), ("hot", "HOT TAKES", "INSIDE")):
        im, d, w, h = cell(name, yel, 20)
        d.rounded_rectangle((22, 22, w - 23, h - 23), 12, outline=ink, width=7)
        d.polygon([(110, 72), (184, 206), (36, 206)], fill=ink)
        text(d, (110, 112), "!", 92, yel, "ma")
        text(d, (206, 92), l1, 37), text(d, (206, 142), l2, 37)
        d.rectangle((36, 240, w - 36, 246), fill=ink), text(d, (40, 256), "STOP THE LINE BEFORE OPENING", 25), put(name, im)
    im, d, w, h = cell("plate", (176, 178, 176, 255), 14)
    d.rounded_rectangle((24, 24, w - 25, h - 25), 8, outline=ink, width=4)
    for x, y in ((30, 30), (w - 48, 30), (30, h - 48), (w - 48, h - 48)):
        d.ellipse((x, y, x + 18, y + 18), fill=(80, 82, 82, 255))
    text(d, (66, 46), "CONTENT FACTORY", 48)
    for i, (a, b) in enumerate((("MODEL", "PRESS 04"), ("IN", "ONE IDEA"), ("OUT", "EVERY FORMAT"), ("HOURS", "24/7"))):
        text(d, (66, 116 + i * 42), a, 27), text(d, (250, 116 + i * 42), b, 27), d.line((66, 152 + i * 42, w - 66, 152 + i * 42), fill=ink, width=2)
    put("plate", im)
    im, d, w, h = cell("volt")
    d.polygon([(w / 2, 26), (w - 26, h - 50), (26, h - 50)], fill=yel), d.line([(w / 2, 26), (w - 26, h - 50), (26, h - 50), (w / 2, 26)], fill=ink, width=16, joint="curve")
    d.polygon([(214, 108), (142, 230), (190, 230), (168, 312), (246, 190), (196, 190)], fill=ink), put("volt", im)
    im, d, w, h = cell("gauge")
    d.ellipse((12, 12, w - 13, h - 13), fill=paper)
    d.arc((44, 44, w - 45, h - 45), 135, 330, fill=ink, width=10), d.arc((44, 44, w - 45, h - 45), 330, 405, fill=red, width=22)
    for k in range(28):
        a = math.radians(135 + k * 10)
        q = 116 if k % 3 else 100
        d.line((192 + math.cos(a) * q, 192 + math.sin(a) * q, 192 + math.cos(a) * 136, 192 + math.sin(a) * 136), fill=ink, width=4 if k % 3 else 8)
    text(d, (192, 256), "HYPE", 42, ink, "ma")
    a = math.radians(352)
    d.line((192, 192, 192 + math.cos(a) * 118, 192 + math.sin(a) * 118), fill=red, width=12), d.ellipse((172, 172, 212, 212), fill=ink), put("gauge", im)
    im, d, w, h = cell("checks", paper, 6)
    text(d, (38, 34), "SHIFT CHECKS", 50), d.rectangle((38, 100, w - 38, 106), fill=ink)
    for i, t in enumerate(("HOOK LANDS", "SOUND ON", "SOUND OFF", "CROPS CLEAN", "SPELLING", "NOT BORING", "STILL NOT BORING")):
        y = 130 + i * 66
        d.rectangle((40, y, 80, y + 40), outline=ink, width=5), text(d, (100, y), t, 34)
        d.line([(46, y + 18), (58, y + 34), (88, y - 8)], fill=(28, 70, 190, 255), width=8)
    put("checks", im)
    for name, t, c, s in (("stencil", "LINE 04", paper, 200), ("bay", "KEEP CLEAR", yel, 150), ("reader", "SMILE, YOU'RE BEING READ", ink, 64), ("sort", "GOOD ONES STRAIGHT ON", ink, 72)):
        im, d, w, h = cell(name)
        text(d, (w / 2, h / 2), t, s, c, "mm")
        if name in ("stencil", "bay"):
            for x in range(40, w, 96):
                d.rectangle((x, 0, x + 6, h), fill=(0, 0, 0, 0))
        put(name, im)
    im, d, w, h = cell("panel", (10, 12, 12, 255), 14)
    for i, v in enumerate((0.9, 0.62, 0.78, 0.35)):
        text(d, (34, 34 + i * 60), ("HOOK", "SOUND", "TREND", "BORE")[i], 30, lime)
        d.rectangle((190, 42 + i * 60, 190 + 280 * v, 62 + i * 60), fill=lime)
    text(d, (34, 270), "RUNNING", 26, paper), put("panel", im)
    im, d, w, h = cell("vent", (52, 54, 55, 255), 12)
    for y in range(34, h - 30, 24):
        d.rounded_rectangle((34, y, w - 34, y + 12), 6, fill=(8, 8, 9, 255))
    put("vent", im)
    # oil running down and rubber marks: only their alpha matters
    for name, c in (("drips", (34, 26, 18)), ("scuff", (14, 14, 15))):
        x, y, w, h = CELLS[name]
        a = np.zeros((h, w))
        if name == "drips":
            for _ in range(46):
                cx, L, s = r.integers(30, w - 30), r.random() ** 2 * (h - 60) + 40, r.uniform(2, 11)
                yy = np.arange(h)[:, None]
                a = np.maximum(a, np.exp(-(((np.arange(w)[None] - cx - 3 * np.sin(yy / 37 + cx)) / s) ** 2)) * np.clip(1 - yy / L, 0, 1) ** 0.6 * r.uniform(0.3, 0.85))
        else:
            for _ in range(38):
                t = np.linspace(0, 1, 900)
                p0, L, th = r.random(2) * [w - 340, h - 90] + [30, 45], r.uniform(80, 300), r.normal(0, 0.13)
                px, py = p0[0] + np.cos(th) * L * t, p0[1] + np.sin(th) * L * t + 8 * np.sin(t * 3)
                np.maximum.at(a, (np.clip(py, 0, h - 1).astype(int), np.clip(px, 0, w - 1).astype(int)), np.sin(np.pi * t) * r.random())
            a = np.clip(gaussian_filter(a, (2.4, 1.2)) * 3.2, 0, 0.9)
        rgba = np.dstack([np.full((h, w), v, np.uint8) for v in c] + [(np.clip(a, 0, 1) * 255).astype(np.uint8)])
        S.paste(Image.fromarray(rgba, "RGBA"), (x, y))
    # everyday wear: ink and paper rubbed away in places
    A = np.asarray(S).copy()
    from export import tile_noise
    w = n01(np.kron(tile_noise(1024, 12, 5, 6, 0.65), np.ones((2, 2))))
    keep = np.clip((w - 0.03) * 16, 0, 1)
    A[..., 3] = (A[..., 3] * keep).astype(np.uint8)
    A[..., :3] = np.clip(A[..., :3] * (0.86 + 0.2 * w[..., None]), 0, 255)
    Image.fromarray(A, "RGBA").save(f"{OUT}/decals.webp", quality=84, method=6)
    print("decals", os.path.getsize(f"{OUT}/decals.webp") // 1024, "KB")


if __name__ == "__main__":
    materials()
    decals()
