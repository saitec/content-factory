"""
The handwriting and the sticky notes, cut out of the sheets they were made on (Sloosh: brush-1.png to brush-5.png, sticky-1.png and sticky-2.png):
python3 tools/wall/hand.py <folder with the sheets> tools/wall public/images/shopos-squares/wall
Writes hand.webp and hand.json, which notes.js writes with, and the sticky notes, each with a red pin in it (pins/), ready for the page.
room.json is how wide and high each phrase may be, for the notes to hold it.
The pencil on the wall is in one hand; a sticky note is written on with a fat marker, and keeps its own ink.
"""
import glob
import json
import os
import sys

sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image
from scipy import ndimage

src, tool, wall = sys.argv[1:]
pins = f"{tool}/pins"
# In two columns each
SHEETS = {
    "brush-1": "we acquire|great companies,\naccelerate|and scale.\nwho is|this for?\nnobody built this|they scroll past\nsent to a friend|it smiled. keep it\ngo on sunday|more of these\nwatched twice|not our blue",
    "brush-2": "even colder|colder\ncold|who are we?\nthis doesn't|too loud?\nfinal FINAL|final 2\nfinal|1st idea: no\n2nd idea: no|9th idea: yes\neven shorter.|shorter.",
    "brush-3": "take 1|take 2\ntake 3|take 4\nmake them|laugh\nfirst|no,\nhmm|how\nwhat|look\nthink|7x",
    "brush-4": "do not touch|24 h. go!\nthis one!|this works\ntoo shouty|why though?\nyour voice|why\nhi.|no.\ndo|5",
    "brush-5": "commerce &|conversion\nperformance|marketing\nconsumer|intelligence\ncreative|generation",
}


def cells(ink, rows, columns):
    """The phrases of a sheet in columns, by row: each mark goes to the row its middle is nearest to, for rows are not level."""
    wide = ink.shape[1]
    empty = np.flatnonzero((ink > 0.3).sum(0) == 0)
    cuts = [0]
    for c in range(1, columns):
        near = [run for run in runs(np.isin(np.arange(wide), empty), 1) if abs((run[0] + run[1]) / 2 - c * wide / columns) < 0.12 * wide]
        cuts.append(int(np.mean(max(near, key=lambda run: run[1] - run[0]))))
    grid = [[None] * columns for _ in range(rows)]
    for c, (left, right) in enumerate(zip(cuts, cuts[1:] + [wide])):
        half = ink[:, left:right]
        marks, n = ndimage.label(half > 0.15)
        size = ndimage.sum_labels(half, marks, range(1, n + 1))
        middle = np.array([y for y, _ in ndimage.center_of_mass(half, marks, range(1, n + 1))])
        big = size > 0.25 * np.median(size)
        at = np.linspace(middle[big].min(), middle[big].max(), rows)
        for _ in range(30):
            own = np.abs(middle[:, None] - at).argmin(1)
            at = np.array([np.average(middle[(own == k) & big], weights=size[(own == k) & big]) for k in range(rows)])
        for k in range(rows):
            alone = np.where(np.isin(marks, np.flatnonzero(own == k) + 1), half, 0)
            ys, xs = [np.flatnonzero((alone > 0.2).any(axis)) for axis in (1, 0)]
            grid[k][c] = np.pad(alone[ys[0] : ys[-1] + 1, xs[0] : xs[-1] + 1], 4)
    return grid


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
    scan = np.asarray(Image.open(glob.glob(f"{src}/{sheet}.*")[0]).convert("L"), float)
    # As white all over as the paper is: the light falls off to one side
    scan = scan / ndimage.zoom(ndimage.gaussian_filter(ndimage.maximum_filter(scan[::8, ::8], 25), 12), 8, order=1)[: scan.shape[0], : scan.shape[1]]
    ink = np.clip((0.86 - scan) / 0.5, 0, 1)
    marks, n = ndimage.label(ink > 0.15)
    ink[np.isin(marks, np.flatnonzero(ndimage.sum_labels(ink, marks, range(n + 1)) < 60))] = 0
    lines = [line.split("|") for line in lines.split("\n")]
    cut = {text: part for texts, parts in zip(lines, cells(ink, len(lines), len(lines[0]))) for text, part in zip(texts, parts)}
    # The notes are laid out for these sizes: the words are as large as that, and none is wider
    first = json.load(open(f"{tool}/room.json"))
    by = 1.04 * float(np.median([first[text][0] / part.shape[1] for text, part in cut.items()]))
    for text, part in cut.items():
        k = min(by, first[text][0] / part.shape[1])
        # These stand in a circle
        if text in ("7x", "5", "why", "your voice"):
            k = min(k, 0.9 * first[text][0] / part.shape[1], 0.95 * first[text][1] / part.shape[0])
        small = Image.fromarray((part * 255).astype("uint8")).resize((round(part.shape[1] * k), round(part.shape[0] * k)), Image.LANCZOS)
        part = np.asarray(small, float) / 255
        # These have long bars, which look like a line to stand on: it is where most of the letters end
        marks, n = ndimage.label(part > 0.3)
        ends = sorted((ys.stop, xs.stop - xs.start) for ys, xs in ndimage.find_objects(marks) if ys.stop - ys.start > 0.3 * part.shape[0])
        half = sum(wide for _, wide in ends) / 2
        words[text] = (part, next(end for i, (end, _) in enumerate(ends) if sum(wide for _, wide in ends[: i + 1]) >= half))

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
# Which of the two sheets each is from: both have all six, in the same places
FROM = {"for": 2, "shorter": 1, "ninth": 2, "laugh": 1, "tape": 1}
# Which pin, how far across the note, and how much of its width it is
PINS = {"for": (2, 0.4), "ninth": (3, 0.8), "shorter": (1, 0.82), "laugh": (4, 0.42)}


