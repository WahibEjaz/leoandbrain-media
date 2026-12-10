"""Episode 2 sound: synthesized SFX + a plucky music bed + the voice clips, mixed to one stereo WAV."""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 33.3
rng = np.random.default_rng(12)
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


# ---------------- new sounds for Ep02 ----------------
def wind(d, lvl=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    a = bp(noise, 250, 650); b = bp(noise, 650, 1500)
    m = 0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t + 0.4 * np.sin(2 * np.pi * 0.9 * t))
    amp = 0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1.0)
    e = np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3)
    return (a * m + b * (1 - m)) * amp * e * 0.5 * lvl

def bell():
    # little shop-door bell: a few bright decaying partials, struck twice
    d = 1.1; t = np.arange(int(d * SR)) / SR
    def strike(t0, g):
        tt = np.clip(t - t0, 0, None)
        s = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) * a for f, k, a in [(2093, 6, 1.0), (2637, 7, 0.6), (3520, 9, 0.4), (5274, 12, 0.2)])
        return s * (t >= t0) * g
    return (strike(0, 1) + strike(0.11, 0.7) + strike(0.23, 0.45)) * 0.16

def creak(d=0.5):
    n = int(d * SR); out = np.zeros(n)
    t = 0.0; k = 0
    while t < d - 0.01:
        f = 70 + 50 * np.sin(np.pi * t / d)
        c = hp(rng.standard_normal(int(0.004 * SR)), 900) * 0.5
        place_arr(out, t, c)
        t += 1 / f; k += 1
    return bp(out, 300, 3000) * 0.9

def patter(d, rate=7.5, g=0.5):
    n = int(d * SR); out = np.zeros(n); k = 0
    t = 0.0
    while t < d - 0.05:
        st = lp(rng.standard_normal(int(0.03 * SR)), 1800) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120)
        place_arr(out, t, st * (0.8 if k % 2 else 1.0))
        t += 1 / rate; k += 1
    return out * g

def scratch():
    d = 0.35; n = int(d * SR); t = np.arange(n) / SR
    f = 1800 * (1 - t / d) + 300
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR)
    noise = bp(rng.standard_normal(n), 800, 4000)
    return (noise * 0.6 + sw * 0.3) * np.sin(np.pi * t / d) * 0.5

def tick():
    d = 0.02; t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 300) * 0.35

def coo():
    out = []
    for f0, d in [(330, 0.18), (300, 0.28)]:
        t = np.arange(int(d * SR)) / SR
        f = f0 * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
        out.append(lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d), 900) * 0.4)
        out.append(np.zeros(int(0.05 * SR)))
    return np.concatenate(out)

def flaps(d=0.45):
    n = int(d * SR); out = np.zeros(n); t = 0.0
    while t < d - 0.06:
        b = bp(rng.standard_normal(int(0.05 * SR)), 300, 2500) * env(int(0.05 * SR), 0.005, 0.04) * 0.5
        place_arr(out, t, b); t += 0.075
    return out

def snare_roll(d=1.0):
    n = int(d * SR); out = np.zeros(n); t = 0.0
    while t < d - 0.03:
        h = hp(rng.standard_normal(int(0.025 * SR)), 1500) * np.exp(-np.arange(int(0.025 * SR)) / SR * 140)
        place_arr(out, t, h * (0.4 + 0.6 * t / d))
        t += 1 / 26
    return out * 0.5

def bugle():
    out = np.zeros(int(1.2 * SR))
    notes = [(392.0, 0.0, 0.13), (523.3, 0.15, 0.13), (659.3, 0.3, 0.13), (784.0, 0.45, 0.55)]
    for f, t0, d in notes:
        t = np.arange(int(d * SR)) / SR
        tone = sum(np.sin(2 * np.pi * f * h * t) / h ** 1.3 for h in range(1, 7))
        place_arr(out, t0, tone * env(len(t), 0.01, 0.06) * 0.18)
    return lp(out, 4000)

def sting():
    out = np.zeros(int(1.6 * SR))
    for t0, f in [(0.0, 55), (0.28, 52), (0.56, 46)]:
        place_arr(out, t0, boom(f, 0.9 if t0 < 0.5 else 1.0) * (0.7 if t0 < 0.5 else 1.0))
    return out

# ---------------- music bed: bouncy pluck loop, 104 bpm ----------------
bpm = 104; beat = 60 / bpm
chords = [[349.2, 440.0, 523.3], [261.6, 329.6, 392.0], [293.7, 349.2, 440.0], [233.1, 293.7, 349.2]]  # F C Dm Bb
bass = [87.3, 65.4, 73.4, 58.3]
cache = {}
def pl(f, d, b=0.5):
    key = (round(f, 1), d)
    if key not in cache: cache[key] = pluck(f, d, b)
    return cache[key]
