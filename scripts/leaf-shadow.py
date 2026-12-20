"""Draws the tree whose shadow falls on the ShopOS hero (Sunshine.tsx): three sets of leafy sprays,
each blurred as a shadow is, stacked one above another in one grey picture so the page can sway
each on its own. White is shade.

  python3 scripts/leaf-shadow.py public/images/shopos-grid/leaves.webp
"""
import math
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1600, 900  # one set, drawn large; a little wider than any screen needs, for the sway
OUT = (800, 450)


def leaf(d, x, y, turn, long, fat):
    """A pointed oval from (x, y) outwards."""
    side = []
    for i in range(13):
        t = i / 12
        side.append((t * long, math.sin(math.pi * t**0.85) * fat * long / 2))
    shape = side + [(a, -b) for a, b in reversed(side)]
    c, s = math.cos(turn), math.sin(turn)
    d.polygon([(x + a * c - b * s, y + a * s + b * c) for a, b in shape], fill=255)


def spray(d, rnd, x, y, turn, long, size):
    """A twig with leaves down both sides and one at its tip."""
    n = max(4, round(long / (size * 0.42)))
    bend = rnd.uniform(-0.05, 0.05)
    for i in range(n):
        for side in (-1, 1):
            if rnd.random() < 0.74:
                far = size * rnd.uniform(0.75, 1.12) * (1 - 0.3 * i / n)
                leaf(d, x, y, turn + side * rnd.uniform(0.55, 1.15), far, rnd.uniform(0.4, 0.55))
        nx, ny = x + math.cos(turn) * long / n, y + math.sin(turn) * long / n
        d.line([x, y, nx, ny], fill=255, width=7)
        x, y, turn = nx, ny, turn + bend + rnd.uniform(-0.06, 0.06)
    leaf(d, x, y, turn, size, 0.5)


def bough(d, rnd, pts, width, sprays, size):
    """Sprays thrown out to both sides of a line through `pts`, thick where it is wide."""
    for _ in range(sprays):
        t = rnd.random() * (len(pts) - 1)
        i = min(int(t), len(pts) - 2)
        (ax, ay), (bx, by) = pts[i], pts[i + 1]
        f = t - i
        x, y = ax + (bx - ax) * f, ay + (by - ay) * f
        along = math.atan2(by - ay, bx - ax)
        off = rnd.gauss(0, 0.42) * width
        x, y = (x - math.sin(along) * off) * W, (y + math.cos(along) * off * W / H) * H
        spray(d.next(), rnd, x, y, along + rnd.uniform(-1.3, 1.3), rnd.uniform(1.2, 2.5) * size, size)


# Each set: its boughs (points across and down the picture, width, how many sprays, leaf length in
# px), then its lone sprigs (place, turn, length in leaves), then how soft it is.
SETS = [
    # the heart of the tree, from the top down to the lower right: far off, so the softest
    ([([(0.40, -0.04), (0.50, 0.30), (0.64, 0.62), (0.82, 1.04)], 0.23, 35, 92),
      ([(0.68, -0.05), (0.66, 0.25), (0.62, 0.5)], 0.14, 12, 90)],
     [], 13),
    # the boughs either side of it
    ([([(0.24, 0.44), (0.36, 0.42), (0.48, 0.46)], 0.08, 13, 90),
      ([(0.86, -0.04), (0.96, 0.10), (1.03, 0.22)], 0.09, 12, 94),
      ([(0.93, 0.36), (0.99, 0.46), (1.02, 0.62)], 0.07, 7, 90),
      ([(0.46, 0.98), (0.58, 0.82), (0.70, 0.78)], 0.09, 11, 90)],
     [(0.74, 0.43, 0.1, 1.6), (0.33, 0.28, 2.9, 1.0)], 11.5),
    # the near sprigs, down the left side and along the bottom: the sharpest
    ([([(0.04, -0.02), (0.07, 0.10), (0.11, 0.24)], 0.05, 7, 84),
      ([(-0.02, 0.94), (0.10, 0.92), (0.26, 0.99)], 0.07, 11, 86)],
     [(0.04, 0.38, 0.5, 1.2), (0.09, 0.50, 0.45, 4.0), (-0.01, 0.70, 0.1, 1.2), (0.16, 0.82, 0.3, 1.4),
      (0.27, 0.04, 2.2, 0.9), (0.97, 0.94, -2.8, 1.6)], 9.5),
]

# Within a set the sprays hang at different depths: each depth lets some light through and is blurred
# a little more than the one before, which is where the half-shades come from.
DEPTHS = 5
THICK = 0.5


class Depths:
    """Takes drawing calls for one spray at a time and puts each spray at the next depth."""

    def __init__(self):
        self.pages = [Image.new("L", (W, H)) for _ in range(DEPTHS)]
        self.pens = [ImageDraw.Draw(p) for p in self.pages]
        self.n = 0

    def next(self):
        self.n += 1
        return self.pens[self.n % DEPTHS]


sheet = Image.new("L", (OUT[0], OUT[1] * len(SETS)))
for k, (boughs, sprigs, soft) in enumerate(SETS):
    rnd = random.Random(int(sys.argv[2]) + k if len(sys.argv) > 2 else 11 + k)
    d = Depths()
    for pts, width, n, size in boughs:
        bough(d, rnd, pts, width, n, size)
    for x, y, turn, long in sprigs:
        spray(d.next(), rnd, x * W, y * H, turn, long * 78, 78)
    lit = np.ones((H, W))
    for i, page in enumerate(d.pages):
        page = page.filter(ImageFilter.GaussianBlur(soft * (0.8 + 0.16 * i)))
        lit *= 1 - THICK * np.asarray(page, dtype=float) / 255
    # Two leaves deep is already full shade.
    shade = np.clip((1 - lit) / 0.8, 0, 1)
    m = Image.fromarray((shade * 255).astype(np.uint8)).resize(OUT, Image.LANCZOS)
    sheet.paste(m, (0, k * OUT[1]))
sheet.save(sys.argv[1], quality=82, method=6)
