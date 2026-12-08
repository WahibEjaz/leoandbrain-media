"""Episode 1 sound: synthesized SFX + a light plucky music bed + the voice clips, mixed to one stereo WAV."""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 31.1
rng = np.random.default_rng(7)
N = int(DUR * SR)
mix_sfx = np.zeros(N)
mix_mus = np.zeros(N)
mix_vox = np.zeros(N)

def env(n, a=0.005, r=0.1):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)

def lp(x, f):
    return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)

def hp(x, f):
    return sosfilt(butter(2, f, btype="high", fs=SR, output="sos"), x)

def place(buf, t, x, gain=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain

def whoosh(d=0.35, up=True):
    n = int(d * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    for k in range(8):
        a, b = k * n // 8, (k + 1) * n // 8
        f = 400 + (2600 if up else 1400) * np.sin(np.pi * (a + b) / 2 / n)
        out[a:b] = bp(noise, max(80, f * 0.6), min(SR / 2 - 100, f * 1.6))[a:b]
    return out * np.sin(np.pi * t / d) ** 1.5 * 0.5

def pop(f0=520, f1=980, d=0.09):
    t = np.arange(int(d * SR)) / SR
    f = np.linspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.06) * 0.5

def ding():
    d = 0.7; t = np.arange(int(d * SR)) / SR
    a = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 7)
    b = np.sin(2 * np.pi * 1975.5 * t) * np.exp(-t * 6) * np.where(t > 0.09, 1, 0)
    return (a + 0.8 * b) * 0.35

def boom(f=55, d=0.9):
    t = np.arange(int(d * SR)) / SR
    tone = np.sin(2 * np.pi * (f + 40 * np.exp(-t * 18)) * t) * np.exp(-t * 3.2)
    thump = lp(rng.standard_normal(len(t)), 200) * np.exp(-t * 25) * 0.6
    return (tone + thump) * 0.9

def thunk():
    d = 0.12; t = np.arange(int(d * SR)) / SR
    return (lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 60) + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 40)) * 0.6

def pluck(f, d=0.6, bright=0.5):
    n = int(d * SR); p = int(SR / f)
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.996 if bright > 0.4 else 0.99)
    return out * env(n, 0.001, 0.05)

def riser(d=3.5):
    n = int(d * SR); t = np.arange(n) / SR
    f = 200 * (2 ** (t / d * 3))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
    noise = hp(rng.standard_normal(n), 2000) * 0.08 * (t / d)
    return (tone + noise) * (t / d) ** 1.4

def heartbeat():
    d = 0.7; t = np.arange(int(d * SR)) / SR
    def beat(t0, g):
        tt = np.clip(t - t0, 0, None)
        return np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 22) * (t >= t0) * g
    return (beat(0, 1.0) + beat(0.16, 0.7)) * 0.9

def clicks(d=1.8, rate=9):
    n = int(d * SR); out = np.zeros(n)
    k = 0.0
    while k < d - 0.05:
        c = hp(rng.standard_normal(int(0.012 * SR)), 2500) * np.exp(-np.arange(int(0.012 * SR)) / SR * 400)
        place_arr(out, k, c * 0.35)
        k += 1 / rate * rng.uniform(0.6, 1.3)
    return out

def place_arr(buf, t, x):
    i = int(t * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i]

def rustle(d=2.0):
    n = int(d * SR); out = np.zeros(n)
    for k in np.arange(0, d - 0.15, 0.17):
        b = bp(rng.standard_normal(int(0.12 * SR)), 2000, 7000) * env(int(0.12 * SR), 0.01, 0.08) * 0.18
        place_arr(out, k + rng.uniform(0, 0.05), b)
    return out

def sip():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 700, 2500) * np.sin(np.pi * t / d) * 0.25
    return x

def ribbit():
    out = []
    for f0 in (420, 360):
        d = 0.11; t = np.arange(int(d * SR)) / SR
        f = f0 - 160 * t / d
        out.append(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12 * env(len(t), 0.005, 0.04))
        out.append(np.zeros(int(0.05 * SR)))
    return lp(np.concatenate(out), 2500)

def boing():
    d = 0.5; t = np.arange(int(d * SR)) / SR
    f = 180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4) + 140 * (1 - np.exp(-t * 6))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.4

def twang():
    return pluck(rng.uniform(260, 330), 0.5) * 0.45

# ---------------- music bed: light plucky loop, 112 bpm ----------------
bpm = 112; beat = 60 / bpm
chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]  # C Am F G
bass = [130.8, 110.0, 87.3, 98.0]
cache = {}
def pl(f, d, b=0.5):
    key = (round(f, 1), d)
    if key not in cache: cache[key] = pluck(f, d, b)
    return cache[key]
