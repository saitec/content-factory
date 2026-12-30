"""Notes on masking tape, and plain strips of it (public/images/shopos-squares/wall). The writing is the marker's from the
sticky notes that were there before: git show 7c01831:public/images/shopos-squares/wall/<name>.webp, saved in a folder.
    python3 -I tools/wall/tape.py <folder>
"""
import glob, os, sys
sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = sys.argv[1] + "/", "public/images/shopos-squares/wall/"
Q = 160          # pixels a square
rnd = np.random.default_rng(7)
noise = lambda shape, by: (lambda n: n / n.std())(nd.gaussian_filter(rnd.normal(0, 1, shape), by))

def ink(name, boxes, turn=0):
    """Each line that was written, as how black it is."""
    im = Image.open(SRC + name + ".webp").convert("RGBA")
    a = np.asarray(im.rotate(turn, Image.BICUBIC), float)
    lum, there = a[..., :3].max(axis=2), a[..., 3] > 200
    dark = np.clip((128 - lum) / 74, 0, 1) * there
    lab, n = nd.label(dark > 0.3, np.ones((3, 3)))
    found = nd.find_objects(lab)
    out = []
    for x0, y0, x1, y1 in boxes:
        keep = [i + 1 for i, (ys, xs) in enumerate(found) if x0 < (xs.start + xs.stop) / 2 < x1 and y0 < (ys.start + ys.stop) / 2 < y1 and (lab[ys, xs] == i + 1).sum() > 20]
        m = dark * nd.binary_dilation(np.isin(lab, keep), iterations=2)
        ys, xs = np.where(m > 0.2)
        out.append(m[ys.min() - 2 : ys.max() + 3, xs.min() - 2 : xs.max() + 3])
    return out

def strip(long, wide=0.86):
    """A piece off the roll, `long` squares: crêpe paper, torn at both ends, with room for its shadow round it."""
    w, h, pad = int(long * Q), int(wide * Q), 26
    H, W = h + 2 * pad, w + 2 * pad
    y, x = np.mgrid[0:H, 0:W].astype(float)
    def end():
        k = nd.gaussian_filter1d(rnd.normal(0, 1, H), 9); k /= k.std()
        saw = np.abs(((np.arange(H) + rnd.uniform(0, 11)) / rnd.uniform(9, 12)) % 2 - 1)
        return 7 * k + 5 * saw + rnd.uniform(-0.12, 0.12) * (np.arange(H) - H / 2)
    left, right = pad + 6 + end(), W - pad - 6 - end()
    edge = lambda: 1.1 * nd.gaussian_filter1d(rnd.normal(0, 1, W), 26) * 8
    top, foot = pad + edge(), H - pad + edge()
    a = np.clip(x - left[:, None], 0, 1) * np.clip(right[:, None] - x, 0, 1) * np.clip(y - top, 0, 1) * np.clip(foot - y, 0, 1)
    # The fine folds of it run across; a few larger ones where it was pressed down unevenly
    fine = 0.5 * noise((H, W), (15, 1.1)) + 0.5 * noise((H, W), (5, 2.0)) + 0.28 * noise((H, W), 0.7)
    press = noise((H, W), (26, 34))
    lit = np.gradient(noise((H, W), (20, 7)), axis=1) * 30
    light = 1 + 0.018 * fine + 0.014 * press + 0.007 * lit
    near = np.minimum(x - left[:, None], right[:, None] - x)
    light += 0.07 * np.exp(-np.clip(near, 0, None) / 4)
    rgb = np.clip(np.array([226, 211, 180])[None, None] * light[..., None], 0, 255)
    shade = nd.gaussian_filter(np.roll(a, (5, 2), (0, 1)), 5) * 0.34
    return rgb, a, np.clip(shade, 0, 1), pad

def note(name, size, lines):
    """`lines`: [ink or none, how long the strip is, where its middle is, its turn, how large the writing is]."""
    W, H = int(size[0] * Q), int(size[1] * Q)
    page = Image.new("RGBA", (W, H))
    for words, long, (cx, cy), turn, scale in lines:
        rgb, a, shade, pad = strip(long)
        if words is not None:
            m = Image.fromarray((words * 255).astype(np.uint8))
            m = m.resize((round(m.width * scale), round(m.height * scale)), Image.LANCZOS)
            lay = Image.new("L", (a.shape[1], a.shape[0]))
            lay.paste(m, ((lay.width - m.width) // 2, (lay.height - m.height) // 2))
            k = (np.asarray(lay, float) / 255 * np.clip(0.93 + 0.05 * noise(a.shape, 1.2), 0, 1))[..., None]
            rgb = rgb * (1 - k) + np.array([22, 20, 24]) * k
        alpha = a + shade * (1 - a)
        flat = rgb * (a / np.maximum(alpha, 1e-6))[..., None] + 0
        piece = Image.fromarray(np.dstack([flat, alpha * 255]).clip(0, 255).astype(np.uint8)).rotate(turn, Image.BICUBIC, expand=True)
        page.alpha_composite(piece, (max(0, round(cx * Q - piece.width / 2)), max(0, round(cy * Q - piece.height / 2))))
    page.save(OUT + name + ".webp", quality=84, alpha_quality=90, method=6)
    print(name, page.size)

one, two, nine = ink("ninth", [(100, 130, 420, 215), (100, 215, 420, 292), (120, 285, 500, 470)])
note("ninth", (2.9, 2.9), [(one, 2.5, (1.4, 0.55), 2, 0.92), (two, 2.35, (1.45, 1.42), -2.5, 0.92), (nine, 2.6, (1.45, 2.33), 1.5, 0.74)])
who, whom = ink("for", [(80, 100, 520, 232), (100, 232, 540, 460)], turn=-6)
note("for", (3.1, 2.05), [(who, 2.85, (1.55, 0.55), 2.5, 0.98), (whom, 2.2, (1.75, 1.42), -2, 0.62)])
long, no, short = ink("shorter", [(130, 100, 460, 202), (240, 202, 420, 288), (130, 288, 560, 420)])
note("shorter", (3, 2.9), [(long, 2.8, (1.5, 0.55), -1.5, 1.05), (no, 1.7, (1.05, 1.42), 3, 1), (short, 2.1, (1.35, 2.33), -3, 0.68)])
make, laugh, first = ink("laugh", [(100, 100, 500, 200), (100, 200, 540, 372), (290, 372, 520, 470)])
note("laugh", (3, 2.9), [(make, 2.5, (1.4, 0.55), -2, 0.98), (laugh, 2.7, (1.5, 1.42), 1.5, 0.72), (first, 1.5, (1.9, 2.32), -3, 0.95)])
(touch,) = ink("tape", [(0, 0, 760, 309)])
note("tape", (3.6, 1.24), [(touch, 3.2, (1.8, 0.62), -1.5, 0.78)])
for i, (long, turn) in enumerate([(1.5, 0), (1.9, 0), (1.2, 0)]):
    note(f"strip-{i + 1}", (long + 0.36, 1.24), [(None, long, (long / 2 + 0.18, 0.62), turn, 1)])

# The pencil notes that hang on black: white where they are grey
for name in ("real", "cold", "clock", "smiled", "loud"):
    a = np.asarray(Image.open(OUT + name + ".webp").convert("RGBA"), float)
    red = np.clip((a[..., 0] - a[..., 2] - 40) / 60, 0, 1)[..., None]
    rgb = red * np.array([255, 98, 40]) + (1 - red) * np.array([240, 238, 232])
    Image.fromarray(np.dstack([rgb, a[..., 3]]).astype(np.uint8)).save(OUT + name + "-white.webp", quality=82, method=6)
