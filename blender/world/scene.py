"""The hall. x runs along the line, y away from the viewer, z up. Metres.

  -6..6   gate      the title
   6..17  intake    products arrive, a robot sets them on the belt
  17..27  press     the machine: one idea in, every format out
  42..46  reader    a gate of light that scores each post
  52..56  sorter    a pusher sends duds into the bin
  60..65  copier    winners come out three at a time
  72..84  the wall  every channel, and the dial
"""
import os
import math
import random

import numpy as np

from geo import *

random.seed(7)
BOXES = []  # every carton that faces the viewer, for its labels: centre, turn, size
X0, X1, Y0, Y1, H = -9.0, 86.0, -9.0, 11.0, 9.0
BAY = 6.0
BELT_Z = 0.95

LIME = "#dff500"
lime = Mat(LIME, 0.34, 0, PAINT, 0.6)
lime_d = Mat("#a9bd00", 0.42, 0, PAINT, 0.6)
steel = Mat("#8b8f92", 0.38, 1, METAL)
steel_d = Mat("#43474b", 0.45, 1, METAL)
chrome = Mat("#c9ccce", 0.16, 1, METAL)
beam = Mat("#46545b", 0.55, 0, PAINT, 0.5)
beam_l = Mat("#8a959a", 0.55, 0, PAINT, 0.5)
white = Mat("#dcdcd4", 0.36, 0, PAINT, 0.5)
black = Mat("#141517", 0.5, 0, PAINT, 0.4)
rubber = Mat("#111213", 0.78, 0, RUBBER)
conc = Mat("#a7a49d", 0.82, 0, CONCRETE)
conc_d = Mat("#7d7b74", 0.86, 0, CONCRETE)
panel = Mat("#7d8a8f", 0.6, 0, PAINT, 0.7)
panel_l = Mat("#a9b1b2", 0.6, 0, PAINT, 0.7)
ply = Mat("#a37c4f", 0.72, 0, WOOD, 0.2)
card = Mat("#a47f58", 0.85, 0, CARD, 0.1)
galv = Mat("#8b8f92", 0.38, 1, GALV)
orange = Mat("#e2581a", 0.42, 0, PAINT, 0.6)
navy = Mat("#1d2c3b", 0.45, 0, PAINT, 0.8)
red = Mat("#b5211c", 0.4, 0, PAINT, 0.5)
sky = Mat("#ffffff", 0.2, 0, SKY)
lamp = Mat("#ffffff", 0.3, 0, LAMP)
tube = Mat("#ffffff", 0.3, 0, TUBE)
glow = Mat(LIME, 0.3, 0, GLOW)
floor_m = Mat("#928e86", 0.35, 0, CONCRETE, 1)
paint_l = Mat(LIME, 0.45, 0, FLOORPAINT)
paint_w = Mat("#e2dfd6", 0.5, 0, FLOORPAINT)
paint_k = Mat("#1a1a1a", 0.5, 0, FLOORPAINT)

KEYS = [((19.5, -6.4, 6.6), (22.2, -1.5, 2.2)), ((25.5, -6.4, 6.6), (23.5, -1.5, 2.0)), ((61.5, -6.4, 6.6), (62.5, -1.6, 2.2)), ((53.0, -6.4, 6.6), (53.8, -1.5, 1.0)), ((11.5, -6.4, 6.6), (11.0, 1.0, 1.4)), ((43.0, -6.4, 6.6), (44.0, -0.8, 2.2))]
LAMPS = [(x, y, 6.6) for x in np.arange(0, 80, BAY) for y in (-3.6, 4.2)]


def slope(y):
    """Roof height at y."""
    return H + 1.6 - abs(y - 1) * 0.16


