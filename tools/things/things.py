"""
The little objects the headline's letters turn into, and the pictures in the folders and in Brand Memory, cut from
pictures we already had (Sloosh and tools/memory):  python3 tools/things/things.py
"""
import os

from PIL import Image

SRC, OUT = "public", "public/images/shopos-squares"
THINGS = "memory/voice kit/bag memory/films memory/store kit/swatches memory/posts kit/box memory/interviews memory/sales kit/pin memory/feedback memory/catalogs kit/stamp memory/ads memory/positioning kit/rules memory/decisions kit/type".split()
# name: file, left, top, right, bottom in shares of the picture
CROPS = {
    "folders/flamingo": ("images/shopos-squares/studios/creative-studio.webp", 0.44, 0.1, 0.78, 1),
    "folders/flock": ("herdunherd/home/film/last.jpg", 0.32, 0, 0.7, 1),
    "folders/cosmix": ("images/shopos-squares/cases/cosmix.webp", 0.02, 0, 0.72, 1),
    "folders/dressfolk": ("images/shopos-squares/cases/dressfolk.webp", 0.1, 0, 0.8, 1),
    "folders/shein": ("images/shopos-squares/cases/shein.webp", 0.18, 0, 0.88, 1),
    "folders/jumper": ("images/shopos-squares/books/jumper.webp", 0, 0, 1, 1),
    "folders/wave": ("images/shopos-squares/studios/4lunches.webp", 0.34, 0, 0.78, 1),
    "folders/van-heusen": ("images/shopos-squares/cases/van-heusen.webp", 0.14, 0, 0.88, 1),
    "cluster/eye": ("unherd/film/d/060.webp", 0.22, 0.12, 0.66, 0.612),
    "cluster/figure": ("unherd/film/d/145.webp", 0.31, 0.02, 0.66, 0.81),
}
for folder in ("things", "folders", "cluster"):
    os.makedirs(f"{OUT}/{folder}", exist_ok=True)
for name in THINGS:
    im = Image.open(f"{OUT}/{name}.webp").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 * (a > 12)).getbbox())
    im.thumbnail((184, 184), Image.LANCZOS)
    tile = Image.new("RGBA", (192, 192))
    tile.alpha_composite(im, ((192 - im.width) // 2, (192 - im.height) // 2))
    tile.save(f"{OUT}/things/{name.split('/')[1]}.webp", quality=88, method=6)
for name, (src, *box) in CROPS.items():
    im = Image.open(f"{SRC}/{src}").convert("RGB")
    im = im.crop([round(v * im.size[i % 2]) for i, v in enumerate(box)])
    im.thumbnail((1500, 1000) if name.endswith("eye") else (520, 900), Image.LANCZOS)
    im.save(f"{OUT}/{name}.webp", quality=84, method=6)
