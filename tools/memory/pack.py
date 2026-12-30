"""Packs what memory.py renders for the page:  python3 pack.py <folder> <public/images/shopos-squares>"""
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

src, out = sys.argv[1:3]
THINGS = ["positioning", "voice", "decisions", "interviews", "feedback", "category", "ads", "store", "sales", "films", "posts", "catalogs"]
os.makedirs(f"{out}/memory", exist_ok=True)
os.makedirs(f"{out}/pixels", exist_ok=True)

for name in ["base"] + [f"layer-{i}" for i in range(5)] + THINGS:
    im = Image.open(f"{src}/{name}.png").convert("RGBA")
    im.save(f"{out}/memory/{name}.webp", quality=86, method=6)

# The shop stands on the page. A soft shadow has no end: let it run out before the picture does.
im = Image.open(f"{src}/shop.png").convert("RGBA")
w, h = im.size
soft = Image.new("L", (w, h), 0)
ImageDraw.Draw(soft).ellipse((w * 0.03, h * 0.03, w * 0.97, h * 0.97), fill=255)
im.putalpha(ImageChops.multiply(im.getchannel("A"), soft.filter(ImageFilter.GaussianBlur(w * 0.02))))
im.save(f"{out}/shop.webp", quality=88, method=6)

# The tunnel's pictures are made of points: small, tight, and with nothing but the thing itself.
for i, name in enumerate(["voice", "interviews", "store", "films", "whole"]):
    im = Image.open(f"{src}/{name}.png").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 128 else 0).getbbox())
    side = max(im.size)
    square = Image.new("RGBA", (side, side), (255, 255, 255, 0))
    square.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    square.resize((102, 102), Image.LANCZOS).save(f"{out}/pixels/{i}.png")