def build(font):
    fl, near, shell = Geo(), Geo(), Geo()
    T = lambda s, size: text_mesh(s, size, font)

    # ---------------------------------------------------------------- floor
    def quad(g, x0, y0, x1, y1, z, mat):
        g.add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], mat)

    for x in np.arange(X0, X1, 5):
        for y in np.arange(Y0, Y1, 5):
            quad(fl, x, y, min(x + 5, X1), min(y + 5, Y1), 0, floor_m)
    Z = 0.004
    for y in (-2.62, 2.62):
        quad(fl, X0 + 3, y - 0.06, X1 - 7, y + 0.06, Z, paint_l)
    quad(fl, X0 + 3, -6.36, X1 - 4, -6.24, Z, paint_w)
    for a, b in ((16.6, 27.4), (41.4, 46.4), (59.4, 65.6)):  # hazard aprons in front of the machines
        n = int((b - a) / 0.5)
        for i in range(n):
            s = a + i * 0.5
            v = [(s, -3.3, Z), (s + 0.25, -3.3, Z), (s + 0.5, -2.95, Z), (s + 0.25, -2.95, Z)]
            fl.add(v, [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], paint_l)
    for s, x in (("INTAKE", 9.2), ("MAKE", 31.5), ("READ", 40.6), ("SORT", 50.2), ("MORE", 67.0)):
        V, F = T(s, 1.9)
        fl.push(None, (x, -4.62, Z)), fl.mesh2d(V, F, 0, paint_w), fl.pop()
    for i in range(3):  # arrows
        x = 36 + i * 0.9
        fl.add([(x, -5.1, Z), (x + 0.4, -4.6, Z), (x, -4.1, Z), (x + 0.32, -4.1, Z), (x + 0.72, -4.6, Z), (x + 0.32, -5.1, Z)], [(0, 0, 1)] * 6, [(0, 1, 4), (0, 4, 5), (1, 2, 3), (1, 3, 4)], paint_l)

    # ---------------------------------------------------------------- shell
    g = shell
    # back wall: concrete plinth, ribbed panels, tall steel windows
    g.box(((X0 + X1) / 2, Y1 + 0.1, 1.2), (X1 - X0, 0.4, 2.4), conc, b=0.03)
    g.box(((X0 + X1) / 2, Y1 + 0.02, 2.46), (X1 - X0, 0.5, 0.12), conc_d, b=0.02)
    nb = int((X1 - X0) / BAY)
    for i in range(nb + 1):
        x = X0 + 3 + i * BAY
        win = i % 4 != 3 and x < 78
        if win:
            w, z0, z1 = 4.2, 3.4, 7.9
            g.add([(x - w / 2, Y1 + 0.12, z0), (x + w / 2, Y1 + 0.12, z0), (x + w / 2, Y1 + 0.12, z1), (x - w / 2, Y1 + 0.12, z1)], [(0, -1, 0)] * 4, [(0, 1, 2), (0, 2, 3)], sky)
            for k in range(6):
                g.box((x - w / 2 + k * w / 5, Y1 + 0.05, (z0 + z1) / 2), (0.06, 0.09, z1 - z0), beam, b=0.004)
            for k in range(6):
                g.box((x, Y1 + 0.05, z0 + k * (z1 - z0) / 5), (w, 0.07, 0.05), beam, b=0.004)
            g.box((x, Y1 - 0.06, z0 - 0.06), (w + 0.4, 0.3, 0.09), conc_d, b=0.01)
            segs = [(x - 3, x - w / 2), (x + w / 2, x + 3)]
            g.box((x, Y1 + 0.1, 2.95), (w, 0.14, 0.9), panel, b=0.004)
            g.box((x, Y1 + 0.1, 9.0), (w, 0.14, 2.2), panel, b=0.004)
        else:
            segs = [(x - 3, x + 3)]
        for a, b in segs:
            n = max(1, round((b - a) / 0.3))
            for k in range(n):
                xx = a + (k + 0.5) * (b - a) / n
                g.box((xx, Y1 + 0.1, 6.3), ((b - a) / n * 0.62, 0.17, 7.7), panel, b=0.03, skip="-z +z +y")
            g.box(((a + b) / 2, Y1 + 0.14, 6.3), (b - a, 0.05, 7.7), panel, b=0)
    # viewer-side wall and the two ends
    g.box(((X0 + X1) / 2, Y0 - 0.15, H / 2), (X1 - X0, 0.3, H + 1), panel_l, b=0)
    g.box((X0 - 0.15, 1, H / 2 + 0.6), (0.3, 20, H + 2.4), panel, b=0)
    g.box((X1 + 0.15, 1, H / 2 + 0.6), (0.3, 20, H + 2.4), conc_d, b=0)

    # roof: solid decks between long skylights, glazing bars across each
    for i in range(int((X1 - X0) / BAY) + 1):
        x = X0 + i * BAY
        for ya, yb in ((Y0 - 0.3, 1), (1, Y1 + 0.3)):
            za, zb = slope(ya), slope(yb)
            ang = math.atan2(zb - za, yb - ya)
            L = math.hypot(zb - za, yb - ya)
            g.push(rot(ax=ang), (x + 1.65, (ya + yb) / 2, (za + zb) / 2 + 0.12))
            g.box((0, 0, 0), (3.3, L, 0.16), beam_l, b=0)
            for k in range(9):
                g.box((-1.5 + k * 0.375, 0, -0.11), (0.14, L, 0.07), beam_l, b=0.02, skip="+z")
            # skylight frame
            for sx in (1.65, 4.35):
                g.box((sx, 0, 0.1), (0.08, L, 0.3), beam, b=0)
            for k in range(1, 3):
                g.box((1.65 + k * 0.9, 0, 0.12), (0.045, L, 0.09), beam, b=0)
            for k in range(int(L / 1.25) + 1):
                g.box((3.0, -L / 2 + k * 1.25, 0.12), (2.7, 0.045, 0.07), beam, b=0)
            g.pop()
    # frames: columns, trusses, purlins
    for i in range(int((X1 - X0) / BAY)):
        x = X0 + 0.9 + i * BAY
        for y in (-7.4, 9.4):
            g.ibeam((x, y, 0.35), (x, y, slope(y) - 0.2), 0.34, 0.3, beam, 0.022, 0.034, up=(1, 0, 0))
            g.box((x, y, 0.18), (0.62, 0.62, 0.36), conc_d, b=0.03)
            g.box((x, y, 0.375), (0.5, 0.5, 0.03), steel_d, b=0.004)
            for a in (-0.19, 0.19):
                for b in (-0.19, 0.19):
                    g.cyl((x + a, y + b, 0.39), (x + a, y + b, 0.45), 0.02, steel, 6, b=0.004)
            if y < 0:  # painted guard
                g.box((x, y, 0.95), (0.42, 0.42, 1.1), lime if i % 2 else lime_d, b=0.02)
        bot = 7.75
        ys = np.linspace(-7.4, 9.4, 13)
        g.ibeam((x, -7.4, bot), (x, 9.4, bot), 0.16, 0.16, beam, 0.012, 0.016)
        g.ibeam((x, -7.4, slope(-7.4) - 0.12), (x, 1, slope(1) - 0.12), 0.16, 0.16, beam, 0.012, 0.016)
        g.ibeam((x, 1, slope(1) - 0.12), (x, 9.4, slope(9.4) - 0.12), 0.16, 0.16, beam, 0.012, 0.016)
        for k in range(12):
            a, b = ys[k], ys[k + 1]
            za, zb = (bot, slope(b) - 0.15) if k % 2 == 0 else (slope(a) - 0.15, bot)
            g.box((x, (a + b) / 2, (za + zb) / 2), (0.07, math.hypot(b - a, zb - za), 0.07), beam, b=0.006, R=rot(ax=math.atan2(zb - za, b - a)))
            if k:
                g.box((x, a, (bot + slope(a) - 0.12) / 2), (0.06, 0.06, slope(a) - bot - 0.12), beam, b=0.006)
        # diagonal knee
        for y, s in ((-7.4, 1), (9.4, -1)):
            g.box((x, y + s * 0.62, 7.15), (0.08, 1.7, 0.08), beam, b=0.006, R=rot(ax=s * math.radians(45)))
    # crane rails
    for y in (-6.7, 8.7):
        g.ibeam((X0 + 1, y, 6.95), (X1 - 1, y, 6.95), 0.42, 0.24, beam, 0.02, 0.03)
        g.box(((X0 + X1) / 2, y, 7.19), (X1 - X0 - 2, 0.06, 0.06), chrome, b=0.008)
    # travelling crane
    cx = 35.0
    for dx in (-0.55, 0.55):
        g.box((cx + dx, 1, 7.45), (0.3, 15.8, 0.55), lime, b=0.02)
    for y in (-6.7, 8.7):
        g.box((cx, y, 7.4), (2.3, 0.42, 0.34), steel_d, b=0.03)
    g.box((cx, 3.4, 7.85), (1.5, 1.1, 0.6), black, b=0.04)
    g.cyl((cx - 0.5, 3.4, 7.95), (cx + 0.5, 3.4, 7.95), 0.26, steel, 20, b=0.02)
    for d in (-0.09, 0.09):
        g.cyl((cx + d, 3.4, 5.2), (cx + d, 3.4, 7.6), 0.014, steel_d, 6, b=0)
    g.box((cx, 3.4, 5.02), (0.36, 0.2, 0.44), lime, b=0.04)
    g.pipe([(cx, 3.4, 4.8), (cx, 3.4, 4.62), (cx + 0.17, 3.4, 4.5), (cx + 0.1, 3.4, 4.3), (cx - 0.14, 3.4, 4.36)], 0.035, steel, 10, bend=0.07)

    # services: spiral duct, sprinklers, cable trays
    y, z = 7.4, 6.2
    g.cyl((X0 + 0.5, y, z), (70, y, z), 0.42, galv, 28, b=0.01)
    for x in np.arange(X0 + 2, 70, 1.5):
        g.cyl((x, y, z), (x + 0.05, y, z), 0.445, steel_d, 28, b=0.006)
    for x in np.arange(0, 68, 6):
        g.cyl((x + 2, y, z - 0.36), (x + 2, y, z - 0.75), 0.2, galv, 18, b=0.006, r1=0.27)
    for y, z, r, m in ((9.0, 5.5, 0.09, red), (9.0, 5.2, 0.06, white), (9.05, 4.95, 0.05, steel), (-6.1, 7.5, 0.06, red)):
        g.cyl((X0 + 0.5, y, z), (X1 - 0.5, y, z), r, m, 12, b=0)
        for x in np.arange(X0 + 1.5, X1 - 1, 3):
            g.cyl((x, y, z), (x + 0.07, y, z), r * 1.35, steel_d, 12, b=0.004)
    for y in (-2.0, 2.4):
        g.box(((X0 + X1) / 2, y, 7.45), (X1 - X0 - 2, 0.4, 0.02), steel, b=0)
        for s in (-0.2, 0.2):
            g.box(((X0 + X1) / 2, y + s, 7.5), (X1 - X0 - 2, 0.015, 0.1), steel, b=0)
        for k in range(4):
            g.cyl((X0 + 1, y - 0.12 + k * 0.07, 7.49), (X1 - 1, y - 0.12 + k * 0.07, 7.49), 0.025, (black, rubber, orange, black)[k], 6, b=0)

    # high-bay lamps
    for x, y, z in LAMPS:
        g.cyl((x, y, z + 0.5), (x, y, 7.7), 0.012, black, 6, b=0)
        g.push(None, (x, y, z))
        g.lathe([(0.0, 0.52), (0.09, 0.52), (0.11, 0.3), (0.2, 0.24), (0.36, 0.02), (0.38, 0.0)], black, 28, smooth=True)
        g.lathe([(0.37, 0.0), (0.34, 0.03), (0.19, 0.22)], white, 28)
        g.lathe([(0.0, 0.06), (0.32, 0.06)], lamp, 24)
        g.pop()
        g.add(*_disc(x, y, z + 0.05, 0.31), lamp)

    for (x, y, z), t in KEYS:
        d = np.array(t) - np.array((x, y, z))
        d /= np.linalg.norm(d)
        p = np.array((x, y, z))
        g.cyl(p - d * 0.42, p, 0.13, black, 20, b=0.02, r1=0.17)
        g.cyl(p - d * 0.03, p - d * 0.02, 0.15, lamp, 20, b=0)
        g.box((x, y - 0.1, z + 0.2), (0.05, 0.05, 0.4), black, b=0)
    # catwalk along the back
    cz, cy = 3.55, 8.3
    g.box((35, cy, cz), (76, 1.3, 0.05), steel_d, b=0)
    for s in (-0.65, 0.65):
        g.box((35, cy + s, cz - 0.06), (76, 0.07, 0.2), beam, b=0.006)
    for x in np.arange(-3, 73.5, 1.5):
        g.box((x, cy - 0.65, cz + 0.55), (0.04, 0.04, 1.1), lime, b=0.004)
    for h in (0.55, 1.1):
        g.cyl((-3, cy - 0.65, cz + h), (73, cy - 0.65, cz + h), 0.024, lime, 10, b=0)
    g.box((35, cy - 0.66, cz + 0.1), (76, 0.012, 0.14), lime, b=0)
    for x in np.arange(-2.1, 73, 6):
        g.box((x, cy + 0.6, cz - 0.6), (0.08, 1.6, 0.08), beam, b=0.006, R=rot(ax=math.radians(-42)))
        g.cyl((x + 1.6, cy - 0.35, cz - 0.16), (x + 3.4, cy - 0.35, cz - 0.16), 0.03, tube, 10, b=0.004)
        g.box((x + 2.5, cy - 0.35, cz - 0.1), (2.0, 0.12, 0.06), white, b=0.01)
    # stair
    for k in range(15):
        g.box((36.5 + k * 0.27, 7.1, 0.24 * (k + 1)), (0.28, 1.0, 0.04), steel_d, b=0.004)
    for s in (-0.5, 0.5):
        g.box((38.4, 7.1 + s, 1.85), (5.2, 0.05, 0.26), lime, b=0.004, R=rot(ay=-math.atan2(3.6, 4.05)))
        g.box((38.4, 7.1 + s, 2.85), (5.2, 0.045, 0.045), lime, b=0.004, R=rot(ay=-math.atan2(3.6, 4.05)))
        for k in range(0, 15, 3):
            g.box((36.6 + k * 0.27, 7.1 + s, 0.24 * (k + 1) + 0.5), (0.035, 0.035, 1.0), lime, b=0.004)

    # racks with boxes, uneven
    def rack(x0, n, y, levels=3):
        for i in range(n + 1):
            for s in (-0.5, 0.5):
                g.box((x0 + i * 2.7, y + s, 1.6), (0.09, 0.08, 3.2), navy, b=0.006)
            for k in range(5):
                g.box((x0 + i * 2.7, y, 0.4 + k * 0.6), (0.03, 1.05, 0.03), navy, b=0, R=rot(ax=(0.5 if k % 2 else -0.5)))
        for l in range(levels):
            zz = 0.18 + l * 1.12
            for i in range(n):
                for s in (-0.5, 0.5):
                    g.box((x0 + i * 2.7 + 1.35, y + s, zz), (2.62, 0.05, 0.12), orange, b=0.006)
                g.box((x0 + i * 2.7 + 1.35, y, zz + 0.07), (2.6, 1.0, 0.03), ply, b=0)
                x = x0 + i * 2.7 + 0.2
                while x < x0 + i * 2.7 + 2.3:
                    w, h, d = random.uniform(0.35, 0.8), random.uniform(0.3, 0.8), random.uniform(0.5, 0.85)
                    if x + w > x0 + i * 2.7 + 2.5:
                        break
                    if random.random() < 0.82:
                        m = random.choice([card, card, card, Mat("#8a6a48", 0.85, 0, CARD), white, black, lime_d])
                        c = (x + w / 2, y - 0.1 + random.uniform(-0.08, 0.08), zz + 0.09 + h / 2)
                        R = rot(az=random.uniform(-0.1, 0.1))
                        g.box(c, (w, d, h), m, b=0.008, R=R)
                        if m.kind == CARD or m is white:
                            BOXES.append((c, R, (w, d, h)))
                        if m is card:
                            g.push(R, c), g.box((0, -d / 2 - 0.001, 0), (0.06, 0.002, h), Mat("#c8b48c", 0.4), b=0), g.box((w * 0.22, -d / 2 - 0.001, h * 0.15), (0.12, 0.002, 0.09), white, b=0), g.pop()
                        if random.random() < 0.35 and h < 0.5:
                            g.box((x + w / 2 + 0.03, y - 0.08, zz + 0.09 + h + 0.13), (w * 0.7, d * 0.8, 0.26), card, b=0.008, R=rot(az=random.uniform(-0.25, 0.25)))
                    x += w + random.uniform(0.03, 0.2)
    rack(-4, 3, 6.2)
    rack(27.6, 3, 6.4)
    rack(47.5, 4, 6.4)
    rack(66, 2, 6.6)

    # ---------------------------------------------------------------- the belt
    g = near
    a, b = -8.5, 79.5
    solid = [(17.6, 26.4), (60.0, 65.0)]
    g.box(((a + b) / 2, 0, BELT_Z - 0.02), (b - a, 1.5, 0.03), Mat("#17181a", 0.62, 0, BELT), b=0)
    g.box(((a + b) / 2, 0, BELT_Z - 0.3), (b - a, 1.4, 0.02), Mat("#101112", 0.8, 0, RUBBER), b=0)
    for s in (-1, 1):
        g.box(((a + b) / 2, s * 0.86, BELT_Z - 0.13), (b - a, 0.09, 0.3), white, b=0.012)
        g.box(((a + b) / 2, s * 0.86, BELT_Z + 0.035), (b - a, 0.13, 0.03), steel, b=0.006)
        g.box(((a + b) / 2, s * 0.912, BELT_Z - 0.2), (b - a, 0.02, 0.05), lime, b=0.004)
        for x in np.arange(a + 0.3, b, 0.6):
            if any(p < x < q for p, q in solid):
                continue
            g.cyl((x, s * 0.9, BELT_Z - 0.09), (x, s * 0.93, BELT_Z - 0.09), 0.036, steel, 10, b=0.006)
        for x in np.arange(a + 1.5, b, 3):
            if any(p < x < q for p, q in solid):
                continue
            g.box((x, s * 0.78, (BELT_Z - 0.28) / 2), (0.11, 0.11, BELT_Z - 0.28), beam, b=0.008)
            g.cyl((x, s * 0.78, 0), (x, s * 0.78, 0.05), 0.12, steel_d, 18, b=0.01)
            g.box((x + 0.001, s * 0.78, 0.3), (0.13, 0.13, 0.05), steel, b=0.006)
    for x in np.arange(a + 1.5, b, 3):
        if not any(p < x < q for p, q in solid):
            g.box((x, 0, 0.3), (0.07, 1.5, 0.07), beam, b=0.006)
    for x in (5.2, 14.6, 33.4, 50.6, 70.6):  # drives and emergency stops
        g.cyl((x, -1.02, 0.52), (x + 0.62, -1.02, 0.52), 0.15, navy, 22, b=0.02)
        for k in range(8):
            g.cyl((x + 0.1 + k * 0.055, -1.02, 0.52), (x + 0.118 + k * 0.055, -1.02, 0.52), 0.165, navy, 22, b=0.003)
        g.box((x - 0.12, -1.0, 0.54), (0.26, 0.3, 0.4), steel_d, b=0.03)
        g.box((x + 1.2, -0.99, 0.74), (0.2, 0.13, 0.26), Mat("#e7c313", 0.4), b=0.015)
        g.cyl((x + 1.2, -1.05, 0.76), (x + 1.2, -1.11, 0.76), 0.055, red, 20, b=0.012)

    # ---------------------------------------------------------------- the press
    g.push(None, (22, 0, 0))
    L, D, HT = 8.4, 4.0, 4.7
    y0 = -D / 2
    # base and plinth
    g.box((0, 0, 0.12), (L + 0.5, D + 0.4, 0.24), steel_d, b=0.03)
    g.box((0, 0, 0.4), (L, D, 0.36), black, b=0.03)
    # front: panels round a big window, x from -2.6 to 2.2, z 1.05..3.15
    wx0, wx1, wz0, wz1 = -2.5, 1.7, 1.12, 3.2
    t = 0.3
    yf = y0 + t / 2
    g.box(((-L / 2 + wx0) / 2, yf, 2.45), (wx0 + L / 2, t, 3.8), lime, b=0.05)
    g.box(((L / 2 + wx1) / 2, yf, 2.45), (L / 2 - wx1, t, 3.8), lime, b=0.05)
    g.box(((wx0 + wx1) / 2, yf, (wz1 + 4.35) / 2), (wx1 - wx0, t, 4.35 - wz1), lime, b=0.05)
    g.box(((wx0 + wx1) / 2, yf, (wz0 + 0.55) / 2), (wx1 - wx0, t, wz0 - 0.55), lime, b=0.05)
    # window gasket and bolts
    for c, s in ((((wx0 + wx1) / 2, wz1 + 0.05), (wx1 - wx0 + 0.32, 0.14)), (((wx0 + wx1) / 2, wz0 - 0.05), (wx1 - wx0 + 0.32, 0.14)), ((wx0 - 0.09, (wz0 + wz1) / 2), (0.14, wz1 - wz0 + 0.2)), ((wx1 + 0.09, (wz0 + wz1) / 2), (0.14, wz1 - wz0 + 0.2))):
        g.box((c[0], y0 - 0.02, c[1]), (s[0], 0.1, s[1]), black, b=0.02)
    for k in range(9):
        for zz in (wz0 - 0.05, wz1 + 0.05):
            g.cyl((wx0 + 0.02 + k * (wx1 - wx0) / 8, y0 - 0.06, zz), (wx0 + 0.02 + k * (wx1 - wx0) / 8, y0 - 0.1, zz), 0.028, chrome, 6, b=0.006)
    # back, sides, roof
    g.box((0, -y0 - t / 2, 2.45), (L, t, 3.8), lime, b=0.05)
    for s in (-1, 1):
        for yy in (-1, 1):
            g.box((s * (L / 2 - 0.15), yy * (D / 4 + 0.49), 2.45), (0.3, D / 2 - 0.98, 3.8), lime, b=0.05)
        g.box((s * (L / 2 - 0.15), 0, 3.85), (0.3, 2.0, 1.0), lime, b=0.05)
        # mouth
        g.box((s * (L / 2 + 0.12), 0, 3.32), (0.55, 2.3, 0.16), black, b=0.03)
        for yy in (-1.1, 1.1):
            g.box((s * (L / 2 + 0.12), yy, 2.1), (0.55, 0.16, 2.5), black, b=0.03)
        g.box((s * (L / 2 + 0.42), 0, 3.32), (0.05, 1.9, 0.05), glow, b=0.01)
        for yy in (-1.1, 1.1):
            g.box((s * (L / 2 + 0.42), yy, 2.1), (0.05, 0.05, 2.2), glow, b=0.01)
    g.box((0, 0, 4.42), (L + 0.12, D + 0.12, 0.16), lime_d, b=0.04)
    g.box((-0.4, 0, 4.72), (5.4, 2.9, 0.5), lime, b=0.12)
    # inside: dark walls, light bars, guide pillars
    g.box((0, 1.55, 2.4), (L - 0.7, 0.06, 3.6), white, b=0)
    g.box((0, 0, 4.2), (L - 0.7, 3.3, 0.06), black, b=0)
    for x in (-2.35, -0.95, 0.45, 1.6):
        g.box((x, 1.48, 2.3), (0.09, 0.06, 2.2), glow, b=0.012)
    g.box((-0.4, -1.4, 3.42), (4.2, 0.08, 0.05), tube, b=0.01)
    for x in (-1.75, 0.95):
        for yy in (-0.98, 1.12):
            g.cyl((x, yy, 0.6), (x, yy, 4.15), 0.085, chrome, 24, b=0)
            g.cyl((x, yy, 0.6), (x, yy, 0.8), 0.16, steel_d, 24, b=0.02)
    # name plate: the wordmark, raised
    for word, zz in (("CONTENT", 2.93), ("FACTORY", 2.55)):
        V, F = fit(T(word, 1), 1.5)
        g.push(rot(ax=math.pi / 2), (2.98, y0, zz)), g.mesh2d(V, F, 0.045, black), g.pop()
    # control desk under the name
    g.box((2.98, y0 - 0.05, 1.35), (1.7, 0.14, 1.15), white, b=0.03)
    g.rbox((2.62, y0 - 0.13, 1.6), (0.78, 0.05, 0.46), 0.04, black, axis=1, b=0.012)
    for i in range(3):
        for j in range(2):
            m = (lime, red, white, steel, orange, lime)[i * 2 + j]
            x, zz = 3.24 + i * 0.17, 1.52 + j * 0.18
            g.cyl((x, y0 - 0.12, zz), (x, y0 - 0.15, zz), 0.056, steel_d, 18, b=0.008)
            g.cyl((x, y0 - 0.15, zz), (x, y0 - 0.185, zz), 0.042, m, 18, b=0.012)
    for i in range(7):
        g.box((2.98, y0 - 0.125, 0.92 + i * 0.05), (1.3, 0.02, 0.022), black, b=0.004)
    # left-hand door: hinges, handle, louvres, gauges
    g.rbox((-3.36, y0 - 0.02, 2.25), (1.25, 0.07, 2.5), 0.09, lime, axis=1, b=0.02)
    for zz in (1.35, 3.1):
        g.cyl((-3.98, y0 - 0.06, zz - 0.13), (-3.98, y0 - 0.06, zz + 0.13), 0.04, steel, 14, b=0.008)
    g.pipe([(-2.9, y0 - 0.04, 2.05), (-2.9, y0 - 0.15, 2.05), (-2.9, y0 - 0.15, 2.5), (-2.9, y0 - 0.04, 2.5)], 0.022, chrome, 10, bend=0.04)
    for i in range(9):
        g.box((-3.45, y0 - 0.06, 1.25 + i * 0.075), (0.75, 0.05, 0.028), lime_d, b=0.006, R=rot(ax=0.5))
    for i, x in enumerate((-3.68, -3.24)):
        g.cyl((x, y0 - 0.05, 3.05), (x, y0 - 0.12, 3.05), 0.15, chrome, 28, b=0.02)
        g.cyl((x, y0 - 0.12, 3.05), (x, y0 - 0.125, 3.05), 0.125, white, 28, b=0)
        g.box((x + 0.03, y0 - 0.13, 3.08), (0.012, 0.006, 0.12), red, b=0, R=rot(ay=0.7 - i * 1.3))
    # hazard strip along the foot
    stripes(g, -4.1, 3.95, y0 - 0.004, 0.6, 0.76, black)
    # roof plant: fans, stacks, pipes, beacon
    for x in (-2.2, -0.4, 1.4):
        g.push(None, (x, 0, 4.97))
        g.lathe([(0.62, 0), (0.62, 0.34), (0.56, 0.36), (0.52, 0.3), (0.52, 0.02)], steel_d, 32)
        g.cyl((0, 0, 0.02), (0, 0, 0.26), 0.13, black, 18, b=0.02)
        for k in range(6):
            g.box((0.3 * math.cos(k * 1.047), 0.3 * math.sin(k * 1.047), 0.17), (0.42, 0.16, 0.012), steel, b=0, R=rot(ax=0.5, az=k * 1.047))
        for k in range(8):
            g.box((0, 0, 0.35), (1.16, 0.012, 0.012), steel, b=0, R=rot(az=k * math.pi / 8))
        g.pop()
    for x, r, h in ((3.2, 0.3, 7.6), (3.75, 0.2, 7.2)):
        g.cyl((x, 0.9, 4.4), (x, 0.9, h), r, galv, 28, b=0.02)
        for zz in (5.2, 6.2):
            g.cyl((x, 0.9, zz), (x, 0.9, zz + 0.08), r + 0.04, steel_d, 28, b=0.01)
    for y, zz in ((-1.35, 5.1), (-1.55, 4.9)):
        g.pipe([(-3.7, y, 4.45), (-3.7, y, zz), (3.0, y, zz), (3.0, y, 4.45)], 0.07, chrome if zz > 5 else orange, 14, bend=0.2, flange=steel_d)
    g.pipe([(-3.4, 1.2, 4.4), (-3.4, 1.2, 6.6), (-3.4, 7.4, 6.6)], 0.22, galv, 20, bend=0.5, flange=steel_d)
    g.cyl((4.0, -1.8, 4.45), (4.0, -1.8, 4.75), 0.05, steel, 12, b=0.004)
    g.cyl((4.0, -1.8, 4.75), (4.0, -1.8, 4.93), 0.085, glow, 18, b=0.01)
    g.cyl((4.0, -1.8, 4.93), (4.0, -1.8, 4.97), 0.095, black, 18, b=0.01)
    g.pop()

    # ---------------------------------------------------------------- the reader: a white arch
    g.push(None, (44, 0, 0))
    for y in (-1.45, 1.45):
        g.rbox((0, y, 1.85), (1.5, 0.5, 3.7), 0.16, white, axis=2, b=0.03)
        g.box((0, y, 0.09), (1.7, 0.7, 0.18), steel_d, b=0.03)
        g.box((0, y - 0.255 * np.sign(y) * -1 * -1, 2.2), (0.1, 0.02, 2.4), glow, b=0.004)
        g.box((-0.42, y - 0.255 * np.sign(y), 2.2), (0.05, 0.02, 2.4), black, b=0.004)
        g.box((0.42, y - 0.255 * np.sign(y), 2.2), (0.05, 0.02, 2.4), black, b=0.004)
    g.rbox((0, 0, 3.72), (1.5, 3.4, 0.6), 0.16, white, axis=2, b=0.03)
    g.box((0, 0, 3.41), (0.1, 2.3, 0.02), glow, b=0.004)
    g.box((0, -1.72, 3.72), (1.0, 0.04, 0.3), black, b=0.01)
    for x in (-0.5, 0.5):
        g.box((x, -1.72, 1.2), (0.28, 0.03, 1.3), Mat("#b9bab3", 0.4), b=0.01)
        for k in range(10):
            g.box((x, -1.74, 0.72 + k * 0.1), (0.2, 0.02, 0.03), black, b=0.004)
    g.pipe([(0.3, 1.2, 4.0), (0.3, 1.2, 5.6), (0.3, 7.4, 5.6)], 0.12, black, 14, bend=0.3)
    g.pipe([(0.0, 1.2, 4.0), (0.0, 1.2, 5.9), (0.0, 7.4, 5.9)], 0.07, orange, 12, bend=0.3)
    g.pop()
    # score board frame, behind and past the arch (the page draws its face)
    g.push(rot(az=math.radians(-14)), (47.6, 3.3, 3.55))
    g.rbox((0, 0.12, 0), (4.9, 0.24, 2.75), 0.1, black, axis=1, b=0.02)
    for x in (-1.9, 1.9):
        g.box((x, 0.32, -0.9), (0.16, 0.16, 5.2), beam, b=0.01)
        g.box((x, 0.32, -3.48), (0.6, 0.9, 0.05), steel_d, b=0.01)
    g.pop()

    # ---------------------------------------------------------------- the sorter
    g.push(None, (53.5, 0, 0))
    g.box((0, 1.75, 0.5), (1.5, 0.9, 1.0), white, b=0.04)
    g.box((0, 1.75, 1.55), (1.2, 0.8, 1.1), lime, b=0.05)
    g.box((0, 1.33, 1.55), (0.8, 0.04, 0.7), black, b=0.02)
    g.cyl((-0.22, 1.36, 1.55), (-0.22, 1.18, 1.55), 0.11, steel_d, 22, b=0.02)
    g.cyl((0.22, 1.36, 1.55), (0.22, 1.18, 1.55), 0.11, steel_d, 22, b=0.02)
    g.pipe([(0.4, 2.1, 1.9), (0.7, 2.5, 2.4), (0.7, 7.0, 3.3)], 0.035, black, 10, bend=0.3)
    g.pipe([(0.3, 2.1, 1.95), (0.55, 2.6, 2.6), (0.55, 7.0, 3.5)], 0.028, Mat("#1c49c9", 0.45), 10, bend=0.3)
    # bin, open topped, towards the viewer
    g.push(None, (0.35, -2.55, 0))
    W, DD, HB = 2.9, 1.9, 1.0
    for s in (-1, 1):
        g.box((s * W / 2, 0, HB / 2 + 0.1), (0.05, DD, HB), navy, b=0.008)
        g.box((0, s * DD / 2, HB / 2 + 0.1), (W, 0.05, HB), navy, b=0.008)
        g.box((s * W / 2, 0, HB + 0.1), (0.11, DD + 0.1, 0.08), navy, b=0.012)
        g.box((0, s * DD / 2, HB + 0.1), (W + 0.1, 0.11, 0.08), navy, b=0.012)
        for k in range(5):
            g.box((-W / 2 + 0.3 + k * (W - 0.6) / 4, s * (DD / 2 + 0.04), HB / 2 + 0.1), (0.07, 0.06, HB - 0.1), navy, b=0.01)
        for q in (-1, 1):
            g.cyl((s * 1.15, q * 0.75 - 0.05, 0.08), (s * 1.15, q * 0.75 + 0.05, 0.08), 0.08, rubber, 16, b=0.01)
    g.box((0, 0, 0.14), (W, DD, 0.05), navy, b=0)
    tile = Mat("#26282b", 0.3, 0, GLOSS)
    for i in range(9):  # what is already in there
        g.rbox((random.uniform(-0.85, 0.85), random.uniform(-0.3, 0.3), 0.3 + i * 0.075), (0.85, 1.25, 0.07), 0.06, tile, axis=2, b=0.01, R=rot(random.uniform(-0.25, 0.25), random.uniform(-0.25, 0.25), random.uniform(0, 3)))
    V, F = T("STOPPED", 0.42)
    g.push(rot(ax=math.pi / 2), (0, -DD / 2 - 0.078, 0.58)), g.mesh2d(V, F, 0.004, white), g.pop()
    g.pop()
    g.pop()

    # ---------------------------------------------------------------- the copier
    g.push(None, (62.5, 0, 0))
    g.box((0, 0, 0.12), (5.3, 3.8, 0.24), steel_d, b=0.03)
    g.box((0, 0, 0.42), (5.0, 3.5, 0.4), black, b=0.03)
    for y in (-1.42, 1.42):
        g.rbox((0, y, 2.1), (5.0, 0.66, 3.0), 0.2, lime, axis=2, b=0.05)
    g.rbox((0, 0, 3.72), (5.0, 3.5, 0.66), 0.2, lime, axis=2, b=0.06)
    for s in (-1, 1):
        g.box((s * 2.52, 0, 3.32), (0.3, 2.2, 0.12), black, b=0.03)
        for y in (-1.06, 1.06):
            g.box((s * 2.52, y, 2.15), (0.3, 0.1, 2.3), black, b=0.03)
        g.box((s * 2.68, 0, 3.32), (0.04, 2.0, 0.05), glow, b=0.01)
    # three round windows in a row: one becomes three
    for i, x in enumerate((-1.45, 0.0, 1.45)):
        g.push(rot(ax=math.pi / 2), (x, -1.75, 2.15))
        g.lathe([(0.56, 0), (0.56, 0.07), (0.5, 0.1), (0.44, 0.07), (0.44, -0.04)], chrome, 40)
        g.lathe([(0.0, -0.01), (0.45, -0.01)], black, 40)
        g.pop()
        g.push(rot(ax=math.pi / 2), (x, -1.745, 2.15))
        g.add(*_ring(0.24, 0.33, 40, 0.012), glow)
        g.pop()
        for k in range(8):
            g.cyl((x + 0.53 * math.cos(k * 0.785), -1.83, 2.15 + 0.53 * math.sin(k * 0.785)), (x + 0.53 * math.cos(k * 0.785), -1.86, 2.15 + 0.53 * math.sin(k * 0.785)), 0.02, steel_d, 6, b=0.004)
    V, F = T("MORE OF THIS", 0.34)
    g.push(rot(ax=math.pi / 2), (0, -1.75, 1.14)), g.mesh2d(V, F, 0.012, black), g.pop()
    stripes(g, -2.2, 2.1, -1.754, 0.68, 0.82, black)
    g.pipe([(-1.4, 0, 4.0), (-1.4, 0, 5.4), (-1.4, 7.4, 5.4)], 0.2, galv, 20, bend=0.45, flange=steel_d)
    g.box((0.9, 0, 4.2), (1.5, 1.8, 0.34), steel_d, b=0.05)
    for k in range(9):
        g.box((0.9, -0.92, 4.08 + k * 0.03), (1.3, 0.02, 0.014), black, b=0)
    g.cyl((2.2, -1.4, 4.04), (2.2, -1.4, 4.35), 0.045, steel, 12, b=0.004)
    g.cyl((2.2, -1.4, 4.35), (2.2, -1.4, 4.53), 0.08, glow, 18, b=0.01)
    g.pop()

    # ---------------------------------------------------------------- the wall and the desk
    g.push(None, (84.2, 0, 0))
    g.box((0.25, 1.0, 4.65), (0.3, 16.6, 7.5), black, b=0.03)
    for y in np.linspace(-6.9, 8.9, 8):
        g.box((0.75, y, 4.3), (0.3, 0.2, 8.6), beam, b=0.01)
    g.box((-0.3, 0, 0.45), (1.0, 17, 0.9), conc_d, b=0.04)
    g.pop()
    g.box((79.7, 0, 1.0), (1.0, 2.6, 2.0), black, b=0.05)  # the belt's end
    g.box((79.18, 0, 1.55), (0.05, 1.7, 0.05), glow, b=0.01)
    # the dial's desk
    g.push(rot(az=math.radians(DESK_AZ)), DESK)
    g.rbox((0, 0, 0.42), (0.75, 1.5, 0.84), 0.1, white, axis=2, b=0.02)
    g.box((0, 0, 0.05), (0.9, 1.65, 0.1), steel_d, b=0.02)
    g.push(rot(ay=math.radians(-DESK_TILT)), (0, 0, 0.98))
    g.rbox((0, 0, 0), (0.95, 1.75, 0.13), 0.12, black, axis=2, b=0.02)
    g.cyl((0, 0, 0.06), (0, 0, 0.09), 0.42, steel_d, 56, b=0.012)
    for k in range(31):
        a = math.radians(-135 + k * 9)
        big = k % 5 == 0
        r0, r1 = (0.345, 0.405) if big else (0.365, 0.4)
        c = ((r0 + r1) / 2 * math.cos(a), (r0 + r1) / 2 * math.sin(a), 0.0925)
        g.box(c, (r1 - r0, 0.016 if big else 0.007, 0.004), lime if big else white, b=0, R=rot(az=a))
    for i in range(4):
        g.cyl((-0.26 + i * 0.13, 0.62, 0.06), (-0.26 + i * 0.13, 0.62, 0.1), 0.035, (red, orange, white, lime)[i], 18, b=0.01)
        g.box((-0.26 + i * 0.13, -0.63, 0.075), (0.05, 0.13, 0.02), steel, b=0.004)
        g.box((-0.26 + i * 0.13, -0.66 + 0.02 * i, 0.1), (0.03, 0.03, 0.05), white, b=0.008)
    g.pop()
    g.pop()

    # ---------------------------------------------------------------- clutter near the viewer
    def pallet(x, y, az=0.0, load=0):
        g.push(rot(az=az), (x, y, 0))
        for k in range(7):
            g.box((-0.54 + k * 0.18, 0, 0.13), (0.12, 0.8, 0.02), ply, b=0.003)
        for yy in (-0.35, 0, 0.35):
            g.box((0, yy, 0.06), (1.2, 0.09, 0.1), ply, b=0.004)
        if load:
            zz = 0.145
            for l in range(load):
                for i in range(3):
                    for j in range(2):
                        if l == load - 1 and random.random() < 0.35:
                            continue
                        h = 0.34
                        pc, pr = (-0.39 + i * 0.39 + random.uniform(-0.01, 0.01), -0.2 + j * 0.4, zz + h / 2), rot(az=random.uniform(-0.03, 0.03))
                        g.box(pc, (0.375, 0.385, h), card, b=0.008, R=pr)
                        if j == 0:
                            R0, t0 = g.stack[-1]
                            BOXES.append((R0 @ np.array(pc) + t0, R0 @ pr, (0.375, 0.385, h)))
                        g.box((-0.39 + i * 0.39, -0.2 + j * 0.4, zz + h + 0.001), (0.05, 0.386, 0.002), Mat("#c8b48c", 0.4), b=0)
                zz += 0.35
        g.pop()

    for p in ((3.2, 3.4, 0.05, 3), (4.7, 3.6, -0.08, 2), (14.2, 3.5, 0.02, 3), (29.6, 3.7, 0.1, 2), (39.0, 3.4, 0.0, 3), (40.4, 3.7, 0.12, 1), (57.6, 3.5, -0.06, 3), (69.5, 3.8, 0.1, 2), (2.0, -7.9, 0.1, 2), (38.2, -7.9, 0.05, 3), (57.5, -7.8, -0.1, 2)):
        pallet(*p)
    for x, y in ((28.6, -7.7), (29.25, -7.95), (28.9, -8.3), (48.9, 4.6), (49.6, 4.5), (71.0, 5.4)):  # drums
        m = random.choice([navy, orange, lime_d, navy])
        g.cyl((x, y, 0), (x, y, 0.88), 0.29, m, 28, b=0.02)
        for zz in (0.28, 0.58):
            g.cyl((x, y, zz), (x, y, zz + 0.035), 0.302, m, 28, b=0.012)
        g.cyl((x + 0.12, y, 0.875), (x + 0.12, y, 0.9), 0.04, steel, 12, b=0.004)
    for x in (16.7, 27.3, 41.6, 46.5, 59.4, 65.7):  # bollards
        g.cyl((x, -3.05, 0), (x, -3.05, 0.95), 0.075, lime, 20, b=0.03)
        for zz in (0.35, 0.6):
            g.cyl((x, -3.05, zz), (x, -3.05, zz + 0.1), 0.0765, black, 20, b=0)
        g.cyl((x, -3.05, 0), (x, -3.05, 0.015), 0.14, steel_d, 20, b=0.004)
    for x in (12.5, 30.4, 56.2):  # electrical cabinets on the back wall
        g.box((x, 10.55, 1.1), (1.7, 0.5, 2.0), Mat("#a9aca6", 0.45), b=0.015)
        g.box((x, 10.29, 1.1), (0.012, 0.01, 1.9), black, b=0)
        g.box((x + 0.12, 10.27, 1.1), (0.03, 0.04, 0.18), steel, b=0.006)
        g.box((x - 0.45, 10.29, 1.6), (0.2, 0.01, 0.18), Mat("#e7c313", 0.5), b=0)
        g.pipe([(x - 0.4, 10.6, 2.1), (x - 0.4, 10.6, 4.95)], 0.045, steel, 10)
    for x in (15.6, 45.9):  # extinguishers on columns
        g.cyl((x, -7.15, 0.75), (x, -7.15, 1.2), 0.08, red, 18, b=0.03)
        g.cyl((x, -7.15, 1.2), (x, -7.15, 1.28), 0.03, black, 10, b=0.004)
    # robot plinth at the intake, and its crates
    g.cyl((10.6, 2.35, 0), (10.6, 2.35, 0.3), 0.52, steel_d, 36, b=0.03)
    for k in range(8):
        g.cyl((10.6 + 0.44 * math.cos(k * 0.785 + 0.2), 2.35 + 0.44 * math.sin(k * 0.785 + 0.2), 0.3), (10.6 + 0.44 * math.cos(k * 0.785 + 0.2), 2.35 + 0.44 * math.sin(k * 0.785 + 0.2), 0.34), 0.03, chrome, 6, b=0.006)
    g.push(None, (12.4, 2.75, 0))
    for zz in (0.15, 0.42, 0.69):
        for s in (-1, 1):
            g.box((0, s * 0.62, zz), (1.4, 0.03, 0.2), ply, b=0.004)
            g.box((s * 0.69, 0, zz), (0.03, 1.24, 0.2), ply, b=0.004)
    for a in (-1, 1):
        for b_ in (-1, 1):
            g.box((a * 0.65, b_ * 0.58, 0.42), (0.07, 0.07, 0.84), ply, b=0.004)
    g.box((0, 0, 0.72), (1.34, 1.2, 0.04), card, b=0)
    g.pop()
    # gantry sign over the gate
    g.push(None, (0.0, 0, 0))
    for y in (-2.35, 2.35):
        g.box((1.2, y, 2.35), (0.22, 0.22, 4.7), beam, b=0.012)
        g.box((1.2, y, 0.02), (0.5, 0.5, 0.04), steel_d, b=0.008)
    g.box((1.2, 0, 4.6), (0.22, 4.9, 0.22), beam, b=0.012)
    g.pop()
    return fl, near, shell


