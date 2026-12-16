"""
Cut a matte (white = elephant, black = backdrop) for each film frame the page can show once the opening
move is over, so the red studio can be swapped for another world in the browser.

  python3 design/herdunherd-elephant/matte.py            # writes public/unherd/film/{d,m}a/NNN.webp
  python3 design/herdunherd-elephant/matte.py check.jpg  # also writes a contact sheet to look at

The backdrop is found by its colour (saturated red, not the jacket's pink), then cleaned by shape: only the
biggest connected piece is the elephant, and a hole in it stays a hole only if it is truly red behind.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

FIRST, LAST = 108, 145  # frames 112 to 145 are shown; a few spare
SRC = "public/unherd/film/d"
OUT_D, OUT_M = "public/unherd/film/da", "public/unherd/film/ma"

def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def matte(im):
    c = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    c = ndi.gaussian_filter(c, sigma=(1.4, 1.4, 0))
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    mx = np.maximum(g, b)
    rr = np.maximum(r, 1e-3)
    red = sstep(0.48, 0.70, (r - mx) / rr) * (1 - sstep(0.10, 0.24, (b - g) / rr))
    fg = red < 0.5
    lab, n = ndi.label(fg)
    if n == 0:
        return np.zeros(fg.shape, np.float32)
    area = ndi.sum(fg, lab, range(1, n + 1))
    # The elephant is one piece, head to shoes; anything else (a dark corner of the set) is backdrop.
    fg = lab == int(np.argmax(area)) + 1
    # Holes: backdrop seen through a gap stays; anything small or not really red is part of the elephant.
    hl, hn = ndi.label(~fg)
    edge = set(np.unique(np.concatenate([hl[0], hl[-1], hl[:, 0], hl[:, -1]])))
    for i in range(1, hn + 1):
        if i in edge:
            continue
        m = hl == i
        if m.sum() < 220 or red[m].mean() < 0.85:
            fg |= m
    # Red light on the pale jacket and the trousers reads as backdrop and bites into the outline; closing mends the bites.
    yy, xx = np.ogrid[-15:16, -15:16]
    pad = np.pad(fg, 16)
    fg = ndi.binary_closing(pad, structure=xx * xx + yy * yy <= 225)[16:-16, 16:-16]
    fg = ndi.binary_erosion(fg, iterations=1)
    return ndi.gaussian_filter(fg.astype(np.float32), 1.1)

def main():
    for d in (OUT_D, OUT_M):
        os.makedirs(d, exist_ok=True)
    sheet = []
    for f in range(FIRST, LAST + 1):
        im = Image.open(f"{SRC}/{f:03d}.webp")
        a = Image.fromarray((matte(im) * 255).astype(np.uint8))
        a.resize((800, 450), Image.LANCZOS).save(f"{OUT_D}/{f:03d}.webp", quality=80, method=6)
        # The phone cut is the centre 608 of 1920 wide, which is this slice of the 1600 wide frame.
        a.crop((547, 0, 1053, 900)).resize((304, 540), Image.LANCZOS).save(f"{OUT_M}/{f:03d}.webp", quality=80, method=6)
        if len(sys.argv) > 1 and f in (112, 120, 128, 136, 145):
            rgb = np.asarray(im.convert("RGB")).astype(np.float32) / 255
            al = np.asarray(a).astype(np.float32)[..., None] / 255
            mxc = np.maximum(rgb[..., 1], rgb[..., 2])
            hue = 1 - sstep(0.10, 0.24, (rgb[..., 2] - rgb[..., 1]) / np.maximum(rgb[..., 0], 1e-3))
            des = rgb.copy(); des[..., 0] = np.minimum(rgb[..., 0], rgb[..., 0] + (mxc * 1.12 + 0.01 - rgb[..., 0]) * hue)
            sh = ndi.gaussian_filter(np.clip(rgb[..., 0] / 0.55, 0, 1) ** 0.5, 14)[..., None]
            for world, lo in (((0.955, 0.94, 0.925), 0.8), ((0.11, 0.105, 0.11), 0.4)):
                out = des * al + np.array(world) * (lo + (1 - lo) * sh) * (1 - al)
                sheet.append(Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((640, 360)))
    if sheet:
        W = Image.new("RGB", (640 * 5, 720))
        for i, s in enumerate(sheet):
            W.paste(s, ((i // 2) * 640, (i % 2) * 360))
        W.save(sys.argv[1], quality=90)

main()
