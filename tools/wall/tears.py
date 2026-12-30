"""Where the paper of the wall is torn: a mask of the paper that is left, and the white lip of fibres along the tear with
the shadow under it. One picture of each, 24 squares wide and one high, that repeats without a seam; the styles flip it for
the other side of a tear (squares.module.css, .torn).      python3 -I tools/wall/tears.py
"""
import glob, os, sys
sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image
from scipy import ndimage as nd

Q, W, UP = 144, 24 * 144, 2
OUT = "public/images/shopos-squares/wall/"
rnd = np.random.default_rng(33)
w, h = W * UP, Q * UP

def wander(knots, by, sharp=False):
    """A line that comes back to where it began."""
    k = rnd.normal(0, 1, knots)
    x = np.arange(w) * knots / w
    if sharp:
        i = x.astype(int); t = x - i
        return by * (k[i] * (1 - t) + k[(i + 1) % knots] * t)
    f = np.fft.rfft(k); g = np.zeros(w // 2 + 1, complex); g[: len(f)] = f
    return by * np.fft.irfft(g, w) * w / knots

px = Q * UP
# A slow drift, the steps a hand makes as it pulls, and the ragged grain of the paper
line = 0.42 * px + wander(17, 0.1 * px) + wander(61, 0.045 * px, True) + wander(230, 0.016 * px, True) + wander(1400, 0.006 * px)
line = np.clip(line, 0.12 * px, 0.72 * px)
# The lip: where the top layer came off first, and the white core shows. Wide in places, nearly nothing in others
lip = np.clip(0.075 * px + wander(29, 0.05 * px) + wander(170, 0.018 * px, True), 0.018 * px, 0.2 * px) + np.abs(wander(1800, 0.006 * px))

y = np.arange(h)[:, None]
paper = np.clip((line - y) / 2 + 0.5, 0, 1)            # the printed side
whole = np.clip((line + lip - y) / 2 + 0.5, 0, 1)      # with its lip
noise = nd.gaussian_filter(rnd.normal(0, 1, (h, w)), (1.2, 2.6), mode="wrap"); noise /= noise.std()
rough = nd.gaussian_filter(rnd.normal(0, 1, (h, w)), (6, 14), mode="wrap"); rough /= rough.std()
down = np.clip((y - line) / np.maximum(lip, 1), 0, 1)
tone = 252 - 13 * down + 4.5 * noise + 4 * rough
tone -= 26 * np.exp(-np.abs(y - line) / 2.2)          # a fine shade where the printed side ends
shade = nd.gaussian_filter(np.roll(whole, int(0.05 * px), 0) * (y > 0.05 * px), (0.05 * px, 0.05 * px), mode=("nearest", "wrap"))
shade = np.clip(shade, 0, 1) * 0.42 * (1 - whole)

solid = np.clip(whole - paper, 0, 1)
alpha = solid + shade * (1 - solid)
grey = np.where(alpha > 0, tone * solid / np.maximum(alpha, 1e-6), 0)
def small(a):
    return a.reshape(Q, UP, W, UP).mean(axis=(1, 3))
A = small(alpha); G = small(grey * alpha) / np.maximum(A, 1e-6)
out = np.zeros((Q, W, 4), np.uint8)
for i, warm in enumerate((1, 0.992, 0.975)):
    out[..., i] = np.clip(G * warm, 0, 255)
out[..., 3] = np.clip(A * 255, 0, 255)
Image.fromarray(out).save(OUT + "torn-lip.webp", quality=74, alpha_quality=80, method=6)
mask = np.zeros((Q, W, 4), np.uint8); mask[..., 3] = small(paper) * 255
Image.fromarray(mask).save(OUT + "torn-paper.webp", quality=30, alpha_quality=90, method=6)