DESK, DESK_AZ, DESK_TILT = (75.2, -3.55, 0.0), 14.0, 24.0


def fit(vf, width):
    V, F = vf
    V = V - (V.min(0) + V.max(0)) / 2
    return V * width / np.ptp(V[:, 0]), F


def stripes(g, x0, x1, y, z0, z1, mat, step=0.3):
    """Slanted bars on a face that looks towards the viewer."""
    n = int((x1 - x0) / step)
    k = z1 - z0
    for i in range(n):
        x = x0 + i * step
        g.add([(x, y, z0), (x + step / 2, y, z0), (x + step / 2 + k, y, z1), (x + k, y, z1)], [(0, -1, 0)] * 4, [(0, 1, 2), (0, 2, 3)], mat)


def labels():
    """Everything printed: notices, plates, gauges, stencils, cartons' labels, drips and scuffs."""
    from textures import CELLS as C
    g, r = Geo(), random.Random(4)
    # press
    y = -2.0045
    g.decal((19.85, y, 3.77), 0.74, C["pinch"]), g.decal((21.55, y, 3.76), 1.75, C["stencil"]), g.decal((23.3, y, 3.77), 0.92, C["plate"])
    g.decal((18.42, y - 0.054, 2.38), 0.52, C["hot"])
    for x in (18.32, 18.76):
        g.decal((x, -2.1275, 3.05), 0.25, C["gauge"])
    g.decal((24.62, -2.159, 1.6), 0.7, C["panel"], h=0.4, glow=1)
    for x, w in ((19.4, 2.9), (22.6, 3.1), (25.0, 2.2)):
        g.decal((x, y + 0.001, 3.86), w, C["drips"], h=0.95)
    # reader
    g.decal((44, -1.704, 2.86), 1.24, C["reader"]), g.decal((44, -1.704, 2.25), 0.56, C["checks"])
    # copier
    y = -1.7535
    g.decal((60.62, y, 1.5), 0.6, C["pinch"]), g.decal((64.42, y, 1.52), 0.4, C["volt"])
    g.decal((61.6, y + 0.001, 2.98), 2.6, C["drips"], h=0.8), g.decal((63.8, y + 0.001, 3.0), 1.9, C["drips"], h=0.75)
    # belt sides
    for x in (8.4, 13.3, 28.6, 38.6, 49.4, 57.2, 68.8, 73.6):
        g.decal((x, -0.9068, 0.865), 0.66, C["sort"], h=0.14) if x in (49.4, 57.2) else None
        g.decal((x + 0.8, -0.9066, 0.83), 1.9, C["scuff"], h=0.24)
    for x in (12.5, 30.4, 56.2):
        g.decal((x + 0.42, 10.284, 1.55), 0.32, C["volt"])
    # floor
    g.decal((21.8, -3.78, 0.0065), 2.6, C["bay"], flat=True), g.decal((62.5, -3.85, 0.0065), 2.6, C["bay"], flat=True), g.decal((8.2, -3.5, 0.0065), 2.4, C["stencil"], flat=True)
    for x, yy, a in ((3, -4.6, 0.1), (14.5, -5.3, 0.3), (27.5, -4.4, -0.1), (35, -5.6, 0.05), (47, -4.9, 0.2), (56, -4.6, -0.2), (69, -5.2, 0.1), (74, -5.6, -0.3)):
        g.decal((x, yy, 0.006), 4.6, C["scuff"], h=2.0, az=a, flat=True)
    # cartons
    for c, R, (w, d, h) in BOXES:
        def stick(dx, dz, width, name):
            cw, ch = C[name][2:]
            k = min(1.0, (h - 0.04) / (width * ch / cw), (w - 0.04) / width)
            dx, dz = np.clip(dx, -(w - width * k) / 2 + 0.01, (w - width * k) / 2 - 0.01), np.clip(dz, -(h - width * k * ch / cw) / 2 + 0.01, (h - width * k * ch / cw) / 2 - 0.01)
            g.push(R, c), g.decal((dx, -d / 2 - 0.0035, dz), width * k, C[name]), g.pop()
        q = r.random()
        if q < 0.5:
            stick(w * 0.2, h * 0.1, 0.23, "parcel")
        elif q < 0.68:
            stick(-w * 0.24, 0, 0.17, "fragile")
        elif q < 0.8:
            stick(w * 0.25, -h * 0.2, 0.17, "barcode")
        if r.random() < 0.34:
            stick(-w * 0.3, h * 0.12, 0.13, "up")
    return g


