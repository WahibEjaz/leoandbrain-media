"""Episode 3 sound: synthesized SFX + a plucky music bed + the voice clips, mixed to one stereo WAV."""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 36.8
rng = np.random.default_rng(31)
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



# ---------------- new sounds for Ep03 ----------------
def beep(f, d, g=0.3):
    t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * t) * env(len(t), 0.004, 0.02) * g

def hangup():
    # three short descending end-call tones
    out = np.zeros(int(0.5 * SR))
    for k, f in enumerate((660, 550, 440)):
        place_arr(out, k * 0.13, beep(f, 0.1, 0.28))
    return out

def ringtone(d):
    # bright marimba-ish arpeggio, repeating
    out = np.zeros(int(d * SR))
    notes = [784.0, 987.8, 1174.7, 987.8, 1568.0, 1174.7]
    t0 = 0.0; k = 0
    while t0 < d - 0.1:
        f = notes[k % len(notes)]
        n = int(0.22 * SR); t = np.arange(n) / SR
        tone = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 40)) * np.exp(-t * 14)
        place_arr(out, t0, tone * 0.22)
        t0 += 0.12; k += 1
        if k % 6 == 0: t0 += 0.25
    return out

def buzz(d):
    n = int(d * SR); t = np.arange(n) / SR
    on = (np.sin(2 * np.pi * 1.6 * t) > -0.2).astype(float)
    x = np.sign(np.sin(2 * np.pi * 150 * t)) * 0.5 + np.sin(2 * np.pi * 300 * t) * 0.3
    return lp(x, 900) * on * 0.18

def splat():
    d = 0.35; n = int(d * SR); t = np.arange(n) / SR
    body = lp(rng.standard_normal(n), 700) * np.exp(-t * 14)
    thud = np.sin(2 * np.pi * (120 - 60 * t / d) * t) * np.exp(-t * 18)
    return (body * 0.8 + thud * 0.7) * 0.8

def spin(d):
    n = int(d * SR); t = np.arange(n) / SR
    m = 0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)
    return bp(rng.standard_normal(n), 500, 1800) * m * 0.12 * np.minimum(1, t / 0.2)

def sad_slide():
    d = 1.3; t = np.arange(int(d * SR)) / SR
    f = 392 * 2 ** (-(t / d) * 5 / 12)
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * t)
    tone = sum(np.sin(2 * np.pi * np.cumsum(f * vib * h) / SR) / h ** 1.6 for h in range(1, 5))
    return lp(tone, 2500) * env(len(t), 0.12, 0.4) * 0.12

def dingdong():
    out = np.zeros(int(1.4 * SR))
    for t0, f in [(0.0, 659.3), (0.45, 523.3)]:
        t = np.arange(int(0.9 * SR)) / SR
        tone = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 3.5)
        place_arr(out, t0, tone * 0.25)
    return out

def tada():
    out = np.zeros(int(1.0 * SR))
    for k, f in enumerate((523.3, 659.3, 784.0, 1046.5)):
        place_arr(out, k * 0.06, pluck(f, 0.7) * 0.35)
    return out

def harp_up():
    out = np.zeros(int(1.2 * SR))
    for k, f in enumerate((523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1174.7, 1318.5)):
        place_arr(out, k * 0.05, pluck(f, 0.8) * 0.22)
    return out

