"""The pictures on the belt: one atlas of stills and one sheet of films, both cut from public/v2."""
import json
import os
import subprocess

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
OUT = f"{ROOT}/public/world"
# id, ratio
STILLS = [
    ("hushel-cat", "9:16"), ("hushel-post", "1:1"), ("hushel-ad", "4:5"), ("hushel-ugc", "9:16"),
    ("blipo-story", "9:16"), ("blipo-loud", "16:9"), ("blipo-ugc", "9:16"), ("blipo-powder", "16:9"),
    ("zubbo-pour", "9:16"), ("zubbo-carousel", "1:1"), ("zubbo-fries", "9:16"), ("zubbo-thumb", "16:9"),
    ("ovvie-drop", "9:16"), ("ovvie-carousel", "1:1"), ("ovvie-ugc", "9:16"), ("ovvie-ad", "4:5"),
]
SIZE = {"9:16": (405, 720), "1:1": (512, 512), "4:5": (512, 640), "16:9": (680, 384)}
FILMS = ["hushel-cat", "zubbo-pour", "ovvie-drop", "ovvie-ugc"]
FW, FH = 360, 640


def cover(im, w, h):
    r = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


os.makedirs(OUT, exist_ok=True)
W, H, G = 2048, 3072, 4
sheet, cells = Image.new("RGB", (W, H)), {}
x = y = row = 0
for id_, ratio in sorted(STILLS, key=lambda s: -SIZE[s[1]][1]):
    w, h = SIZE[ratio]
    if x + w > W:
        x, y, row = 0, y + row, 0
    im = cover(Image.open(f"{ROOT}/public/v2/{id_}.jpg").convert("RGB"), w, h)
    sheet.paste(im, (x, y))
    # inset by a few pixels so mip levels don't bleed
    cells[id_] = [round((x + G) / W, 5), round(1 - (y + h - G) / H, 5), round((w - 2 * G) / W, 5), round((h - 2 * G) / H, 5)]
    x, row = x + w, max(row, h)
assert y + row <= H, y + row
sheet = sheet.crop((0, 0, W, y + row))
k = H / sheet.height
cells = {i: [c[0], round(1 - (1 - c[1]) * k, 5), c[2], round(c[3] * k, 5)] for i, c in cells.items()}
sheet.save(f"{OUT}/posts.webp", quality=84, method=6)

cw, ch = FW * 4, FH + 368
args = ["ffmpeg", "-y", "-v", "error"]
for f in FILMS + ["blipo-powder"]:
    args += ["-i", f"{ROOT}/public/v2/{f}.mp4"]
fc = "".join(f"[{i}:v]scale={FW}:{FH}:flags=lanczos,fps=24[v{i}];" for i in range(4)) + "[4:v]scale=656:368:flags=lanczos,fps=24[v4];"
fc += "[v0][v1][v2][v3]hstack=4[a];[v4]pad=1440:368:0:0[b];[a][b]vstack[o]"
subprocess.run(args + ["-filter_complex", fc, "-map", "[o]", "-t", "4", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "25", "-preset", "veryslow", "-g", "48", "-movflags", "+faststart", f"{OUT}/posts.mp4"], check=True)
films = {f: [round((i * FW + 2) / cw, 5), round(1 - (FH - 2) / ch, 5), round((FW - 4) / cw, 5), round((FH - 4) / ch, 5)] for i, f in enumerate(FILMS)}
films["blipo-powder"] = [round(2 / cw, 5), round(2 / ch, 5), round(652 / cw, 5), round(364 / ch, 5)]
json.dump({"stills": {i: {"r": dict(STILLS)[i], "uv": cells[i]} for i, _ in STILLS}, "films": films}, open(f"{ROOT}/src/components/world/engine/posts.json", "w"), separators=(",", ":"))
print(sheet.size, {f: os.path.getsize(f"{OUT}/{f}") // 1024 for f in ("posts.webp", "posts.mp4")})
