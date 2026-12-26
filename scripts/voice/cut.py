"""Cuts one long recording into its sentences by the pauses between them.

python cut.py <work folder> <text number> <file.mp3> [speed]
The text numbers and their sentences are in <work folder>/texts-uz.json.
Of all pauses it takes the ones that are long and leave every sentence about as
long as its text; a sentence that is too short or too long for its text is marked with "?".
"""
import json, os, subprocess, sys

import numpy as np
import soundfile as sf

work, n, src = sys.argv[1], int(sys.argv[2]), sys.argv[3]
speed = sys.argv[4] if len(sys.argv) > 4 else "1"
SR, HOP = 24000, 240
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", src, "-af", f"atempo={speed}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, "float32")
lines = next(x for x in json.load(open(f"{work}/texts-uz.json")) if x["n"] == n)["lines"]
rms = np.sqrt(np.convolve(a**2, np.ones(HOP * 2) / (HOP * 2), "same")[::HOP])
quiet = rms < 0.03 * np.percentile(rms, 95)
runs, start = [], None
for i, q in enumerate([*quiet, False]):
    if q and start is None:
        start = i
    if not q and start is not None:
        runs.append((start, i))
        start = None
first = runs[0][1] if runs and runs[0][0] == 0 else 0
last = runs[-1][0] if runs and runs[-1][1] >= len(quiet) - 1 else len(quiet)
pauses = [(s, e) for s, e in runs if s > first and e < last and e - s >= 8]
if len(pauses) < len(lines) - 1:
    sys.exit(f"only {len(pauses)} pauses for {len(lines)} sentences")

size = np.array([len(x["text"]) + 6 for x in lines], float)
rate = (last - first - sum(e - s for s, e in pauses)) / size.sum()
points = [(first, first), *pauses, (last, last)]
INF = float("inf")
cost = {(0, 0): (0.0, None)}
for k in range(1, len(lines) + 1):
    for j in range(k, len(points)):
        if (k == len(lines)) != (j == len(points) - 1):
            continue
        s, e = points[j]
        reward = 0 if j == len(points) - 1 else min((e - s) / 60, 1.2)
        best = min(((cost[k - 1, i][0] + 3 * np.log((s - points[i][1] + 1) / (size[k - 1] * rate)) ** 2 - reward, i)
                    for i in range(k - 1, j) if (k - 1, i) in cost), default=(INF, None))
        if best[1] is not None:
            cost[k, j] = best
j, cuts = len(points) - 1, []
for k in range(len(lines), 0, -1):
    i = cost[k, j][1]
    cuts.append((points[i][1], points[j][0], points[j][1] - points[j][0]))
    j = i
cuts.reverse()

os.makedirs(f"{work}/out/uz", exist_ok=True)
path = f"{work}/out/uz.json"
rep = json.load(open(path)) if os.path.exists(path) else {}
for x, z, (s, e, gap) in zip(lines, size, cuts):
    clip = a[max(0, s - 4) * HOP:(e + 6) * HOP]
    ratio = (e - s) / (z * rate)
    odd = not 0.6 < ratio < 1.6 and len(x["text"]) > 10
    sf.write(f"{work}/out/uz/{x['name']}.wav", clip, SR)
    rep[x["name"]] = {"score": 0.5 if odd else 1, "text": x["text"], "sec": round(len(clip) / SR, 2), "file": n}
    print("?" if odd else " ", f"{s / 100:6.2f}-{e / 100:6.2f} x{ratio:.2f} pause {gap / 100:.2f}", x["text"])
json.dump(rep, open(path, "w"), ensure_ascii=False, indent=1)
print("rate", round(1 / rate * 100, 1), "characters a second; all pauses", [round((e - s) / 100, 2) for s, e in pauses])
