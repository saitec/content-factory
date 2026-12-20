# The pictures on the case cards of /shopos-website: photographs made in Sloosh, each on its own
# coloured backdrop, which fills the whole card when it is pointed at.
#   python3 -I scripts/case-art.py <dir with cosmix.png, dressfolk.png, ...> [name ...]
# Each is cut to the card's shape, 360 : 460, about its middle, and saved as
# public/images/shopos-grid/cases/<name>.webp, 800 by 1022.
import sys, os, site
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageOps

src = sys.argv[1]
names = sys.argv[2:] or ["cosmix", "dressfolk", "oddgiraffe", "necesera", "petsy", "myavni"]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/images/shopos-grid/cases")
for name in names:
    pic = ImageOps.fit(Image.open(os.path.join(src, name + ".png")).convert("RGB"), (800, 1022), Image.LANCZOS)
    file = os.path.join(out, name + ".webp")
    pic.save(file, quality=84, method=6)
    print(name, pic.size, os.path.getsize(file))
