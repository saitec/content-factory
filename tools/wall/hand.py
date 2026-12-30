"""
The handwriting and the sticky notes, cut out of the sheets they were made on (Sloosh: hand-1.png to hand-3.png, sticky.png, lab.png):
python3 tools/wall/hand.py <folder with the sheets> tools/wall public/images/shopos-squares/wall
Writes hand.webp and hand.json, which notes.js writes with, and the sticky notes and the "AI Lab" label, ready for the page.
Everything on the wall is in one hand: what the sticky notes said when they were made is wiped off, and written again.
"""
import glob
import json
import os
import sys

sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

src, tool, wall = sys.argv[1:4]
SHEETS = {
    "hand-1": """make it|run it|learn
again!|they leave here|seconds
nobody built this|again, but slower|take 1
take 2|take 3|take 4
7x|cold|colder
even colder|24 h. go!|which one?
all of them|too loud?|no.
it smiled. keep it|but why?|go on sunday
too shouty|sounds like you|more of these
why|how|what
so what?|look|think
do|final|final 2
final FINAL|hi.|5""",
    "hand-2": """this works|this doesn't|A
B|this one!|they stay
they scroll past|watched twice|sent to a friend
nobody clicked|try this next|who are we?
same bag, new line|why though?|love this
boring|your voice|not our blue
yes!|hmm|test it""",
    "hand-3": """we acquire|great companies,|accelerate
and scale.|who is|this for?
make them|laugh|first
shorter.|no,|even shorter.
1st idea: no|2nd idea: no|9th idea: yes
do not touch|agencies|brands""",
}


def runs(on, gap):
    """Where `on` is true, as [from, to], runs closer than `gap` taken together."""
    out = []
    for i in np.flatnonzero(on):
        if out and i - out[-1][1] <= gap:
            out[-1][1] = i + 1
        else:
            out.append([i, i + 1])
    return out


words = {}
for sheet, lines in SHEETS.items():
    path = f"{src}/{sheet}.png"
    if not os.path.exists(path):
        continue
    scan = Image.open(path).convert("L")
    # One was written a little larger, and one much smaller
    by = {"hand-2": 0.88, "hand-3": 2.2}.get(sheet, 1)
    scan = scan.resize((round(scan.width * by), round(scan.height * by)), Image.LANCZOS)
    grey = np.asarray(scan, float)
    ink = np.clip((225 - grey) / 190, 0, 1) if by < 2 else np.clip((190 - grey) / 90, 0, 1)
    marks, n = ndimage.label(ink > 0.15)
    ink[np.isin(marks, np.flatnonzero(ndimage.sum_labels(ink, marks, range(n + 1)) < 12))] = 0
    lines = [line.split("|") for line in lines.split("\n")]
    rows = runs((ink > 0.3).sum(1) > 0, 14)
    assert len(rows) == len(lines), (sheet, len(rows), len(lines))
    for (top, bottom), texts in zip(rows, lines):
        line = ink[top:bottom]
        parts = runs((line > 0.3).sum(0) > 0, 150)
        assert len(parts) == len(texts), (texts, parts)
        for (left, right), text in zip(parts, texts):
            cut = np.pad(line[:, left:right], 4)
            ys = np.flatnonzero((cut > 0.2).any(1))
            cut = cut[ys[0] : ys[-1] + 1]
            # The line it stands on: below it there is only what hangs down
            full = ndimage.gaussian_filter1d((cut > 0.3).sum(1).astype(float), 2)
            drop = full[:-6] - full[6:]
            half = len(drop) // 3
            words[text] = (cut, int(half + np.argmax(drop[half:])) + 5)

W = 1500
x = y = high = 0
boxes = {}
for text, (cut, base) in words.items():
    h, w = cut.shape
    if x + w > W:
        x, y, high = 0, y + high + 4, 0
    boxes[text] = [x, y, w, h, base]
    x, high = x + w + 4, max(high, h)
page = np.zeros((y + high, W))
for text, (cut, _) in words.items():
    x, y, w, h, _ = boxes[text]
    page[y : y + h, x : x + w] = cut
sheet = Image.new("RGBA", (W, page.shape[0]), (0, 0, 0, 0))
sheet.putalpha(Image.fromarray((page * 255).round().astype("uint8")))
sheet.save(f"{tool}/hand.webp", quality=92)
json.dump(boxes, open(f"{tool}/hand.json", "w"), indent=0)

# ---- the sticky notes: the paper as it is, and its shadow as black that lets the wall through
# What each says: the words, how wide they are and where their line starts and stands, all in parts of the paper's width
SAYS = {
    "for": [("who is", 0.52, 0.15, 0.33), ("this for?", 0.7, 0.14, 0.68)],
    "shorter": [("shorter.", 0.6, 0.13, 0.27), ("no,", 0.2, 0.15, 0.51), ("even shorter.", 0.78, 0.13, 0.76)],
    "ninth": [("1st idea: no", 0.7, 0.13, 0.27), ("2nd idea: no", 0.73, 0.13, 0.5), ("9th idea: yes", 0.76, 0.13, 0.75)],
    "laugh": [("make them", 0.72, 0.13, 0.28), ("laugh", 0.45, 0.16, 0.54), ("first", 0.38, 0.17, 0.82)],
    "tape": [("do not touch", 0.62, 0.19, 0.17)],
}
photo = np.asarray(Image.open(f"{src}/sticky.png").convert("RGB"), float)
H, WW = photo.shape[:2]
blue = photo[..., :2].mean(2) - photo[..., 2]
paper = ndimage.binary_opening(blue > 14, iterations=3)
marks, n = ndimage.label(paper)
sizes = ndimage.sum_labels(paper, marks, range(1, n + 1))
wanted = [i + 1 for i in np.argsort(sizes)[::-1][:6]]
names = {}
for i in wanted:
    ys, xs = np.nonzero(marks == i)
    names[("for", "shorter", "ninth", "laugh", "twice", "tape")[(ys.mean() > H / 2) * 3 + int(xs.mean() / WW * 3)]] = (i, ys.min(), ys.max(), xs.min(), xs.max())
