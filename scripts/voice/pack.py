"""Packs the recorded clips into public/voice: one loudness, small mp3 files, index.json.

python pack.py <work folder>. Clips that recognition did not confirm are left out:
the app then reads that text with another voice.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import soundfile as sf

work, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/voice")
OK, LOUDNESS, TAIL = 0.85, 0.09, 0.18  # similarity to the text; RMS of the speech; seconds of silence after a sentence
PACE = 15.5  # characters a second: faster sentences are slowed down for children, by 15% at most


def pack(job):
    src, dst, text = job
    a, sr = sf.read(src, dtype="float32")
    loud = np.abs(a) > 0.02 * np.abs(a).max()
    a = a * min(LOUDNESS / np.sqrt(np.mean(a[loud] ** 2)), 0.95 / np.abs(a).max())
    pace = len(text) / (loud.nonzero()[0][-1] - loud.nonzero()[0][0]) * sr
    tempo = min(1, max(0.85, PACE / pace)) if len(text) > 15 else 0.95
    a = np.concatenate([a, np.zeros(int(TAIL * sr), "float32")])
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={tempo:.3f}",
                    "-c:a", "libmp3lame", "-b:a", "48k", "-map_metadata", "-1", dst], input=a.tobytes(), check=True)


index = {}
for lang in ("ru", "en", "uz"):
    if not os.path.exists(f"{work}/out/{lang}.json"):
        continue
    os.makedirs(f"{out}/{lang}", exist_ok=True)
    clips = json.load(open(f"{work}/out/{lang}.json"))
    names = sorted(x["name"] for x in json.load(open(f"{work}/lines-{lang}.json")) if clips.get(x["name"], {}).get("score", 0) >= OK)
    with ThreadPoolExecutor() as pool:
        list(pool.map(pack, [(f"{work}/out/{lang}/{n}.wav", f"{out}/{lang}/{n}.mp3", clips[n]["text"]) for n in names]))
    index[lang] = names
    print(lang, len(names), "of", len(json.load(open(f"{work}/lines-{lang}.json"))))
json.dump(index, open(f"{out}/index.json", "w"), separators=(",", ":"))
