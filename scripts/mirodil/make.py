"""Makes every picture of Mirodil from the family's own animations (*.gif here).

1. cuts him out of the white background, without the ground shadow and the sparks;
2. enlarges the frames four times (Real-ESRGAN anime) and lines them up on the boots;
3. draws two frames between each pair (RIFE), so that he moves smoothly;
4. packs the movements into public/mirodil/*.avif and lib/mirodil-clips.ts, and
   renders the stills, the web icons, the Android icons and splash.

Run: python3 scripts/mirodil/make.py WORKDIR
Needs Pillow, numpy, scipy, opencv-python-headless, onnxruntime, and in WORKDIR:
  up.onnx    huggingface.co/RekluzLabs/realesrgan_anime6b.onnx
  rife.onnx  huggingface.co/yuvraj108c/rife-onnx (rife49_ensemble_True_scale_1_sim)
Enlarged and in-between frames are kept in WORKDIR; delete them to make them again.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
WORK = Path(sys.argv[1])

# The canvas of a frame. The figure is 560 high and stands on GROUND at MIDDLE.
W, H, MIDDLE, GROUND, TALL = 704, 640, 330, 628, 560
# How the figure stands in each animation: scale, middle of the boots, their bottom edge.
FIT = {"greet": (1.0, 181, 344.5), "joy": (1.0, 184, 341.5), "fist": (1.045, 179.5, 341.5), "think": (1.021, 181.5, 343.5)}
CALM = ("greet", 0)
CLIPS = {
    "wave": [("greet", i) for i in range(12)] + [CALM],
    "cheer": [CALM] + [("joy", i) for i in range(1, 11)] + [CALM],
    "praise": [CALM] + [("fist", i) for i in range(8, 12)],
    "think": [CALM] + [("think", i) for i in range(8, 11)],
}
BETWEEN = 3
SHEET_SCALE = 0.8


def biggest(mask):
    lab, n = ni.label(mask)
    return lab == 1 + int(np.argmax(ni.sum(mask, lab, range(1, n + 1))))


def outside(mask):
    """The parts of the mask that touch the border."""
    lab, _ = ni.label(mask)
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    return np.isin(lab, list(edge))


_model = {}


def model(name):
    import onnxruntime as ort

    return _model.setdefault(name, _model.get(name) or ort.InferenceSession(str(WORK / f"{name}.onnx")))


def big(clip, i):
    """One frame, four times larger, on clean white."""
    path = WORK / f"{clip}_{i:02d}.png"
    if not path.exists():
        gif = Image.open(HERE / f"{clip}.gif")
        gif.seek(i)
        a = np.asarray(gif.convert("RGB")).copy()
        f = a.astype(int)
        light = (f.min(2) > 150) & (f.max(2) - f.min(2) < 26)  # white, and the grey shadow
        a[~ni.binary_dilation(biggest(~outside(light)))] = 255
        x = np.pad(a, ((12, 12), (12, 12), (0, 0)), constant_values=255).astype("float32").transpose(2, 0, 1)[None] / 255
        r = model("up").run(None, {"input": x})[0][0].transpose(1, 2, 0).clip(0, 1)
        Image.fromarray((r[48:-48, 48:-48] * 255 + 0.5).astype("uint8")).save(path)
    return np.asarray(Image.open(path))


def key(clip, i):
    s, x, y = FIT[clip]
    k = TALL / (339 * 4) * s
    m = np.float32([[k, 0, MIDDLE - x * 4 * k], [0, k, GROUND - y * 4 * k]])
    return cv2.warpAffine(cv2.GaussianBlur(big(clip, i), (0, 0), 0.9), m, (W, H), flags=cv2.INTER_CUBIC, borderValue=(255, 255, 255))


def cut(a, rim=3):
    """White background to transparent; the black outline keeps a soft edge."""
    low = a.min(2).astype(int)
    fig = biggest(~outside(low > 236))
    edge = fig & (ni.distance_transform_edt(fig) <= rim) & (a.max(2) - low < 60)
    al = fig.astype(float)
    al[edge] = np.clip((1 - low[edge] / 255) * 1.15, 0, 1)
    out = a.astype(float)
    out[edge] = ((out[edge] - (1 - al[edge])[:, None] * 255) / np.maximum(al[edge], 0.05)[:, None]).clip(0, 255)
    return Image.fromarray(np.dstack([out, al * 255]).astype("uint8"), "RGBA")


def frames(name):
    keys = [key(*k) for k in CLIPS[name]]
    tensor = lambda a: a.astype("float32").transpose(2, 0, 1)[None] / 255
    out = []
    for j, a in enumerate(keys):
        out.append(cut(a))
        if j + 1 == len(keys):
            break
        for u in range(1, BETWEEN):
            path = WORK / f"between_{name}_{j:02d}_{u}.png"
            if not path.exists():
                r = model("rife").run(None, {"img0": tensor(a), "img1": tensor(keys[j + 1]), "timestep": np.float32([u / BETWEEN])})[0][0]
                Image.fromarray((r.transpose(1, 2, 0).clip(0, 1) * 255).astype("uint8")).save(path)
            out.append(cut(np.asarray(Image.open(path))))
    return out


def closed(im, eyes):
    """The same frame with closed eyes: (x, y, half width, half height) of each eye."""
    s = 4
    layer = Image.new("RGBA", (W * s, H * s))
    d = ImageDraw.Draw(layer)
    for x, y, rx, ry in eyes:
        skin = im.getpixel((int(x), int(y + ry + 5)))
        d.ellipse([(x - rx) * s, (y - ry) * s, (x + rx) * s, (y + ry) * s], fill=skin)
        d.arc([(x - rx * 0.86) * s, (y - ry * 0.65) * s, (x + rx * 0.86) * s, (y + ry * 0.7) * s], 15, 165, fill=(8, 6, 6, 255), width=int(4.4 * s))
    out = im.copy()
    out.alpha_composite(layer.resize((W, H), Image.LANCZOS))
    return out


def shadow(im):
    s = 2
    out = Image.new("RGBA", (W * s, H * s))
    ImageDraw.Draw(out).ellipse([(MIDDLE - 150) * s, (GROUND - 17) * s, (MIDDLE + 150) * s, (GROUND + 11) * s], fill=(62, 42, 62, 34))
    out = out.resize((W, H), Image.LANCZOS)
    out.alpha_composite(im)
    return out


def bust(clip, i, line):
    """Head and shoulders at full size, closed with a line like the rest of the outline."""
    s, x, y = FIT[clip]
    im = cut(np.pad(big(clip, i), ((8, 0), (0, 0), (0, 0)), constant_values=255), rim=7)
    # The same piece of the figure in every animation, in pixels of the calm one.
    box = [(x + (a - 181) / s) * 4 for a in (78, 250)], [(y + (b - 344.5) / s) * 4 + 8 for b in (2, 186)]
    im = im.crop([round(v) for v in (box[0][0], box[1][0], box[0][1], box[1][1])])
    if line:
        a = np.asarray(im).copy()
        a[-20:, :, :3] = 8
        im = Image.fromarray(a, "RGBA")
    return im


def icon(size, square, head):
    big_icon = Image.new("RGBA", (1024, 1024))
    d = ImageDraw.Draw(big_icon)
    d.rounded_rectangle([0, 0, 1023, 1023], 0 if square else 224, fill="#f6b71a")
    r = 350 if square else 400
    d.ellipse([512 - r, 512 - r, 512 + r, 512 + r], fill="#fff7ea")
    h = 730 if square else 830
    m = head.resize((round(head.width * h / head.height), h), Image.LANCZOS)
    big_icon.alpha_composite(m, (512 - m.width // 2, 1024 - h))
    if not square:
        mask = Image.new("L", (1024, 1024))
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, 1023, 1023], 224, fill=255)
        big_icon.putalpha(mask)
    return big_icon.resize((size, size), Image.LANCZOS)


def main():
    out = ROOT / "public" / "mirodil"
    clips = {n: frames(n) for n in CLIPS}
    calm, thinking = clips["wave"][0], clips["think"][-1]
    blinks = [closed(calm, [(311.5, 217, 21, 23), (382.5, 198, 17, 23)]), closed(thinking, [(303, 234.5, 25, 24), (376.6, 205.4, 18.5, 22.5)])]
    clips["calm"] = [calm, blinks[0], thinking, blinks[1]]

    table = {}
    for name, fs in clips.items():
        boxes = np.array([f.getbbox() for f in fs])
        x0, y0, x1, y1 = [int(v) for v in (*boxes[:, :2].min(0) - 2, *boxes[:, 2:].max(0) + 2)]
        w, h = round((x1 - x0) * SHEET_SCALE), round((y1 - y0) * SHEET_SCALE)
        cols = min(len(fs), 8)
        sheet = Image.new("RGBA", (w * cols, h * -(-len(fs) // cols)))
        for k, f in enumerate(fs):
            sheet.paste(f.crop((x0, y0, x1, y1)).resize((w, h), Image.LANCZOS), (k % cols * w, k // cols * h))
        # AVIF is half the size of WebP; a phone that cannot read it shows the still picture.
        sheet.save(out / f"{name}.avif", quality=62 if name == "calm" else 47, speed=4)
        table[name] = {"count": len(fs), "cols": cols, "w": w, "h": h, "at": [x0, y0, x1 - x0, y1 - y0]}
    (ROOT / "lib" / "mirodil-clips.ts").write_text(
        "// Made by scripts/mirodil/make.py: where the frames lie in public/mirodil/*.avif,\n"
        "// and which part of the canvas each of them covers.\n"
        f"export const CANVAS = {json.dumps(dict(w=W, h=H, middle=MIDDLE, ground=GROUND, tall=TALL))};\n"
        f"export const CLIPS = {json.dumps(table, indent=2)};\n"
    )
    stills = {"happy": calm, "wave": clips["wave"][12], "think": thinking, "cheer": clips["cheer"][18], "praise": clips["praise"][-1]}
    for n, f in stills.items():
        shadow(f).save(out / f"full-{n}.webp", quality=86, method=6)
    for n, k in {"happy": CALM, "think": ("think", 10), "cheer": ("joy", 3)}.items():
        b = bust(*k, line=True)
        b.resize((360, round(360 * 184 / 172)), Image.LANCZOS).save(out / f"face-{n}.webp", quality=86, method=6)

    head = bust(*CALM, line=False)
    for name, size, square in [("icon-192", 192, 0), ("icon-512", 512, 0), ("favicon-32", 32, 0), ("maskable-192", 192, 1), ("maskable-512", 512, 1), ("apple-touch-icon", 180, 1)]:
        icon(size, square, head).save(ROOT / "public" / "icons" / f"{name}.png", optimize=True)
    res = ROOT / "android" / "app" / "src" / "main" / "res"
    for dpi, launcher, maskable, splash in [("mdpi", 48, 82, 300), ("hdpi", 72, 123, 450), ("xhdpi", 96, 164, 600), ("xxhdpi", 144, 246, 900), ("xxxhdpi", 192, 328, 1200)]:
        icon(launcher, 0, head).save(res / f"mipmap-{dpi}" / "ic_launcher.png")
        icon(maskable, 1, head).save(res / f"mipmap-{dpi}" / "ic_maskable.png")
        icon(splash, 0, head).save(res / f"drawable-{dpi}" / "splash.png")
    icon(512, 0, head).save(ROOT / "android" / "store_icon.png")


main()
