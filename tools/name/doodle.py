"""
"AI Lab" as it is scribbled under the name, cut from the sheet it was drawn on (Sloosh): python3 tools/name/doodle.py
It is kept three times side by side, bent a hair differently each time: shown in turn, the lines move as in a drawn film.
"""
import glob, os, sys
sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image
from scipy import ndimage

grey = np.asarray(Image.open("tools/name/doodles.png").convert("L"), float)
H, W = grey.shape
# Pressed a little harder than it was drawn: it is shown small
ink = ndimage.grey_dilation(np.clip((225 - grey) / 120, 0, 1), footprint=ndimage.generate_binary_structure(2, 1))
for name, part in {"ai-lab": np.s_[: H // 2, : W // 2]}.items():
    cut = ink[part]
    ys, xs = np.nonzero(cut > 0.4)
    cut = np.pad(cut[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1], 8)
    h, w = cut.shape
    frames = []
    for seed in range(3):
        rnd = np.random.default_rng(seed + 3)
        bend = [ndimage.gaussian_filter(rnd.normal(size=(h, w)), 26) for _ in range(2)]
        bend = [b / np.abs(b).max() * 3.2 for b in bend]
        at = np.mgrid[:h, :w].astype(float)
        frames.append(ndimage.map_coordinates(cut, [at[0] + bend[0], at[1] + bend[1]], order=1))
    page = np.hstack(frames)
    out = Image.new("RGBA", page.shape[::-1], (24, 24, 24, 0))
    out.putalpha(Image.fromarray((np.clip(page, 0, 1) * 255).astype("uint8")))
    out.save(f"public/images/shopos-squares/wall/{name}.webp", quality=88, method=6)
    print(name, w, h, os.path.getsize(f"public/images/shopos-squares/wall/{name}.webp"))