t0 = 0.0
bar = 0
while t0 < DUR:
    ch = chords[bar % 4]
    place(mix_mus, t0, pl(bass[bar % 4], 0.9, 0.3), 0.55)
    pattern = [0, 2, 1, 2, 0, 2, 1, 2]
    for k, idx in enumerate(pattern):
        place(mix_mus, t0 + k * beat / 2, pl(ch[idx] * 2, 0.35), 0.22 if k % 2 == 0 else 0.15)
    t0 += 4 * beat
    bar += 1
# music off for the tension beat (23.0 to 25.4), back with the twist
g = np.ones(N)
def ramp(a, b, v0, v1):
    i, j = int(a * SR), int(b * SR)
    g[i:j] = np.linspace(v0, v1, j - i)
ramp(22.85, 23.05, 1, 0); g[int(23.05 * SR):int(25.42 * SR)] = 0; ramp(25.42, 25.6, 0, 1)
ramp(DUR - 0.25, DUR, 1, 0.6)
mix_mus *= g

# ---------------- sfx timeline ----------------
place(mix_sfx, 0.0, rustle(2.2), 1.0)
place(mix_sfx, 0.05, thunk(), 0.7)
place(mix_sfx, 2.22, whoosh(0.35), 0.9)
place(mix_sfx, 2.6, clicks(2.0, 10), 1.0)
place(mix_sfx, 4.65, whoosh(0.3, up=True), 0.7)
place(mix_sfx, 7.88, ding(), 1.0)
place(mix_sfx, 9.22, boom(48, 0.9), 0.8)
place(mix_sfx, 9.78, whoosh(0.35), 0.9)
place(mix_sfx, 9.9, pop(400, 800), 0.8)
place(mix_sfx, 10.35, riser(4.0), 0.9)
place(mix_sfx, 11.38, pop(700, 300, 0.12), 0.8)
place(mix_sfx, 12.63, pop(700, 300, 0.12), 0.8)
place(mix_sfx, 14.5, boom(40, 1.0), 1.0)
for k, tt in enumerate([15.35, 15.7, 16.05, 16.4, 16.75]):
    place(mix_sfx, tt, thunk(), 0.9)
place(mix_sfx, 15.02, whoosh(0.3), 0.8)
for tt in [17.7, 18.5, 19.3, 20.1, 20.9]:
    place(mix_sfx, tt, twang(), 1.0)
place(mix_sfx, 22.05, twang(), 1.0)
place(mix_sfx, 22.3, boom(60, 0.6), 0.9)
place(mix_sfx, 22.45, ribbit(), 1.0)
place(mix_sfx, 23.02, whoosh(0.3), 0.6)
for tt in [23.5, 24.25, 25.0]:
    place(mix_sfx, tt, heartbeat(), 1.0)
place(mix_sfx, 24.0, pop(900, 1100, 0.06), 0.6)
place(mix_sfx, 25.45, ding(), 1.1)
place(mix_sfx, 26.15, whoosh(0.3), 0.8)
place(mix_sfx, 26.25, boom(80, 0.4), 0.7)
place(mix_sfx, 26.62, sip(), 1.0)
place(mix_sfx, 27.8, whoosh(0.3), 0.7)
place(mix_sfx, 28.1, clicks(0.85, 9), 1.0)
place(mix_sfx, 28.98, whoosh(0.28, up=True), 0.8)
place(mix_sfx, 29.6, whoosh(0.3), 0.8)
place(mix_sfx, 29.75, boing(), 1.0)

# ---------------- voices ----------------
lines = json.load(open("audio/ep01_lines.json"))
for L in lines:
    sr, x = wavfile.read(f"public/audio/voice/ep01/{L['id']}.wav")
    x = x.astype(np.float64) / 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    assert sr == SR
    place(mix_vox, L["start"], x, 1.0)

# duck music under voices
voice_env = np.abs(mix_vox)
k = int(0.15 * SR)
voice_env = np.convolve(voice_env, np.ones(k) / k, mode="same")
duck = 1 - 0.55 * np.clip(voice_env / 0.05, 0, 1)
mus = mix_mus * duck

def norm_peak(x, p):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * p

out = mix_vox * 1.0 + norm_peak(mus, 0.16) + norm_peak(mix_sfx, 0.42)
stereo = np.stack([out, out], axis=1)
wavfile.write("out/ep01_mix_raw.wav", SR, (np.clip(stereo, -1, 1) * 32767).astype(np.int16))
print("mixed", stereo.shape)