def _disc(x, y, z, r, k=24):
    a = np.linspace(0, 2 * math.pi, k, endpoint=False)
    V = np.r_[[(x, y, z)], np.c_[x + r * np.cos(a), y + r * np.sin(a), np.full(k, z)]]
    return V, np.tile([0, 0, -1.0], (k + 1, 1)), [(0, i + 1, (i + 1) % k + 1) for i in range(k)]


def _ring(r0, r1, k, z):
    a = np.linspace(0, 2 * math.pi, k + 1)
    V = np.r_[np.c_[r0 * np.cos(a), r0 * np.sin(a), np.full(k + 1, z)], np.c_[r1 * np.cos(a), r1 * np.sin(a), np.full(k + 1, z)]]
    q = np.arange(k)
    return V, np.tile([0, 0, 1.0], (2 * k + 2, 1)), np.r_[np.c_[q, q + 1, q + k + 1], np.c_[q + 1, q + k + 2, q + k + 1]]


# -------------------------------------------------------------------- things that move
def movers(font):
    out = {"decals": labels()}
    T = lambda s, size: text_mesh(s, size, font)
    W = lambda s, size, fat=0.022: text_mesh(s, size, f"{os.path.dirname(os.path.abspath(__file__))}/orbitron-black.ttf", fat)    # the factory's own lettering; T is what the brands use

    def new(name):
        out[name] = Geo()
        return out[name]

    # a post: 1 x 1.78 m, origin at the middle of the panel; the page stretches it to other formats
    g = new("slab")
    g.rbox((0, 0, 0), (1.0, 0.07, 1.78), 0.085, Mat("#1b1c1f", 0.28, 0.6, METAL), axis=1, b=0.012, seg=6)
    g = new("foot")
    g.rbox((0, 0, 0.05), (0.62, 0.34, 0.1), 0.05, black, axis=2, b=0.014)
    g.box((0, -0.172, 0.05), (0.42, 0.012, 0.03), Mat("#ffffff", 0.3, 0, GLOW), b=0.004)

    # products, about 0.9 m tall so they read as heroes
    g = new("lamp")
    o = Mat("#ff7a14", 0.12, 0, GLOSS, 1.0)
    g.lathe([(0, 0), (0.17, 0), (0.2, 0.03), (0.27, 0.16), (0.28, 0.26), (0.2, 0.38), (0.13, 0.45), (0.13, 0.52)], o, 44, smooth=True)
    g.lathe([(0.0, 1.0), (0.14, 0.99), (0.28, 0.93), (0.39, 0.8), (0.44, 0.63), (0.45, 0.52), (0.43, 0.5)], o, 48, smooth=True)
    g.lathe([(0.43, 0.5), (0.4, 0.56), (0.0, 0.62)], Mat("#ffd9a0", 0.3, 0, LAMP, 1), 40)
    g = new("speaker")
    v = Mat("#5b2fc4", 0.42, 0, GLOSS, 0.0)
    g.rbox((0, 0, 0.42), (0.86, 0.42, 0.84), 0.2, v, axis=1, b=0.05, seg=8)
    g.rbox((0, -0.205, 0.42), (0.7, 0.04, 0.68), 0.14, Mat("#3f1f94", 0.75, 0, RUBBER), axis=1, b=0.012, seg=8)
    for i in range(13):
        for j in range(13):
            x, z = (i - 6) * 0.048, (j - 6) * 0.048
            if abs(x) + abs(z) < 0.46:
                g.push(rot(ax=math.pi / 2), (x, -0.2255, 0.42 + z)), g.add(*_dot(0.012), Mat("#170a40", 0.9)), g.pop()
    g.cyl((-0.25, -0.2, 0.69), (-0.25, -0.25, 0.69), 0.055, Mat("#ff3d6e", 0.3, 0, GLOSS), 24, b=0.014)
    g = new("sauce")
    s = Mat("#c5240c", 0.08, 0, GLOSS, 0.2)
    g.lathe([(0, 0), (0.2, 0), (0.235, 0.03), (0.24, 0.08), (0.24, 0.56), (0.21, 0.65), (0.12, 0.72), (0.095, 0.76), (0.095, 0.84)], s, 44, smooth=True)
    g.lathe([(0.115, 0.82), (0.12, 0.83), (0.12, 0.99), (0.108, 1.0), (0, 1.0)], black, 32)
    lab = Mat("#efe3cb", 0.7)
    a = np.linspace(-math.pi * 0.85, -math.pi * 0.15, 25)
    ring = np.c_[np.cos(a), np.sin(a), np.zeros(25)]
    V = np.r_[ring * 0.243 + [0, 0, 0.16], ring * 0.243 + [0, 0, 0.5]]
    q = np.arange(24)
    g.add(V, np.r_[ring, ring], np.r_[np.c_[q, q + 1, q + 25], np.c_[q + 1, q + 26, q + 25]], lab)
    V2, F2 = T("ZUBBO", 0.135)
    th = -math.pi / 2 + V2[:, 0] / 0.245
    g.add(np.c_[0.2455 * np.cos(th), 0.2455 * np.sin(th), V2[:, 1] + 0.33], np.c_[np.cos(th), np.sin(th), np.zeros(len(th))], F2, Mat("#b3170f", 0.6))
    g = new("serum")
    fr = Mat("#e8cfd2", 0.2, 0, GLOSS, 0.12)
    pk = Mat("#e0286f", 0.22, 0, GLOSS)
    g.rbox((0, 0, 0.27), (0.5, 0.36, 0.54), 0.1, fr, axis=2, b=0.05, seg=8)
    g.lathe([(0.13, 0.53), (0.13, 0.6)], fr, 32)
    g.lathe([(0.15, 0.58), (0.155, 0.59), (0.155, 0.74), (0.14, 0.76), (0.075, 0.77)], pk, 32)
    g.lathe([(0.075, 0.76), (0.085, 0.8), (0.085, 0.9), (0.065, 0.97), (0, 1.0)], pk, 28, smooth=True)
    V2, F2 = T("ovvie", 0.13)
    g.push(rot(ax=math.pi / 2), (0, -0.182, 0.27)), g.mesh2d(V2, F2, 0.002, Mat("#a3164e", 0.5)), g.pop()

    # robot arm: joints at each part's origin, arm along +x at rest
    g = new("r_base")
    g.cyl((0, 0, 0), (0, 0, 0.32), 0.36, orange, 36, b=0.03)
    g.rbox((0, 0, 0.62), (0.52, 0.62, 0.66), 0.16, orange, axis=1, b=0.03)
    for s in (-1, 1):
        g.cyl((0, s * 0.31, 0.72), (0, s * 0.37, 0.72), 0.24, black, 32, b=0.02)
    g.box((-0.36, 0, 0.5), (0.3, 0.36, 0.4), black, b=0.04)
    g = new("r_upper")  # 1.15 long
    g.rbox((0.575, 0, 0), (1.55, 0.24, 0.4), 0.19, orange, axis=1, b=0.03, seg=8)
    g.box((0.575, -0.125, 0), (0.7, 0.02, 0.17), black, b=0.006)
    for x in (0, 1.15):
        g.cyl((x, -0.19, 0), (x, 0.19, 0), 0.15, steel_d, 28, b=0.02)
    g = new("r_fore")  # 1.05 long
    g.rbox((0.02, 0, 0.02), (0.46, 0.42, 0.42), 0.12, orange, axis=1, b=0.03)
    g.cyl((0.2, 0, 0.03), (0.95, 0, 0), 0.13, orange, 28, b=0.02, r1=0.095)
    g.cyl((0.92, 0, 0), (1.05, 0, 0), 0.105, steel_d, 28, b=0.01)
    g.pipe([(-0.1, 0.16, 0.2), (0.3, 0.2, 0.3), (0.85, 0.12, 0.2), (1.0, 0.04, 0.1)], 0.03, black, 10, bend=0.2)
    g = new("r_hand")  # points down -z; grips at 0.42 below
    g.cyl((0, -0.12, 0), (0, 0.12, 0), 0.1, steel_d, 26, b=0.015)
    g.cyl((0, 0, -0.05), (0, 0, -0.2), 0.075, steel, 24, b=0.01)
    g.box((0, 0, -0.23), (0.62, 0.14, 0.08), black, b=0.015)
    g = new("r_finger")
    g.box((0, 0, -0.36), (0.05, 0.1, 0.24), steel, b=0.01)
    g.box((-0.03, 0, -0.44), (0.03, 0.12, 0.12), rubber, b=0.008)

    g = new("ram")  # the press head
    g.box((0, 0.05, 0.3), (2.9, 1.9, 0.34), lime, b=0.04)
    g.box((0, 0.05, 0.1), (2.7, 1.7, 0.1), steel, b=0.01)
    g.box((0, -0.92, 0.3), (1.9, 0.02, 0.14), black, b=0)
    for x in (-0.8, 0, 0.8):
        g.cyl((x, 0.05, 0.45), (x, 0.05, 1.9), 0.13, chrome, 28, b=0)
    g = new("pusher")
    g.box((0, 0, 0), (0.95, 0.09, 0.75), black, b=0.02)
    g.box((0, -0.055, 0), (0.9, 0.03, 0.7), lime, b=0.01)
    for x in (-0.22, 0.22):
        g.cyl((x, 0.03, 0), (x, 1.75, 0), 0.055, chrome, 20, b=0)
    # the name over the gate: letters of light in dark trays, facing back up the line (-x)
    for name, word in (("sign_a", "CONTENT"), ("sign_b", "FACTORY")):
        g = new(name)
        V, F = fit(W(word, 1), 4.7)
        g.push(np.array([[0, 0, -1.0], [-1, 0, 0], [0, 1, 0]]))
        g.mesh2d(V, F, 0.12, black)
        g.push(None, (0, 0, 0.122)), g.mesh2d(V, F, 0, Mat("#fff3df", 0.3, 0, LAMP)), g.pop()
        for x in (-1.6, 1.6):
            g.box((x, 0, -0.05), (0.06, np.ptp(V[:, 1]) * 1.25, 0.06), beam, b=0.004)
        g.pop()
    g = new("dial")
    pts = []
    for k in range(120):
        a = 2 * math.pi * k / 120
        r = 0.3 + 0.008 * math.copysign(1, math.sin(a * 30))
        pts.append((r * math.cos(a), r * math.sin(a)))
    g.prism(pts, 0.0, 0.15, Mat(LIME, 0.3, 0, PAINT, 0.1), b=0.016)
    g.lathe([(0.0, 0.142), (0.2, 0.146), (0.235, 0.152), (0.25, 0.151)], Mat("#cfe300", 0.24, 0, PAINT), 60, smooth=True)
    g.box((0.21, 0, 0.153), (0.14, 0.026, 0.012), black, b=0.004)
    out["dial"] = g
    crew(out, T)
    hotline(out, W)
    return out


