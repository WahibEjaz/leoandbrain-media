"""Shorten pauses inside a voice clip: keep the given [start, end] ranges (seconds), joined with 12 ms crossfades.
usage: python3 audio/cutpause.py file.wav 0:0.8 1.45:2.42 2.64:end"""
import sys
import numpy as np
from scipy.io import wavfile

path = sys.argv[1]
sr, x = wavfile.read(path)
x = x.astype(np.float64)
f = int(0.012 * sr)
out = np.zeros(0)
for r in sys.argv[2:]:
    a, b = r.split(":")
    seg = x[int(float(a) * sr): len(x) if b == "end" else int(float(b) * sr)].copy()
    if len(out) and len(seg) > f:
        ramp = np.linspace(0, 1, f)
        out[-f:] = out[-f:] * (1 - ramp) + seg[:f] * ramp
        seg = seg[f:]
    out = np.concatenate([out, seg])
wavfile.write(path, sr, np.clip(out, -32768, 32767).astype(np.int16))
print(path, round(len(out) / sr, 3))
