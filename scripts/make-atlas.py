"""Cuts the loom and the soft atlas (ikat) of the design out of the family's own
drawing, scripts/atlas/loom-growth.gif, into public/atlas/:
- loom.webp is the empty wooden loom, loom-cloth.webp the cloth that grows on it;
- cloth.webp is the same cloth, repeating without a seam, for the narrow loom of
  a lesson and the bands of the landing page;
- ribbon.webp is the blurred silk that crosses the top of every screen.
Run: python3 scripts/make-atlas.py (needs numpy and Pillow).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
OUT = HERE.parent / "public" / "atlas"
gif = Image.open(HERE / "atlas" / "loom-growth.gif")
LOOM = (10, 68, 392, 340)


def frame(k):
    gif.seek(k)
    a = np.array(gif.convert("RGB")).astype(float)
    # The paper of the drawing becomes pure white, as the card it lies on.
    return np.clip(a * 255 / np.median(a[:40, :40].reshape(-1, 3), 0), 0, 255)


def picture(a):
    return Image.fromarray(a.astype("uint8"))


# The empty loom: the bare threads go on down to the lower beam in place of the first rows of cloth.
loom = frame(0)
threads = loom[132:160, 72:328]
threads = np.concatenate([threads, threads[::-1]])
for i, y in enumerate(range(160, 276)):
    loom[y, 72:331] = 255
    loom[y, 72:328] = threads[i % len(threads)] * 0.85 + 255 * 0.15
loom[loom.min(2) > 246] = 255
picture(loom).crop(LOOM).save(OUT / "loom.webp", quality=86)

full = picture(frame(gif.n_frames - 1)).crop(LOOM)
cloth = full.crop((40, 96, 345, 214)).convert("RGBA")
shape = Image.new("L", cloth.size, 0)
ImageDraw.Draw(shape).polygon([(24, 1), (279, 1), (287, 118), (12, 118)], fill=255)
cloth.putalpha(shape.filter(ImageFilter.GaussianBlur(1)))
cloth.save(OUT / "loom-cloth.webp", quality=86)

# Mirrored both ways, the cloth repeats without a seam.
piece = full.crop((70, 104, 308, 212))
w, h = piece.size
tile = Image.new("RGB", (w * 2, h * 2))
for x, y in ((0, 0), (1, 0), (0, 1), (1, 1)):
    p = piece.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if x else piece
    tile.paste(p.transpose(Image.Transpose.FLIP_TOP_BOTTOM) if y else p, (x * w, y * h))
tile.save(OUT / "cloth.webp", quality=84)

# The silk ribbon: the cloth laid askew, blurred, with folds of light, thinner to the right.
W, H = 860, 420
big = tile.resize((int(w * 2 * 1.9), int(h * 2 * 1.9)), Image.Resampling.BICUBIC)
sheet = Image.new("RGB", (1900, 1900))
for x in range(0, 1900, big.width):
    for y in range(0, 1900, big.height):
        sheet.paste(big, (x, y))
silk = sheet.rotate(-58, Image.Resampling.BICUBIC).crop((520, 740, 520 + W, 740 + H)).filter(ImageFilter.GaussianBlur(4))
yy, xx = np.mgrid[0:H, 0:W]
across = (xx * 0.42 + yy) / 420
light = 0.3 + 0.2 * np.sin(across * 9.5)
silk = picture(np.array(silk) * (1 - light[..., None]) + np.array([255, 252, 247]) * light[..., None]).convert("RGBA")
xs = np.linspace(-40, W + 40, 60)
edge = 372 - 330 * (np.clip(xs, 0, W) / W) ** 0.85 + 14 * np.sin(xs / 95)
mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).polygon([(-60, -60), (W + 60, -60), *[(float(x), float(y)) for x, y in zip(xs[::-1], edge[::-1])]], fill=255)
silk.putalpha(mask.filter(ImageFilter.GaussianBlur(9)))
silk.save(OUT / "ribbon.webp", quality=80)