def siren(d):
    n = int(d * SR); t = np.arange(n) / SR
    f = 700 + 250 * np.sign(np.sin(2 * np.pi * 2.6 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return lp(x, 2500) * env(n, 0.02, 0.15) * 0.12

def keys(d):
    n = int(d * SR); out = np.zeros(n); t = 0.0
    while t < d - 0.03:
        c = bp(rng.standard_normal(int(0.02 * SR)), 1500, 6000) * np.exp(-np.arange(int(0.02 * SR)) / SR * 250)
        place_arr(out, t, c * rng.uniform(0.2, 0.35))
        t += rng.uniform(0.06, 0.13)
    return out

def record_scratch():
    d = 0.4; n = int(d * SR); t = np.arange(n) / SR
    f = 300 + 1500 * np.abs(np.sin(np.pi * t / d * 2))
    x = bp(rng.standard_normal(n), 600, 3500) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    return x * np.sin(np.pi * t / d) * 0.6

# ---------------- music bed: bouncy pluck loop, 112 bpm ----------------
bpm = 112; beat = 60 / bpm
chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [349.2, 440.0, 523.3], [392.0, 493.9, 587.3]]  # C Am F G
bass = [65.4, 55.0, 87.3, 98.0]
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
    place(mix_mus, t0 + 1.5 * beat, pl(bass[bar % 4] * 2, 0.4, 0.3), 0.35)
    place(mix_mus, t0 + 2 * beat, pl(bass[bar % 4] * 2, 0.6, 0.3), 0.4)
    pattern = [0, 2, 1, 2, 0, 2, 1, 2]
    for k, idx in enumerate(pattern):
        if k == 5: continue
        place(mix_mus, t0 + k * beat / 2, pl(ch[idx] * 2, 0.3), 0.22 if k % 2 == 0 else 0.14)
    t0 += 4 * beat
    bar += 1
g = np.ones(N)
def ramp(a, b, v0, v1):
    i, j = int(a * SR), int(b * SR)
    g[i:j] = np.linspace(v0, v1, j - i)
def zero(a, b):
    g[int(a * SR):int(b * SR)] = 0
zero(0, 1.95); ramp(1.95, 2.1, 0, 1)
ramp(5.7, 5.85, 1, 0); zero(5.85, 6.25); ramp(6.25, 6.5, 0, 0.8)
ramp(24.35, 24.45, 0.8, 0); zero(24.45, 26.3); ramp(26.3, 26.5, 0, 0.6)
ramp(27.0, 27.15, 0.6, 0); zero(27.15, 28.15); ramp(28.15, 28.5, 0, 0.9)
ramp(32.85, 32.95, 0.9, 0); zero(32.95, DUR)
mix_mus *= g

# ---------------- sfx timeline ----------------
place(mix_sfx, 0.0, boom(60, 0.8), 0.8)
place(mix_sfx, 0.02, siren(1.9), 1.0)
place(mix_sfx, 1.85, whoosh(0.35), 0.9)                    # panels slide in
place(mix_sfx, 5.85, hangup(), 1.0)
place(mix_sfx, 6.3, heartbeat(), 0.6)
place(mix_sfx, 6.4, whoosh(0.25), 0.6)                      # phone up
place(mix_sfx, 7.25, whoosh(0.2, up=False), 0.9)            # "No!" yank
place(mix_sfx, 7.3, boing(), 0.6)
place(mix_sfx, 9.2, pop(500, 1000), 0.7)                    # new plan
place(mix_sfx, 10.15, whoosh(0.7, up=False), 0.6)           # scroll unrolls
for k in range(7):
    place(mix_sfx, 10.27 + k * 0.1, pop(700 + k * 60, 1100 + k * 60, 0.06), 0.3)
place(mix_sfx, 11.7, whoosh(0.35), 0.9)
place(mix_sfx, 11.85, spin(2.15), 1.0)                      # dough spinning
place(mix_sfx, 14.0, whoosh(0.35), 0.9)
place(mix_sfx, 14.33, splat(), 1.0)
place(mix_sfx, 14.88, hangup(), 0.7)
place(mix_sfx, 15.25, whoosh(0.35), 0.9)
place(mix_sfx, 15.45, keys(2.55), 1.0)                      # call-centre typing
place(mix_sfx, 18.95, hangup(), 0.8)
place(mix_sfx, 19.15, sad_slide(), 1.0)
place(mix_sfx, 20.85, whoosh(0.3), 0.7)
place(mix_sfx, 20.95, dingdong(), 0.9)
place(mix_sfx, 23.45, tada(), 1.0)
place(mix_sfx, 24.45, ringtone(1.7), 1.0)
place(mix_sfx, 24.45, buzz(1.7), 1.0)
place(mix_sfx, 25.0, boom(70, 0.5), 0.4)
place(mix_sfx, 26.15, pop(600, 1200), 0.6)                  # answer
place(mix_sfx, 26.25, whoosh(0.3), 0.7)
place(mix_sfx, 27.1, heartbeat(), 0.8)
place(mix_sfx, 27.65, heartbeat(), 0.9)
place(mix_sfx, 28.15, harp_up(), 1.0)
for k in range(3):
    place(mix_sfx, 29.55 + k * 0.22, pop(800 + 120 * k, 1300 + 120 * k, 0.07), 0.45)
place(mix_sfx, 30.5, ringtone(0.42), 1.0)
place(mix_sfx, 30.85, pop(600, 1200), 0.5)
place(mix_sfx, 30.9, whoosh(0.3), 0.7)
place(mix_sfx, 32.95, record_scratch(), 0.9)
place(mix_sfx, 34.15, hangup(), 0.8)
place(mix_sfx, 34.3, boom(55, 0.9), 0.9)
place(mix_sfx, 34.32, siren(2.4), 1.0)

# ---------------- voices ----------------
lines = json.load(open("audio/ep03_lines.json"))
for L in lines:
    sr, x = wavfile.read(f"public/audio/voice/ep03/{L['id']}.wav")
    x = x.astype(np.float64) / 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    assert sr == SR
    if L.get("cut"):
        n = int(L["cut"] * SR)
        fade = int(0.06 * SR)
        x = x[:n].copy()
        x[-fade:] *= np.linspace(1, 0, fade)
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
wavfile.write("out/ep03_mix_raw.wav", SR, (np.clip(stereo, -1, 1) * 32767).astype(np.int16))
print("mixed", stereo.shape)