t0 = 1.95
bar = 0
while t0 < DUR:
    ch = chords[bar % 4]
    place(mix_mus, t0, pl(bass[bar % 4] * 2, 0.9, 0.3), 0.55)
    place(mix_mus, t0 + 2 * beat, pl(bass[bar % 4] * 2, 0.6, 0.3), 0.4)
    pattern = [0, 1, 2, 1, 2, 1, 0, 2]
    for k, idx in enumerate(pattern):
        if k in (3, 7): continue
        place(mix_mus, t0 + k * beat / 2, pl(ch[idx] * 2, 0.3), 0.22 if k % 2 == 0 else 0.15)
    t0 += 4 * beat
    bar += 1
g = np.ones(N)
def ramp(a, b, v0, v1):
    i, j = int(a * SR), int(b * SR)
    g[i:j] = np.linspace(v0, v1, j - i)
g[: int(1.95 * SR)] = 0
ramp(1.95, 2.1, 0, 1)
ramp(27.85, 27.95, 1, 0); g[int(27.95 * SR):int(28.35 * SR)] = 0; ramp(28.35, 28.6, 0, 0.8)
ramp(30.2, 31.0, 0.8, 0); g[int(31.0 * SR):] = 0
mix_mus *= g

# ---------------- sfx timeline ----------------
place(mix_sfx, 0.0, wind(2.05, 1.2), 1.0)
place(mix_sfx, 0.25, clicks(1.4, 16) * 0.6, 1.0)          # teeth chattering
place(mix_sfx, 1.8, whoosh(0.35, up=False), 0.9)
place(mix_sfx, 2.15, creak(0.45), 0.8)
place(mix_sfx, 2.2, bell(), 1.0)
place(mix_sfx, 4.4, whoosh(0.5), 1.0)
place(mix_sfx, 5.25, pop(500, 1000), 0.8)
place(mix_sfx, 6.05, ding(), 0.9)                          # she waves: eye contact
place(mix_sfx, 6.62, whoosh(0.3), 0.8)
place(mix_sfx, 6.75, boom(70, 0.5), 0.5)
place(mix_sfx, 9.9, whoosh(0.3), 0.8)
place(mix_sfx, 10.05, patter(1.7, 10, 0.55), 1.0)
place(mix_sfx, 11.7, whoosh(0.3), 0.7)
place(mix_sfx, 11.8, boom(60, 0.6), 0.6)
place(mix_sfx, 14.05, whoosh(0.3), 0.7)
for tt in (14.95, 15.35, 15.75):
    place(mix_sfx, tt, whoosh(0.18, up=False), 0.35)
place(mix_sfx, 16.2, scratch(), 1.0)
place(mix_sfx, 16.6, clicks(1.2, 6), 0.8)                  # phone taps
place(mix_sfx, 18.3, whoosh(0.35), 0.8)
tt = 19.2
while tt < 22.6:
    place(mix_sfx, tt, tick(), 1.0); tt += 0.09
for k in range(4):
    place(mix_sfx, 19.4 + k * 0.9 - 0.2, whoosh(0.4, up=(k % 2 == 0)), 0.35)
place(mix_sfx, 20.85, flaps(0.45), 1.0)
place(mix_sfx, 21.35, coo(), 0.9)
place(mix_sfx, 21.3, snare_roll(1.05), 1.0)
place(mix_sfx, 22.36, boom(90, 0.35), 0.5)
place(mix_sfx, 22.4, wind(10.9, 0.7), 1.0)
place(mix_sfx, 22.85, whoosh(0.3), 0.7)
place(mix_sfx, 23.05, bugle(), 1.0)
place(mix_sfx, 25.2, whoosh(0.3), 0.6)
place(mix_sfx, 25.25, patter(0.35, 9, 0.4), 1.0)
place(mix_sfx, 26.15, creak(0.45), 0.8)
place(mix_sfx, 26.2, bell(), 0.9)
place(mix_sfx, 27.95, sting(), 1.0)
place(mix_sfx, 28.25, whoosh(0.3), 0.6)
place(mix_sfx, 30.25, whoosh(1.0), 0.9)
for k in range(8):
    place(mix_sfx, 30.35 + k * 0.12, pop(900, 600, 0.08), 0.35)   # calendar pages
place(mix_sfx, 30.3, wind(3.0, 1.3), 1.0)

# ---------------- voices ----------------
lines = json.load(open("audio/ep02_lines.json"))
for L in lines:
    sr, x = wavfile.read(f"public/audio/voice/ep02/{L['id']}.wav")
    x = x.astype(np.float64) / 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    assert sr == SR
    place(mix_vox, L["start"], x, L.get("gain", 1.0))

voice_env = np.abs(mix_vox)
k = int(0.15 * SR)
voice_env = np.convolve(voice_env, np.ones(k) / k, mode="same")
duck = 1 - 0.55 * np.clip(voice_env / 0.05, 0, 1)
mus = mix_mus * duck
sfx = mix_sfx * (1 - 0.35 * np.clip(voice_env / 0.05, 0, 1))

def norm_peak(x, p):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * p

out = mix_vox * 1.0 + norm_peak(mus, 0.16) + norm_peak(sfx, 0.42)
stereo = np.stack([out, out], axis=1)
wavfile.write("out/ep02_mix_raw.wav", SR, (np.clip(stereo, -1, 1) * 32767).astype(np.int16))
print("mixed", stereo.shape)