for name, (i, t, b, l, r) in names.items():
    if name not in SAYS:
        continue
    m = 90
    top, left = max(0, t - m // 3), max(0, l - m)
    box = np.s_[top : min(H, b + m + 40), left : min(WW, r + m)]
    # The shadow under a yellow note is a little yellow too
    own = (marks[box] == i) & (blue[box] > (16 if name == "tape" else 40))
    whole = ndimage.binary_fill_holes(ndimage.binary_closing(own, iterations=8))
    solid = np.clip(ndimage.gaussian_filter(ndimage.binary_erosion(whole, iterations=2).astype(float), 0.9), 0, 1)
    part = photo[box].copy()
    light = part.mean(2)
    # The bare wall is not one white either: it is what is brightest nearby
    bare = np.percentile(light[solid < 0.01], 80)
    shade = ndimage.gaussian_filter(np.clip((bare - 3 - light) / bare, 0, 1), 1.2)
    edge = np.minimum.reduce(np.meshgrid(*[np.minimum(np.arange(k), np.arange(k)[::-1]) for k in part.shape[:2]], indexing="ij"))
    shade *= np.clip(edge / 45, 0, 1) * (1 - solid)
    # The old ink goes: there the paper is what it is round about
    around = ndimage.median_filter(light[::8, ::8], 41).repeat(8, 0).repeat(8, 1)[: light.shape[0], : light.shape[1]]
    # Ink is far darker than a fold; what is left of it at its edges goes with it
    old = ndimage.binary_dilation((light < around - 62) & ndimage.binary_erosion(whole, iterations=5), iterations=11)
    clean = (whole & ~old).astype(float)
    near = ndimage.gaussian_filter(clean, 22)
    rough = np.random.default_rng(3).normal(0, 1.6, light.shape)
    for k in range(3):
        fill = ndimage.gaussian_filter(part[..., k] * clean, 22) / np.maximum(near, 1e-4) + rough
        part[..., k] = np.where(ndimage.gaussian_filter(old.astype(float), 2) > 0.5, fill, part[..., k])
    # And the new, as level as the note is
    wide = r - l
    ink = Image.new("L", (part.shape[1], part.shape[0]), 0)
    turn = 0.8 if name == "tape" else 2.4
    for text, size, x, y in SAYS[name]:
        cut, base = words[text]
        by = size * wide / cut.shape[1]
        # Pressed harder than the pen was
        word = Image.fromarray((np.clip(ndimage.gaussian_filter(ndimage.grey_dilation(cut, size=(4, 4)), 0.7), 0, 1) * 255).astype("uint8"))
        word = word.resize((round(word.width * by), round(word.height * by)), Image.LANCZOS)
        sheet_of = Image.new("L", ink.size, 0)
        at = (l - left + x * wide, t - top + y * wide)
        sheet_of.paste(word, (round(at[0]), round(at[1] - base * by)))
        ink = Image.fromarray(np.maximum(np.asarray(ink), np.asarray(sheet_of.rotate(turn, Image.BICUBIC, center=at))))
    if name == "ninth":  # The one it is, ringed
        pen = ImageDraw.Draw(ink)
        a = np.linspace(-2.3, 4.5, 160)
        cx, cy = l - left + 0.8 * wide, t - top + 0.68 * wide
        grow = 1 + 0.05 * (a + 2.3) / 6.8
        pen.line([(cx + 0.122 * wide * g * np.cos(k - 0.1), cy + 0.105 * wide * g * np.sin(k)) for k, g in zip(a, grow)], fill=235, width=9, joint="curve")
    dark = (np.asarray(ink) / 255 * 0.92)[..., None]
    part = part * (1 - dark) + np.array([26, 26, 26]) * dark
    alpha = solid + shade * (1 - solid)
    rgb = part * (solid / np.maximum(alpha, 1e-6))[..., None]
    out = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).round().astype("uint8")
    note = Image.fromarray(out)
    note.thumbnail((620, 620) if name != "tape" else (760, 760), Image.LANCZOS)
    note.save(f"{wall}/{name}.webp", quality=88)
    print(name, note.size)
print(len(boxes), "words", sheet.size)

# ---- "AI Lab" on its cut papers, out of the green it was made on
photo = np.asarray(Image.open(f"{src}/lab.png").convert("RGB"), float)
green = photo[..., 1] - np.maximum(photo[..., 0], photo[..., 2])
marks, n = ndimage.label(green < 90)
solid = marks == 1 + int(np.argmax(ndimage.sum_labels(green < 90, marks, range(1, n + 1))))
solid = ndimage.binary_erosion(ndimage.binary_fill_holes(solid), iterations=2)
# No green light on the edges
photo[..., 1] = np.minimum(photo[..., 1], np.maximum(photo[..., 0], photo[..., 2]))
ys, xs = np.nonzero(solid)
box = np.s_[ys.min() - 4 : ys.max() + 5, xs.min() - 4 : xs.max() + 5]
soft = np.clip(ndimage.gaussian_filter(solid.astype(float), 1), 0, 1)
label = Image.fromarray(np.dstack([photo[box], soft[box] * 255]).round().astype("uint8"))
label.thumbnail((1000, 1000), Image.LANCZOS)
label.save(f"{wall}/label.webp", quality=90)
print("label", label.size)