def crew(out, T):
    """The seven who work here: a body, an arm, a wheel, hats and things to carry. White paint takes each one's colour on the page."""
    def new(name):
        out[name] = Geo()
        return out[name]

    shell, dark = Mat("#ffffff", 0.2, 0, GLOSS), Mat("#141517", 0.3, 0, GLOSS)
    g = new("bot")  # stands on its wheel at 0; head centre at 0.86, looking at -y
    g.lathe([(0.0, 0.2), (0.15, 0.2), (0.235, 0.26), (0.262, 0.36), (0.245, 0.47), (0.17, 0.545), (0.1, 0.57)], shell, 40, smooth=True)
    g.lathe([(0.262, 0.31), (0.27, 0.315), (0.27, 0.345), (0.262, 0.35)], dark, 40)
    g.cyl((0, 0, 0.55), (0, 0, 0.66), 0.075, dark, 24, b=0.01)
    g.rbox((0, 0, 0.86), (0.72, 0.46, 0.46), 0.19, shell, axis=1, b=0.07, seg=9)
    g.rbox((0, -0.222, 0.86), (0.6, 0.05, 0.35), 0.145, dark, axis=1, b=0.018, seg=9)
    for s in (-1, 1):
        g.cyl((s * 0.345, 0, 0.86), (s * 0.4, 0, 0.86), 0.1, dark, 26, b=0.018)
        g.cyl((s * 0.25, 0, 0.44), (s * 0.29, 0, 0.44), 0.06, dark, 20, b=0.012)
    g.cyl((0, -0.245, 0.39), (0, -0.268, 0.39), 0.045, Mat("#e7ff07", 0.3, 0, GLOW), 20, b=0.006)
    g = new("bot_arm")  # from the shoulder down
    g.pipe([(0, 0, 0), (0.03, 0, -0.1), (0.02, -0.03, -0.24)], 0.034, dark, 12, bend=0.06)
    g.lathe([(0.0, -0.325), (0.045, -0.31), (0.064, -0.27), (0.05, -0.23), (0.0, -0.215)], shell, 22, smooth=True)
    g = new("bot_wheel")
    t = np.linspace(-math.pi / 2, math.pi / 2, 15)
    g.lathe([(0.17 * math.cos(a), 0.17 * math.sin(a)) for a in t], Mat("#1b1c1e", 0.6, 0, RUBBER), 32, smooth=True)
    g.push(rot(ax=math.pi / 2))
    for s in (-1, 1):
        g.cyl((0, 0, s * 0.13), (0, 0, s * 0.166), 0.07, Mat("#e7ff07", 0.25, 0, GLOSS), 20, b=0.01)
    g.pop()
    # hats: the crown of the head is at 0
    g = new("hat_hard")
    g.lathe([(0.34, 0.0), (0.345, 0.012), (0.27, 0.03), (0.262, 0.1), (0.2, 0.19), (0.1, 0.228), (0.0, 0.235)], Mat("#ffc21a", 0.16, 0, GLOSS), 40, smooth=True)
    g.rbox((0, 0, 0.13), (0.07, 0.5, 0.25), 0.1, Mat("#ffc21a", 0.16, 0, GLOSS), axis=0, b=0.012, seg=8)
    g = new("hat_phones")
    a = np.linspace(0.0, math.pi, 15)
    g.pipe([(0.42 * math.cos(q), 0, -0.23 + 0.32 * math.sin(q)) for q in a], 0.03, dark, 12, bend=0.02)
    for s in (-1, 1):
        g.cyl((s * 0.375, 0, -0.23), (s * 0.475, 0, -0.23), 0.135, Mat("#ff3d6e", 0.2, 0, GLOSS), 30, b=0.03)
    g = new("hat_beanie")
    g.lathe([(0.315, -0.03), (0.33, 0.0), (0.325, 0.05), (0.305, 0.06), (0.28, 0.14), (0.19, 0.24), (0.06, 0.285), (0.0, 0.29)], Mat("#5b2fc4", 0.9, 0, RUBBER), 36, smooth=True)
    g.push(None, (0, 0, 0.33)), g.lathe([(0.075 * math.cos(q), 0.075 * math.sin(q)) for q in t], Mat("#f4efe4", 0.95, 0, RUBBER), 20, smooth=True), g.pop()
    g = new("hat_party")
    for i, c in enumerate(("#ff3d6e", "#e7ff07", "#ff3d6e", "#e7ff07", "#ff3d6e")):
        r0, r1 = 0.2 * (1 - i / 5), 0.2 * (1 - (i + 1) / 5)
        g.lathe([(r0, i * 0.086), (r1, (i + 1) * 0.086)], Mat(c, 0.35, 0, GLOSS), 30)
    g = new("hat_crown")
    for k in range(7):
        g.push(rot(az=2 * math.pi * k / 7))
        g.box((0, -0.21, 0.06), (0.2, 0.02, 0.12), Mat("#f7b21c", 0.14, 1, METAL), b=0.004)
        g.cyl((0, -0.21, 0.11), (0, -0.21, 0.23), 0.06, Mat("#f7b21c", 0.14, 1, METAL), 18, b=0.0, r1=0.004)
        g.pop()
    g = new("mop")
    g.cyl((0, 0, 0.12), (0, 0, 1.25), 0.017, ply, 12, b=0.0)
    for k in range(16):
        q = 2 * math.pi * k / 16
        g.pipe([(0, 0, 0.17), (0.07 * math.cos(q), 0.07 * math.sin(q), 0.13), (0.17 * math.cos(q), 0.17 * math.sin(q), 0.018)], 0.017, Mat("#e9e4d8", 0.95, 0, RUBBER), 7, bend=0.03)
    g = new("carton")
    g.box((0, 0, 0), (0.44, 0.34, 0.3), card, b=0.008)
    g.box((0, 0, 0.151), (0.06, 0.342, 0.002), Mat("#d8c39a", 0.3), b=0)
    # the mirror ball: real facets
    g = new("ball")
    R, rows = 0.62, 17
    for i in range(rows):
        p0, p1 = math.pi * (i / rows - 0.5), math.pi * ((i + 1) / rows - 0.5)
        n = max(5, int(2 * rows * math.cos((p0 + p1) / 2)))
        for k in range(n):
            q0, q1 = 2 * math.pi * (k + 0.03) / n, 2 * math.pi * (k + 0.97) / n
            c = [(R * math.cos(p) * math.cos(q), R * math.cos(p) * math.sin(q), R * math.sin(p)) for p, q in ((p0 + 0.004, q0), (p0 + 0.004, q1), (p1 - 0.004, q1), (p1 - 0.004, q0))]
            m, w = (p0 + p1) / 2, (q0 + q1) / 2
            g.add(c, [(math.cos(m) * math.cos(w), math.cos(m) * math.sin(w), math.sin(m))] * 4, [(0, 1, 2), (0, 2, 3)], Mat("#f2f4f6", 0.03, 1, GLOSS, 0.77))
    g.lathe([((R - 0.012) * math.cos(q), (R - 0.012) * math.sin(q)) for q in t], dark, 32, smooth=True)
    g.cyl((0, 0, R - 0.02), (0, 0, R + 0.09), 0.08, dark, 20, b=0.01), g.cyl((0, 0, R), (0, 0, 9), 0.012, dark, 8, b=0)
    # neon, facing the viewer
    for name, word, w, c in (("neon_in", "BRANDS GO IN", 3.3, "#ff2f7d"), ("neon_no", "NOPE", 1.75, "#ff3a14"), ("neon_yes", "OH YES", 2.0, "#e7ff07")):
        g = new(name)
        V, F = fit(T(word, 1), w)
        hh = float(np.ptp(V[:, 1]))
        g.rbox((0, 0.05, 0), (w + 0.36, 0.05, hh + 0.3), 0.1, Mat("#17181b", 0.25, 0.4, GLOSS), axis=1, b=0.01, seg=6)
        g.push(rot(ax=math.pi / 2))
        g.mesh2d(V, F, 0.05, Mat("#2a2c2f", 0.4, 0, GLOSS))
        g.push(None, (0, 0, 0.052)), g.mesh2d(V, F, 0, Mat(c, 0.3, 0, GLOW)), g.pop()
        g.pop()
        for s in (-1, 1):
            g.cyl((s * w * 0.36, 0.05, hh / 2 + 0.1), (s * w * 0.36, 0.05, 4.5), 0.014, dark, 8, b=0)


