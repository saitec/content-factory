# The felt things that headline letters turn into on /shopos-website:
#   python3 scripts/things-sheet.py public/images/shopos-grid/things.webp <sheet.png>...
# Each sheet from Sloosh holds 4 columns by 3 rows of them on nothing. Every one is cut out whole,
# fitted to the same size in its own cell, and they are laid out 6 by 4, as Letters.tsx reads them.
import sys
import numpy as np
from PIL import Image
CELL, FIT, COLS, ROWS = 192, 176, 6, 4
out = Image.new("RGBA", (CELL * COLS, CELL * ROWS)); n = 0
for f in sys.argv[2:]:
    im = Image.open(f).convert("RGBA"); a = np.asarray(im)[..., 3] > 20
    def bands(line, want):                                  # the runs with something in them
        on = np.flatnonzero(np.diff(np.concatenate([[0], line.astype(int), [0]])))
        r = [(s, e) for s, e in zip(on[::2], on[1::2]) if e - s > 24]
        assert len(r) == want, (f, want, r); return r
    for t, b in bands(a.any(1), 3):
        for l, r in bands(a[t:b].any(0), 4):
            rows = np.flatnonzero(a[t:b, l:r].any(1)); c = im.crop((l, t + rows[0], r, t + rows[-1] + 1))
            k = FIT / max(c.size); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
            x, y = n % COLS * CELL, n // COLS * CELL; n += 1
            out.paste(c, (x + (CELL - c.width) // 2, y + (CELL - c.height) // 2))
assert n == COLS * ROWS, n
out.save(sys.argv[1], quality=88, method=6)
