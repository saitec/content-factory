"""
The five letters of "AI Lab", black on nothing, for the cut papers under the name on the opening:
python3 tools/name/letters.py
letters.png is the label they come from (Sloosh).
"""
import glob, os, sys
sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
import numpy as np
from PIL import Image
from scipy import ndimage

photo = np.asarray(Image.open("tools/name/letters.png").convert("RGB"), float)
by = photo.shape[1] / 2048  # the numbers below were measured on a sheet this wide
ink = np.clip((205 - photo.max(2)) / 125, 0, 1)
marks, n = ndimage.label(ink > 0.5)
sizes = ndimage.sum_labels(ink > 0.5, marks, range(1, n + 1))
big = sorted((i + 1 for i in range(n) if sizes[i] > 20000 * by * by), key=lambda i: ndimage.find_objects(marks)[i - 1][1].start)
core = np.where(np.isin(marks, big), marks, 0)
far, at = ndimage.distance_transform_edt(core == 0, return_indices=True)
own = core[at[0], at[1]]
ink = ink * (far < 4)
# The A and the I touch
both = ink * (own == big[0])
x, x2, y = round(599 * by), round(572 * by), round(600 * by)
a, i = both.copy(), both.copy()
a[:, x:] = 0
a[:y, x2:] = 0
i[y:, :x] = 0
i[:y, :x2] = 0
for k, m in enumerate([a, i, *(ink * (own == b) for b in big[1:])], 1):
    ys, xs = np.nonzero(m > 0.3)
    m = m[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    letter = Image.new("RGBA", m.shape[::-1], (24, 22, 20, 0))
    letter.putalpha(Image.fromarray((m * 255).astype("uint8")))
    letter = letter.resize((round(200 * letter.width / letter.height), 200), Image.LANCZOS)
    letter.save(f"public/images/shopos-squares/wall/letter-{k}.webp", quality=88, method=6)
    print(k, letter.size)
