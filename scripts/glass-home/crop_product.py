"""Cuts the captured product screens (capture_product.mjs, 2880x1800) to the webps the ShopOS home
shows, in public/images/glass-home/product/.

    python3 scripts/glass-home/crop_product.py <capture dir> <out dir>

Each crop is (left, top, right, bottom) as fractions of the capture, and the longest side it is
saved at. The wide pillar screens have a -phone cut too: the part that matters, nearer square.
"""

import sys
from pathlib import Path

from PIL import Image

CROPS = {
    # The pillar cards: the whole screen on a desktop, the part that matters on a phone.
    "warehouse-home": ("warehouse-home", (0, 0, 1, 1), 1800),
    "warehouse-home-phone": ("warehouse-home", (0.19, 0.0, 0.81, 1.0), 1100),
    "sloosh-models-phone": ("sloosh-models", (0.0, 0.055, 0.6, 0.8), 1100),
    "studio-home": ("studio-home", (0, 0, 1, 1), 1800),
    "studio-home-phone": ("studio-home", (0.15, 0.05, 0.89, 0.9), 1100),
    # The story: one each side of the text.
    "warehouse-folder": ("warehouse-folder", (0.0, 0.0, 0.66, 0.79), 1300),
    "warehouse-search": ("warehouse-search", (0.205, 0.095, 0.785, 0.69), 1300),
    "sloosh-models": ("sloosh-models", (0.0, 0.055, 1.0, 1.0), 1800),
    "sloosh-grid": ("sloosh-grid", (0.0, 0.055, 0.5, 0.75), 1300),
    "sloosh-grid-right": ("sloosh-grid", (0.5, 0.055, 1.0, 0.75), 1300),
}


def main(src: Path, out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    for name, (capture, (l, t, r, b), longest) in CROPS.items():
        im = Image.open(src / f"{capture}.png").convert("RGB")
        w, h = im.size
        im = im.crop((round(l * w), round(t * h), round(r * w), round(b * h)))
        im.thumbnail((longest, longest), Image.LANCZOS)
        im.save(out / f"{name}.webp", quality=82, method=6)
        print(name, im.size)


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
