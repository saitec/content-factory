"""
Pictures printed in dots, for the picture squares: black ink and white paper on nothing, so the page gives each its
colour. Cut out of the five sheets of sixteen made in Sloosh. A few
are made again, small and with a white edge, for the letters of a headline (letters.tsx). Run from the root: python3 tools/tiles/tiles.py
"""
import os
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(__file__)
OUT = "public/images/shopos-squares"
# In the order they lie on the sheet; a dash is one the page does not use
SHEETS = {
    "objects": "megaphone tv bag mic camera sneaker tag magnet target trolley polaroid lipstick billboard parcel phone clapper",
    "people": "shouting laughing leaping sideways running headphones photographer newspaper pointing bubble falling whispering surprised parcels thinking shopping",
    "hands": "snap palm hand-phone handshake eye mouth ear pencil fist frame - button clapping - finger magnifier",
    "mixed": "tv-head megaphone-mouth bag-hand bulb-head billboard-legs phone-flowers camera-eye - - flower-head parcel-legs tag-hug lipstick-climb radio-ear globe magnet-seat",
    "random": "crow disco banana skate tiger statue popcorn telephone horse watermelon dice goldfish cactus record trumpet pigeon",
}
STICKERS = "megaphone-mouth camera-eye eye mouth banana disco dice popcorn magnet lipstick telephone cactus record watermelon mic parcel-legs tv goldfish trolley fist".split()
SIZE = 480
FILL = 1.06  # of the square, for the longer side: cropped tight, as on a poster
WHOLE = set("leaping running falling newspaper parcels shopping billboard-legs parcel-legs globe magnet-seat tag-hug lipstick-climb phone-flowers bag-hand horse crow".split())  # shown entire
DOTS = 34  # across the square, on the slant
# What is seen through wire, handles and arms is not paper
OPEN = set("trolley bag tag leaping running falling parcels shopping frame bag-hand flower-head phone-flowers parcel-legs billboard-legs globe magnet-seat tag-hug lipstick-climb telephone skate trumpet pointing".split())
over = 1440  # everything is drawn this large first


def screen(dots):
    """Ink spreads from the middle of each cell, and the cells lie at 45 degrees."""
    y, x = np.mgrid[0:over, 0:over] * (2 * np.pi * dots / over)
    return 0.5 + 0.25 * (np.cos((x + y) / 2**0.5) + np.cos((x - y) / 2**0.5))


def make(job):
    sheet, i, name, small = job
    size, dots = (200, 15) if small else (SIZE, DOTS)
    page = Image.open(f"{HERE}/{sheet}.jpg").convert("L")
    step = page.width // 4
    left, top = (i % 4) * step + 8, (i // 4) * step + 8
    grey = np.asarray(page.crop((left, top, left + step - 16, top + step - 16)), float) / 255
    h = grey.shape[0]
    # The paper round it is what is as light as the top corners, and can be reached from the edge
    ground = np.median(np.concatenate([grey[:40, :40], grey[:40, -40:]]))
    light = ndimage.gaussian_filter(grey, 1.5) > ground - (0.035 if ground > 0.97 else 0.05)
    parts, n = ndimage.label(light)
    edge = set(parts[0]) | set(parts[: h // 2, 0]) | set(parts[: h // 2, -1])
    if ground > 0.97:
        edge |= set(parts[-1]) | set(parts[:, 0]) | set(parts[:, -1])
    outside = np.isin(parts, list(edge - {0}))
    if name in OPEN:
        sizes = ndimage.sum_labels(light, parts, range(n + 1))
        lightest = ndimage.minimum(grey, parts, range(n + 1))
        outside |= np.isin(parts, [k for k in range(1, n + 1) if sizes[k] > 600 and lightest[k] > ground - 0.12])
    solid = ndimage.binary_opening(~outside, iterations=2)
    parts, n = ndimage.label(solid)
    sizes = ndimage.sum_labels(solid, parts, range(n + 1))
    solid = np.isin(parts, [k for k in range(1, n + 1) if sizes[k] > 2500])
    ys, xs = np.nonzero(solid)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    whole = small or name in WHOLE
    side = max(y1 - y0, x1 - x0) / (0.88 if small else 0.93 if whole else FILL)
    # Whatever ran off the sheet's square runs off this one, on the same side
    near = 14
    if whole:
        near = -1
    cx = x1 - side / 2 - 3 if x1 > h - near and x0 >= near else x0 + side / 2 + 3 if x0 < near and x1 <= h - near else (x0 + x1) / 2
    cy = y1 - side / 2 - 3 if y1 > h - near and y0 >= near else (y0 + y1) / 2
    frame = (cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)

    def fit(a):
        return np.asarray(Image.fromarray(a.astype("float32")).transform((over, over), Image.EXTENT, frame, Image.BICUBIC, fillcolor=0))

    def down(a):
        return np.asarray(Image.fromarray((a * 255).astype("uint8")).resize((size, size), Image.LANCZOS), float) / 255

    mask = fit(solid.astype(float))
    tone = fit(np.where(solid, grey, 0)) / np.maximum(mask, 0.05)
    # Stretched to full black and white, and hard, like a photocopy
    lo, hi = np.percentile(grey[solid], [4, 94])
    tone = np.clip((tone - lo) / max(hi - lo, 0.1), 0, 1)
    tone = 0.5 + 0.5 * np.tanh(2.1 * (tone - 0.47)) / np.tanh(2.1 * 0.53)
    ink = (np.clip(1 - tone, 0, 1) > 1 - screen(dots) * 0.94 - 0.03) & (mask > 0.5)
    # A small one is cut out with a white edge left round it
    cut = ndimage.distance_transform_edt(mask <= 0.5) < 38 if small else mask > 0.5
    paper, ink = down(cut), down(ink)
    white = np.where(paper > 0, np.clip(1 - ink / np.maximum(paper, 1e-3), 0, 1), 0)
    done = np.dstack([white, white, white, paper])
    Image.fromarray((done * 255).round().astype("uint8")).save(f"{OUT}/{'stickers' if small else 'tiles'}/{name}.webp", quality=74, alpha_quality=80, method=6)


if __name__ == "__main__":
    for folder in ("tiles", "stickers"):
        os.makedirs(f"{OUT}/{folder}", exist_ok=True)
    jobs = [(sheet, i, name, False) for sheet, names in SHEETS.items() for i, name in enumerate(names.split()) if name != "-"]
    jobs += [(sheet, i, name, True) for sheet, i, name, _ in jobs if name in STICKERS]
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(make, jobs))
    print(len(jobs), "pictures")