def cut_out(name, photo, blue, lit, mine, others, t, b, l, r):
    """One note, with its pin, ready for the page."""
    H, WW = photo.shape[:2]
    wide = r - l
    m = 90
    top, left = max(0, t - m // 3), max(0, l - m)
    box = np.s_[top : min(H, b + m + 40), left : min(WW, r + m)]
    own = mine[box] & lit[box] & (blue[box] > (14 if name == "tape" else 34))
    whole = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(own, 20), iterations=12)), iterations=6)[20:-20, 20:-20]
    solid = np.clip(ndimage.gaussian_filter(ndimage.binary_erosion(whole, iterations=2).astype(float), 0.9), 0, 1)
    part = photo[box].copy()
    light = part.mean(2)
    # The bare wall is not one white either: it is what is brightest nearby
    bare = np.percentile(light[solid < 0.01], 80)
    shade = ndimage.gaussian_filter(np.clip((0.965 * bare - light) / bare, 0, 1), 1.2)
    edge = np.minimum.reduce(np.meshgrid(*[np.minimum(np.arange(k), np.arange(k)[::-1]) for k in part.shape[:2]], indexing="ij"))
    # Only its own, which is what is nearer to it than to the next
    far = [ndimage.distance_transform_edt(~at) for at in (whole, others[box])] if others[box].any() else [0, 90]
    shade *= np.clip(edge / 45, 0, 1) * np.clip((far[1] - far[0]) / 40, 0, 1) * (1 - solid)
    alpha = solid + shade * (1 - solid)
    rgb = part * (solid / np.maximum(alpha, 1e-6))[..., None]
    out = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).round().astype("uint8")
    note = Image.fromarray(out)
    if name in PINS:
        which, across = PINS[name]
        pin = Image.open(f"{pins}/pin-{which}.png")
        k = 0.215 * wide / 290
        pin = pin.resize((round(pin.width * k), round(pin.height * k)), Image.LANCZOS)
        # Its needle goes in just under the top edge; its head may stand over that
        at = (round(l - left + across * wide - 0.4 * pin.width), round(t - top + 0.055 * wide - 0.62 * pin.height))
        over = max(0, -at[1])
        room = Image.new("RGBA", (note.width, note.height + over), (0, 0, 0, 0))
        room.paste(note, (0, over))
        room.alpha_composite(pin, (at[0], at[1] + over))
        note = room
    note.thumbnail((620, 620) if name != "tape" else (760, 760), Image.LANCZOS)
    note.save(f"{wall}/{name}.webp", quality=88)
    print(name, note.size)


for number in (1, 2):
    photo = np.asarray(Image.open(f"{src}/sticky-{number}.png").convert("RGB"), float)
    H, WW = photo.shape[:2]
    blue = photo[..., :2].mean(2) - photo[..., 2]
    # The shadow under a yellow note is yellow too, but never as red as the paper, even where that is dark
    lit = ndimage.binary_opening((blue > 14) & (photo[..., 0] > 180), iterations=3)
    marks, n = ndimage.label(ndimage.binary_fill_holes(lit))
    sizes = ndimage.sum_labels(marks > 0, marks, range(1, n + 1))
    six = np.argsort(sizes)[::-1][:6] + 1
    for i in six:
        ys, xs = np.nonzero(marks == i)
        name = ("for", "shorter", "ninth", "laugh", "twice", "tape")[(ys.mean() > H / 2) * 3 + int(xs.mean() / WW * 3)]
        if name == "twice":  # on the sheet, but not on any page
            continue
        if FROM[name] == number:
            cut_out(name, photo, blue, lit, marks == i, np.isin(marks, six) & (marks != i), ys.min(), ys.max(), xs.min(), xs.max())
print(len(boxes), "words", sheet.size)
