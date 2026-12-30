"""The clients' logos, in white, for on their pictures (public/images/shopos-squares/brands).

Four are the ones in the ShopOS site's brand grid. Fizzy Goblet's and ARQ by Peter England's are lifted off the end cards
of their own films, which we made: a frame each, saved as PNG (of Fizzy Goblet's end card the darkest of its last ten, as
the cloth behind the name moves and the name does not). Cosmix's is the one on their pack. Coca-Cola's is an SVG, only recoloured.
    python3 -I tools/wall/logos.py fizzy.png arq.png coca-cola.svg
"""
import glob, os, re, sys
sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image
from scipy import ndimage as nd

OUT = "public/images/shopos-squares/brands/"

def lift(path, box, low, high, up=4, least=0, round_=0.9, descends=1):
    """White lettering off a darker picture: how white it is becomes how solid it is."""
    im = Image.open(path).convert("RGB")
    w, h = im.size
    part = im.crop([int(v * s) for v, s in zip(box, (w, h, w, h))])
    a = np.asarray(part, float)[..., 2]
    a = nd.zoom(a, up, order=3)
    a = nd.gaussian_filter(a, round_)
    if callable(low):
        base = low(a)
        a = (a - base) / (252 - base)
        low, high = 0.3, 0.62
    a = np.clip((a - low) / (high - low), 0, 1)
    if least:  # specks are not letters
        lab, n = nd.label(a > 0.4)
        size = nd.sum(np.ones_like(a), lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.flatnonzero(size > least))
        a *= nd.binary_dilation(keep, iterations=3)
    a[int(0.82 * a.shape[0]) :, int(descends * a.shape[1]) :] = 0  # under the last word there is only cloth
    ys, xs = np.where(a > 0.3)
    a = a[ys.min() - 3 : ys.max() + 4, xs.min() - 3 : xs.max() + 4]
    out = np.full(a.shape + (4,), 255, np.uint8)
    out[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def save(im, name, wide=720):
    if im.width > wide:
        im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
    im.save(OUT + name + ".webp", quality=90, alpha_quality=95, method=6)
    print(name, im.size)

os.makedirs(OUT, exist_ok=True)
fizzy, arq, coke = sys.argv[1:4]
cosmix = "public/crafeed/legacy/case-study/cosmix-cover.png"
behind = lambda by: lambda a: nd.gaussian_filter(nd.grey_opening(a, (by, by)), by / 3)
save(lift(fizzy, (0.105, 0.535, 0.275, 0.605), behind(70), 1, up=6, least=200, round_=1.5, descends=0.45), "fizzy-goblet")
save(lift(cosmix, (0.443, 0.172, 0.539, 0.248), 142, 186, up=8, least=300, round_=2.6), "cosmix", 480)
save(lift(arq, (0.345, 0.12, 0.655, 0.475), lambda a: nd.gaussian_filter(np.minimum(a, 165), 40), 1, up=3, round_=0.7), "peter-england")
for name, file in {"van-heusen": "van-heusen", "shein": "shein", "celio": "celio", "derby": "derby-jeans"}.items():
    save(Image.open(f"public/images/shopos-grid/brands/color/{file}.png").convert("RGBA"), name)
svg = re.sub(r'fill="#[0-9a-fA-F]{6}"', 'fill="#fff"', open(coke).read())
open(OUT + "coca-cola.svg", "w").write(svg)
