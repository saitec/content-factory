"""
The paper the page is printed on: python3 tools/paper/paper.py public/images/shopos-squares
Two seamless tiles: the light page (one square of its grid, so fine grain only), and the black inside, creased.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw

N = 1400
rng = np.random.default_rng(7)
fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)
f = np.hypot(fx, fy)


def cloud(low, high, slope):
    """Noise between two sizes of detail. Made of whole waves, it repeats without a seam."""
    band = np.where((f >= low) & (f <= high), np.maximum(f, 1) ** -slope, 0)
    v = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * band).real
    return v / v.std()


def lit(height):
    """Light from the upper left."""
    v = (np.roll(height, 1, 0) - np.roll(height, -1, 0)) + (np.roll(height, 1, 1) - np.roll(height, -1, 1))
    return -v / v.std()


def creases(cells, soft):
    """Paper that was crumpled and smoothed out again: flat facets with straight edges, each leaning its own way."""
    spots = rng.uniform(0, N, (cells, 2))
    lean = rng.normal(0, 1, (cells, 3))
    at = np.stack(np.meshgrid(np.arange(N), np.arange(N)), -1).astype("f4")
    best, tone = np.full((N, N), 1e12, "f4"), np.zeros((N, N), "f4")
    for (x, y), (flat, sx, sy) in zip(spots, lean):
        dx = (at[..., 0] - x + N / 2) % N - N / 2
        dy = (at[..., 1] - y + N / 2) % N - N / 2
        # Stretched, so the facets come out as shards and not as honeycomb
        d = (dx * (1 + 0.5 * np.tanh(sx)) + dy * 0.4 * np.tanh(sy)) ** 2 + (dy * (1 - 0.4 * np.tanh(sx))) ** 2
        near = d < best
        best[near] = d[near]
        tone[near] = (flat + 1.6 * (dx * sx + dy * sy) / (N / cells**0.5))[near]
    v = np.fft.ifft2(np.fft.fft2(tone) * np.exp(-((f / soft) ** 2))).real
    return v / v.std()


crumple = 0.62 * creases(26, 150) + 0.45 * creases(110, 220) + 0.35 * cloud(1, 6, 1)
tooth = lit(cloud(120, 520, 0.4))
grain = cloud(300, 700, 0)

# Fibres, light and dark
fibres = Image.new("L", (N, N), 128)
draw = ImageDraw.Draw(fibres)
for _ in range(2600):
    x, y, a = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, 6.28)
    bend, long, tone = rng.normal(0, 0.12), rng.integers(6, 26), int(rng.choice([40, 215]))
    line = []
    for _ in range(long):
        line.append((x, y))
        a += bend + rng.normal(0, 0.05)
        x, y = x + 2 * np.cos(a), y + 2 * np.sin(a)
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            draw.line([(px + ox, py + oy) for px, py in line], fill=tone, width=1)
fibre = (np.asarray(fibres).astype(float) - 128) / 128

v = np.clip(crumple, -2.6, 2.6) * 0.025 + tooth * 0.024 + grain * 0.012 + fibre * 0.09


def save(name, v, ground, light, shade):
    tile = np.array(ground) + (np.where(v > 0, v * light, v * shade) * 255)[..., None]
    picture = Image.fromarray(np.clip(tile, 0, 255).astype("u1"))
    picture.save(f"{sys.argv[1]}/{name}.webp", quality=82, method=6)


save("paper-dark", v, (0x0E, 0x0E, 0x0E), 1.25, 0.6)
# A smaller tile of the same grain: every square of the page repeats it, so nothing in it may stand out.
N = 400
fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)
f = np.hypot(fx, fy)
save("paper", lit(cloud(40, 150, 0.4)) * 0.017 + cloud(90, 200, 0) * 0.01, (0xF7, 0xF6, 0xF3), 0.9, 1.0)