def hotline(out, W):
    """The telephone that comes down from the roof at the last stop. Every key is its own piece, so it can go in and light up.
    Inside `face`: x to the right, y up, z towards the viewer; 0 is the middle of the front."""
    face = rot(ax=math.pi / 2)
    red, dark = Mat("#d8170f", 0.16, 0, GLOSS), Mat("#141517", 0.3, 0, GLOSS)
    cream, brass = Mat("#f3ead6", 0.25, 0, GLOSS), Mat("#e0a526", 0.16, 1, METAL)

    def new(name):
        out[name] = Geo()
        return out[name].push(face)

    g = new("phone")
    # a foot that is wider than the top, the way they used to make them
    body = [(-1.12, -1.32), (1.12, -1.32), (0.98, 0.94), (-0.98, 0.94)]
    pts, r = [], 0.24
    for i, p in enumerate(body):
        p, a, c = np.array(p), np.array(body[i - 1]), np.array(body[(i + 1) % 4])
        u, w = (a - p) / np.linalg.norm(a - p), (c - p) / np.linalg.norm(c - p)
        for t in np.linspace(0, 1, 9):
            q = (1 - t) ** 2 * (p + u * r) + 2 * t * (1 - t) * p + t * t * (p + w * r)
            pts.append(tuple(q))
    g.prism(pts, -0.62, 0.0, red, b=0.09)
    g.rbox((0, -1.33, -0.31), (1.9, 0.1, 0.46), 0.05, dark, axis=1, b=0.02)
    g.rbox((0, 0.46, 0.0), (1.66, 0.5, 0.1), 0.09, dark, axis=2, b=0.02, seg=6)  # round the display
    g.rbox((0, -0.5, 0.0), (1.72, 1.26, 0.05), 0.12, dark, axis=2, b=0.015, seg=6)  # under the keys
    for s in (-1, 1):  # the cradle
        g.rbox((s * 0.56, 1.0, -0.3), (0.34, 0.26, 0.5), 0.06, red, axis=0, b=0.04)
        g.rbox((s * 0.56, 1.14, -0.53), (0.3, 0.24, 0.1), 0.04, red, axis=2, b=0.03)
        g.rbox((s * 0.56, 1.14, -0.07), (0.3, 0.24, 0.1), 0.04, red, axis=2, b=0.03)
        g.cyl((s * 0.8, 0.86, -0.5), (s * 0.8, 12.0, -0.5), 0.016, steel_d, 8, b=0)  # what it hangs from
    V, F = W("HOTLINE", 0.17)
    g.push(None, (0, 0.79, 0.0)), g.mesh2d(V, F, 0.014, cream), g.pop()
    g = new("phone_bell")  # one of two gongs; its hanging point is at 0
    a = np.linspace(0, math.pi / 2, 9)
    g.push(rot(ax=-math.pi / 2)), g.lathe([(0.24, -0.17), (0.235, -0.15)] + [(0.23 * math.cos(q), 0.2 * math.sin(q) - 0.15) for q in a], brass, 36, smooth=True)
    g.cyl((0, 0, 0.0), (0, 0, 0.1), 0.035, dark, 14, b=0.008), g.pop()
    g = new("phone_set")  # the handset lies across the cradle; its middle is at 0
    arc = [(x, 0.13 - 0.16 * (x / 1.0) ** 2, 0) for x in np.linspace(-0.98, 0.98, 15)]
    g.pipe(arc, 0.135, red, 22, bend=0.1)
    for s in (-1, 1):
        g.push(np.array([[math.cos(s * 0.22), math.sin(s * 0.22), 0], [-math.sin(s * 0.22), math.cos(s * 0.22), 0], [0, 0, 1.0]]), (s * 1.04, -0.05, 0))
        g.push(rot(ax=-math.pi / 2))
        g.lathe([(0.0, 0.2), (0.12, 0.195), (0.21, 0.15), (0.25, 0.06), (0.27, -0.1), (0.265, -0.17)], red, 40, smooth=True)
        g.lathe([(0.27, -0.13), (0.285, -0.14), (0.285, -0.2), (0.24, -0.24), (0.0, -0.245)], dark, 40)
        g.pop(), g.pop()
    # the curly cord: out of the left cup, down beside the body and in behind it
    path = lambda t: np.array([-1.04 - 0.46 * math.sin(math.pi * min(1, t * 1.02)) + 0.2 * t, -0.24 - 1.9 * t, -0.05 - 0.34 * t])
    n, turns = 420, 30
    pts = []
    for i in range(n + 1):
        t = i / n
        p, d = path(t), path(min(1, t + 0.01)) - path(max(0, t - 0.01))
        d /= np.linalg.norm(d)
        e = np.cross(d, (0, 0, 1.0))
        e /= np.linalg.norm(e)
        q, rr = 2 * math.pi * turns * t, 0.075 * min(1, t * 14, (1 - t) * 14)
        pts.append(tuple(p + rr * (math.cos(q) * e + math.sin(q) * np.cross(d, e))))
    _tube(g, np.array(pts), 0.021, dark, 6)
    # twelve keys: a plus for the country code and one that rubs out
    for k in "1234567890+<":
        g = new("key_" + {"+": "plus", "<": "back"}.get(k, k))
        g.rbox((0, 0, 0.045), (0.47, 0.25, 0.13), 0.07, Mat("#ffffff", 0.22, 0, GLOSS, 0.3), axis=2, b=0.03, seg=6)
        g.push(None, (0, 0, 0.111))
        if k == "<":
            g.prism([(-0.12, 0), (-0.03, 0.075), (-0.03, 0.028), (0.12, 0.028), (0.12, -0.028), (-0.03, -0.028), (-0.03, -0.075)], 0, 0.004, dark, smooth=False)
        else:
            V, F = W(k, 0.2, 0)
            g.mesh2d(V, F, 0.004, dark)
        g.pop()


def _tube(g, p, r, mat, k):
    """A smooth tube along many points: `pipe` rounds corners, this just follows."""
    d = np.gradient(p, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    e = np.cross(d, (0.3, 0.2, 0.93))
    e /= np.linalg.norm(e, axis=1, keepdims=True)
    f = np.cross(d, e)
    a = np.arange(k) * 2 * math.pi / k
    N = e[:, None] * np.cos(a)[None, :, None] + f[:, None] * np.sin(a)[None, :, None]
    V = p[:, None] + N * r
    i, j = np.meshgrid(np.arange(len(p) - 1), np.arange(k), indexing="ij")
    q = lambda i, j: (i * k + j % k).ravel()
    A, B, C, D = q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j)
    g.add(V.reshape(-1, 3), N.reshape(-1, 3), np.r_[np.c_[A, B, C], np.c_[A, C, D]], mat)


def _dot(r, k=8):
    a = np.linspace(0, 2 * math.pi, k, endpoint=False)
    V = np.r_[[(0, 0, 0)], np.c_[r * np.cos(a), r * np.sin(a), np.zeros(k)]]
    return V, np.tile([0, 0, 1.0], (k + 1, 1)), [(0, i + 1, (i + 1) % k + 1) for i in range(k)]
