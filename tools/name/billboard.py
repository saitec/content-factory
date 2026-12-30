"""
The walking billboard of the opening, from the one among the page's pictures, turned to face left, with our line on it:
python3 tools/name/billboard.py
face.png is the line, set in the page's own serif (Newsreader 650, 232px on 1200 x 600).
"""
import glob, os, sys
sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image

PAGE = "public/images/shopos-squares/"
W, H = 1200, 600
# Where the board's own corners are in the picture
BOARD = [(183, 158), (754, 60), (754, 384), (176, 441)]
photo = Image.open(PAGE + "tiles/billboard-legs.webp").convert("RGBA").resize((960, 960), Image.LANCZOS)
photo = photo.transpose(Image.FLIP_LEFT_RIGHT)
rows, to = [], []
for (x, y), (u, v) in zip(BOARD, [(0, 0), (W, 0), (W, H), (0, H)]):
    rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
    to += [u, v]
face = Image.open("tools/name/face.png").convert("RGBA").resize((W, H))
face = face.transform(photo.size, Image.PERSPECTIVE, np.linalg.solve(np.array(rows, float), np.array(to, float)), Image.BICUBIC)
under, over = np.asarray(photo, float).copy(), np.asarray(face, float)
on = over[..., 3:] / 255
under[..., :3] = under[..., :3] * (1 - on) + on * under[..., :3] / 255 * over[..., :3]
out = Image.fromarray(under.astype("uint8"))
out = out.crop(out.getbbox())
out.save(PAGE + "wall/billboard.webp", quality=86, method=6)
print(out.size)
