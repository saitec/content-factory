# The brand logos on the black of /shopos-website, in their own colours:
#   python3 scripts/brand-colours.py public/images/shopos-grid/brands public/images/shopos-grid/brands/color
# Colour is kept. What would vanish on black is lifted: black and dark grey turn white, dark colours
# (navy, deep purple) keep their hue and get lighter. Logos that already carry their own white
# (Campus Sutra) are left alone, or their black outlines would close up.
import sys, os, glob, colorsys
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]
to_hls = np.vectorize(colorsys.rgb_to_hls); to_rgb = np.vectorize(colorsys.hls_to_rgb)
for f in sorted(glob.glob(src + "/*.png")):
    a = np.asarray(Image.open(f).convert("RGBA")).astype(np.float64) / 255
    h, l, s = to_hls(a[..., 0], a[..., 1], a[..., 2])
    seen = a[..., 3] > .15
    if (seen & (l > .8) & (s < .2)).sum() < .25 * seen.sum():
        grey = s < .22
        l = np.where(grey & (l < .5), 1 - l * .25, l)        # black and dark grey: white
        t = np.clip((l - .3) / .2, 0, 1); t = t * t * (3 - 2 * t)
        l = np.where(grey, l, l + (1 - t) * (.58 - l))       # dark colours: lighter, same hue; bright ones untouched
        a[..., 0], a[..., 1], a[..., 2] = to_rgb(h, l, s)
    Image.fromarray((a * 255 + .5).astype(np.uint8)).save(os.path.join(dst, os.path.basename(f)), optimize=True)
print("done", len(os.listdir(dst)))
