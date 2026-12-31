"""Episode 11 sound: synthesized SFX, a party bed, "Auld Lang Syne" (traditional, public domain) on synth and a romantic swell, plus the voice clips, mixed to one stereo WAV."""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 21.15
rng = np.random.default_rng(1111)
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

# ---------------- new sounds for Ep04 ----------------
def cafe_bed(d):
    # soft room murmur: band-limited noise with slow swells, plus the odd cup clink
    n = int(d * SR); t = np.arange(n) / SR
    m = bp(rng.standard_normal(n), 180, 1400) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.37 * t + 1))
    out = m * 0.05
    k = 0.6
    while k < d - 0.3:
        tt = np.arange(int(0.25 * SR)) / SR
        f = rng.uniform(2400, 3600)
        clink = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.51 * tt)) * np.exp(-tt * 28) * 0.05
        place_arr(out, k, clink)
        k += rng.uniform(1.4, 3.2)
    return out

def steam(d=0.7):
    n = int(d * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 3500) * env(n, 0.05, 0.25) * 0.22

def thwack():
    d = 0.25; n = int(d * SR); t = np.arange(n) / SR
    snap = hp(rng.standard_normal(n), 1200) * np.exp(-t * 45) * 0.9
    body = np.sin(2 * np.pi * (220 - 120 * t / d) * t) * np.exp(-t * 22) * 0.6
    return (snap + body) * 0.8

def dolphin():
    out = np.zeros(int(0.9 * SR))
    for k, (f0, f1) in enumerate([(2200, 5200), (2600, 6200), (1800, 4600), (3000, 6800)]):
        d = 0.11; t = np.arange(int(d * SR)) / SR
        f = f0 + (f1 - f0) * (t / d) ** 0.6
        place_arr(out, k * 0.15, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.005, 0.03) * 0.18)
    return out

def music_box(f, d=0.9):
    t = np.arange(int(d * SR)) / SR
    tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9)
    return tone * np.exp(-t * 3.2) * env(len(t), 0.003, 0.05) * 0.3


def blow(d=0.4):
    n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 300, 2500) * np.sin(np.pi * t / d) ** 0.8 * 0.35

def popper():
    d = 0.3; n = int(d * SR); t = np.arange(n) / SR
    bang = (hp(rng.standard_normal(n), 800) * np.exp(-t * 35) + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 30) * 0.6) * 0.7
    out = np.concatenate([bang, np.zeros(int(0.6 * SR))])
    for k in range(10):
        place_arr(out, 0.05 + k * 0.05, hp(rng.standard_normal(int(0.03 * SR)), 4000) * 0.06)
    return out

def step():
    d = 0.09; t = np.arange(int(d * SR)) / SR
    return (lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 60) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 50) * 0.5) * 0.5

def brass_hit(f, d):
    # dramatic "dun": detuned saws through a lowpass, slow-ish decay
    n = int(d * SR); t = np.arange(n) / SR
    x = sum(2 * ((t * f * k) % 1) - 1 for k in (1.0, 1.006, 0.497))
    x = lp(x, 900) * env(n, 0.01, 0.2) * np.exp(-t * (1.2 if d > 1 else 3))
    sub = np.sin(2 * np.pi * f / 2 * t) * np.exp(-t * 2) * 0.6
    return (x * 0.3 + sub * 0.4)

def egypt_riff(t0):
    # quick "snake charmer" run (E Phrygian dominant)
    seq = [329.6, 349.2, 415.3, 440.0, 493.9, 523.3, 493.9, 440.0, 415.3, 349.2, 329.6]
    for k, f in enumerate(seq):
        place(mix_sfx, t0 + k * 0.085, pluck(f * 2, 0.35) * 0.5, 0.8)
    place(mix_sfx, t0 + len(seq) * 0.085, pluck(329.6, 0.9) * 0.6, 0.9)


# ---------------- new sounds for Ep05 ----------------
def scan_beep():
    return beep(2700, 0.11, 0.32) + 0.0

def error_tone():
    # self-checkout "bonk-bonk": two descending soft square tones
    out = np.zeros(int(0.6 * SR))
    for k, f in enumerate((415.3, 311.1)):
        n = int(0.22 * SR); t = np.arange(n) / SR
        x = lp(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t) * 0.5, 1800)
        place_arr(out, k * 0.2, x * env(n, 0.005, 0.06) * 0.3)
    return out

def alarm(d):
    # store alarm: fast "bee-doo" between two tones with a little grit
    n = int(d * SR); t = np.arange(n) / SR
    f = np.where(np.sin(2 * np.pi * 2.2 * t) > 0, 880.0, 660.0)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.35 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4
    return lp(x, 3000) * env(n, 0.02, 0.1) * 0.22

def gasp_crowd():
    d = 0.6; n = int(d * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(3):
        g = bp(rng.standard_normal(n), 700 + k * 350, 2600 + k * 400) * np.exp(-((t - 0.12 - k * 0.03) / 0.09) ** 2)
        out += g * 0.35
    return out

def basket_drop():
    out = np.concatenate([thunk() * 1.2, np.zeros(int(0.4 * SR))])
    for k in range(5):
        place_arr(out, 0.06 + k * 0.05, bp(rng.standard_normal(int(0.03 * SR)), 1500, 5000) * 0.12 * (1 - k / 5))
    return out

def chirp_bird(t0, buf, g=1.0):
    for k in range(3):
        d = 0.07; tt = np.arange(int(d * SR)) / SR
        f0 = rng.uniform(3200, 4200)
        f = f0 + 1600 * np.sin(np.pi * tt / d)
        place(buf, t0 + k * 0.11, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.005, 0.03) * 0.12, g)

def crunch():
    d = 0.18; n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 900, 4500) * np.exp(-t * 22) * 0.5

def store_bed(d):
    n = int(d * SR); t = np.arange(n) / SR
    m = bp(rng.standard_normal(n), 160, 1200) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.21 * t) * np.sin(2 * np.pi * 0.33 * t + 1))
    hum = np.sin(2 * np.pi * 120 * t) * 0.02  # fridges
    out = m * 0.045 + hum * 0.5
    k = 1.0
    while k < d - 0.3:
        place_arr(out, k, beep(rng.uniform(2500, 2900), 0.08, 0.05))  # distant till beeps
        k += rng.uniform(1.6, 3.4)
    return out

def tense_pulse(t0, t1, buf):
    # low ticking bass ostinato for the alarm stretch
    b = 60 / 132
    tt = t0; k = 0
    notes = [55.0, 55.0, 65.4, 55.0, 49.0, 55.0, 61.7, 58.3]
    while tt < t1 - 0.1:
        f = notes[k % len(notes)]
        n = int(0.22 * SR); t = np.arange(n) / SR
        x = lp(2 * ((t * f * 2) % 1) - 1, 500) * np.exp(-t * 9) * 0.5
        place(buf, tt, x, 1.0)
        if k % 2 == 0: place(buf, tt, hp(rng.standard_normal(int(0.03 * SR)), 5000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 150) * 0.08, 1.0)
        tt += b / 2; k += 1

# ---------------- new sounds for Ep06 ----------------
def street_bed(d, birds=False):
    n = int(d * SR); t = np.arange(n) / SR
    hum = lp(rng.standard_normal(n), 300) * 0.06 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.17 * t))
    out = hum
    k = 0.8
    while k < d - 1.2:  # distant cars passing
        cn = int(1.6 * SR); ct = np.arange(cn) / SR
        car = bp(rng.standard_normal(cn), 200, 900) * np.sin(np.pi * ct / 1.6) ** 2 * 0.05
        place_arr(out, k, car[: max(0, min(cn, n - int(k * SR)))])
        k += rng.uniform(2.5, 5.0)
    if birds:
        k = 0.3
        while k < d - 0.4:
            for j in range(3):
                dd = 0.07; tt = np.arange(int(dd * SR)) / SR
                f = rng.uniform(3200, 4200) + 1600 * np.sin(np.pi * tt / dd)
                place_arr(out, k + j * 0.11, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.005, 0.03) * 0.08)
            k += rng.uniform(0.9, 1.6)
    return out

def footsteps(buf, t0, t1, rate=2.0, g=0.5):
    k = t0
    while k < t1:
        place(buf, k, step(), g * rng.uniform(0.8, 1.0))
        k += 1 / rate

def cricket(d):
    out = np.zeros(int(d * SR)); k = 0.0
    while k < d - 0.2:
        for j in range(3):
            tt = np.arange(int(0.035 * SR)) / SR
            place_arr(out, k + j * 0.05, np.sin(2 * np.pi * 4300 * tt) * np.sin(np.pi * tt / 0.035) * 0.12)
        k += 0.42
    return out

def wind(d):
    n = int(d * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 500, 1600) * (0.5 + 0.5 * np.sin(np.pi * t / d)) * 0.22
    f = 700 + 250 * np.sin(2 * np.pi * 0.6 * t)
    whistle = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.03 * np.sin(np.pi * t / d)
    return x + whistle

def jingle():
    out = np.zeros(int(0.5 * SR))
    for k in range(7):
        tt = np.arange(int(0.08 * SR)) / SR
        f = rng.uniform(4200, 6500)
        place_arr(out, k * 0.045 + rng.uniform(0, 0.02), (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.48 * tt)) * np.exp(-tt * 40) * 0.12)
    return out

def slam():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR
    body = lp(rng.standard_normal(n), 400) * np.exp(-t * 18) * 0.9
    thud = np.sin(2 * np.pi * (70 + 30 * np.exp(-t * 20)) * t) * np.exp(-t * 9) * 0.9
    rattle = bp(rng.standard_normal(n), 1500, 5000) * np.exp(-t * 30) * 0.2
    return (body + thud + rattle) * 0.8

def creak(d=0.45):
    n = int(d * SR); t = np.arange(n) / SR
    f = 380 + 160 * np.sin(np.pi * t / d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(2 * np.pi * 38 * t) > 0.3)
    return bp(x, 600, 3000) * np.sin(np.pi * t / d) * 0.12

def squeak():
    d = 0.22; t = np.arange(int(d * SR)) / SR
    f = 1400 + 900 * np.sin(np.pi * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.05) * 0.25

def drone(d, f=73.4):
    n = int(d * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 for k in (1, 2, 3)) * 0.35
    return x * env(n, 0.05, 0.3) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t))

# ---------------- new sounds for Ep07 ----------------
def crackle(d):
    # fireplace: soft low rumble plus random pops
    n = int(d * SR); t = np.arange(n) / SR
    out = lp(rng.standard_normal(n), 400) * 0.03
    k = 0.0
    while k < d - 0.05:
        m = int(0.015 * SR)
        c = bp(rng.standard_normal(m), 1200, 6000) * np.exp(-np.arange(m) / SR * 300) * rng.uniform(0.05, 0.2)
        place_arr(out, k, c)
        k += rng.exponential(0.12)
    return out

def sleigh(d=0.18, g=1.0):
    # one shake of sleigh bells
    out = np.zeros(int(d * SR))
    for k in range(6):
        tt = np.arange(int(0.07 * SR)) / SR
        f = rng.uniform(5200, 7600)
        place_arr(out, k * 0.022 + rng.uniform(0, 0.01), (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 1.37 * tt)) * np.exp(-tt * 55) * 0.09 * g)
    return out

def shutter():
    # camera: soft mechanical click-clack
    out = np.zeros(int(0.25 * SR))
    for k, (g, f) in enumerate([(1.0, 2500), (0.7, 1800)]):
        m = int(0.03 * SR)
        c = bp(rng.standard_normal(m), f * 0.5, f * 2) * np.exp(-np.arange(m) / SR * 160) * 0.7 * g
        place_arr(out, k * 0.07, c)
    return out

def flash_whine(d=0.35):
    t = np.arange(int(d * SR)) / SR
    f = 3000 + 4500 * (t / d) ** 1.5
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * 0.06

def cam_beep():
    return beep(1760, 0.09, 0.22)

def slide_whistle(up=True, d=0.45):
    t = np.arange(int(d * SR)) / SR
    f = (500 + 1300 * (t / d)) if up else (1800 - 1300 * (t / d))
    vib = 1 + 0.02 * np.sin(2 * np.pi * 9 * t)
    return np.sin(2 * np.pi * np.cumsum(f * vib) / SR) * env(len(t), 0.02, 0.08) * 0.22

def paper():
    d = 0.22; n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 1500, 6000) * np.sin(np.pi * t / d) * 0.25

# ---------------- new sounds for Ep08 ----------------
def tape_rip(d=0.32):
    # sticky tape pulled off the roll: a gritty rising screech
    n = int(d * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (70 + 120 * t / d) * t)))
    return bp(x, 1800, 7000) * np.sin(np.pi * t / d) ** 0.7 * 0.35

def paper_tear(d=0.4):
    n = int(d * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n) * (0.5 + 0.5 * (rng.random(n) > 0.6))
    return bp(x, 900, 6500) * np.sin(np.pi * t / d) ** 0.5 * 0.4

def clack():
    # letterbox flap: metal clack with a short ring
    d = 0.35; t = np.arange(int(d * SR)) / SR
    hit = bp(rng.standard_normal(len(t)), 1200, 5000) * np.exp(-t * 90) * 0.8
    ring = (np.sin(2 * np.pi * 2350 * t) + 0.6 * np.sin(2 * np.pi * 3720 * t)) * np.exp(-t * 14) * 0.12
    return hit + ring

def mrrp():
    # the cat's little trill
    d = 0.32; t = np.arange(int(d * SR)) / SR
    f = 520 + 260 * np.sin(np.pi * t / d) + 25 * np.sin(2 * np.pi * 28 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)
    return bp(x * am, 300, 2600) * env(len(t), 0.02, 0.08) * 0.4


# ---------------- new sounds for Ep09 ----------------
def plink():
    d = 0.35; t = np.arange(int(d * SR)) / SR
    tone = (np.sin(2 * np.pi * 1760 * t) + 0.4 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 22)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 200) * 0.3
    return (tone * 0.35 + click)

def fall_whistle(d=0.27):
    t = np.arange(int(d * SR)) / SR
    f = 1500 - 800 * (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.03) * 0.15

def sizzle(d):
    n = int(d * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 2500) * (0.6 + 0.4 * (rng.random(n) > 0.97))
    return x * env(n, 0.1, 0.1) * 0.12

def fire_roar(d):
    n = int(d * SR); t = np.arange(n) / SR
    body = lp(rng.standard_normal(n), 500) * 0.5 * (0.8 + 0.2 * np.sin(2 * np.pi * 4.3 * t))
    hiss = bp(rng.standard_normal(n), 1500, 6000) * 0.12
    out = (body + hiss) * env(n, 0.03, 0.3)
    k = 0.05
    while k < d - 0.05:
        m = int(0.012 * SR)
        c = bp(rng.standard_normal(m), 1500, 7000) * np.exp(-np.arange(m) / SR * 300) * rng.uniform(0.2, 0.5)
        place_arr(out, k, c)
        k += rng.exponential(0.06)
    return out

def big_whoosh():
    w = whoosh(0.5, True) * 1.4
    b = boom(50, 0.6) * 0.5
    out = np.zeros(max(len(w), len(b)))
    out[:len(w)] += w; out[:len(b)] += b
    return out

def alarm_beep():
    return beep(3150, 0.16, 0.3) + beep(6300, 0.16, 0.05)

def knock():
    d = 0.25; n = int(d * SR); t = np.arange(n) / SR
    hit = bp(rng.standard_normal(n), 600, 3500) * np.exp(-t * 70) * 0.9
    body = np.sin(2 * np.pi * (190 - 40 * t / d) * t) * np.exp(-t * 30) * 0.7
    return (hit + body) * 0.9

def heavy_thunk(f=90):
    d = 0.35; n = int(d * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (f + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * 0.9
    slap = lp(rng.standard_normal(n), 1500) * np.exp(-t * 50) * 0.6
    rattle = bp(rng.standard_normal(n), 2000, 6000) * np.exp(-t * 35) * 0.15
    return (body + slap + rattle) * 0.8

def kitchen_bed(d):
    n = int(d * SR); t = np.arange(n) / SR
    hum = lp(rng.standard_normal(n), 180) * 0.04 + np.sin(2 * np.pi * 50 * t) * 0.006  # fridge hum
    return hum

def birds_bed(d):
    n = int(d * SR)
    out = lp(rng.standard_normal(n), 400) * 0.02
    k = 0.2
    while k < d - 0.4:
        chirp_bird(k, out, 0.7)
        k += rng.uniform(0.6, 1.3)
    return out

# ---------------- new sounds for Ep10 ----------------
def lift_bed(d):
    n = int(d * SR); t = np.arange(n) / SR
    hum = lp(rng.standard_normal(n), 140) * 0.05 + np.sin(2 * np.pi * 50 * t) * 0.008 + np.sin(2 * np.pi * 100 * t) * 0.004
    whine = np.sin(2 * np.pi * 1180 * t) * 0.0015 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t))
    return hum + whine

def lobby_bed(d):
    n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 150, 900) * 0.035 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t))

def door_slide(d=0.45):
    n = int(d * SR); t = np.arange(n) / SR
    rumble = lp(rng.standard_normal(n), 300) * 0.4
    hiss = bp(rng.standard_normal(n), 1200, 4000) * 0.08
    return (rumble + hiss) * np.sin(np.pi * t / d) ** 0.7 * 0.7

def stamp():
    out = np.zeros(int(0.5 * SR))
    place_arr(out, 0.0, thwack() * 1.1)
    place_arr(out, 0.0, boom(85, 0.35) * 0.5)
    return out

def fwump():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR
    body = lp(rng.standard_normal(n), 400) * np.exp(-t * 12) * 0.8
    thud = np.sin(2 * np.pi * (110 - 50 * t / d) * t) * np.exp(-t * 16) * 0.7
    out = body + thud
    place_arr(out, 0.02, rustle(0.45)[: n - int(0.02 * SR)] * 2.5)
    return out * 0.8

def clink():
    d = 0.35; t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * 2900 * t) + 0.6 * np.sin(2 * np.pi * 4370 * t)) * np.exp(-t * 18) * 0.2

def epiano(f, d=0.8):
    t = np.arange(int(d * SR)) / SR
    trem = 1 + 0.18 * np.sin(2 * np.pi * 5.2 * t)
    tone = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 5) + 0.08 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 9)
    return tone * trem * np.exp(-t * 2.2) * env(len(t), 0.006, 0.08) * 0.28

# ---------------- new sounds for Ep11 ----------------
def resample(x, k):
    # pitch/speed change by factor k (>1 = higher and shorter)
    idx = np.arange(0, len(x) - 1, k)
    return np.interp(idx, np.arange(len(x)), x)

def kick():
    d = 0.22; t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (50 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * 0.9

def clap():
    d = 0.16; n = int(d * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 900, 4000)
    e = np.exp(-t * 30) + 0.6 * np.exp(-np.clip(t - 0.012, 0, None) * 40) * (t > 0.012)
    return x * e * 0.35

def hat():
    m = int(0.04 * SR)
    return hp(rng.standard_normal(m), 7000) * np.exp(-np.arange(m) / SR * 90) * 0.12

def saw(f, d, cut=1800):
    n = int(d * SR); t = np.arange(n) / SR
    x = sum(2 * ((t * f * k) % 1) - 1 for k in (1.0, 1.004))
    return lp(x, cut) * env(n, 0.005, 0.06) * 0.18

def party_loop(t0, t1, buf, bpm=124, gain=1.0):
    # an original four-chord synth-pop loop: kick, clap, hats, bass and chord stabs
    beat = 60 / bpm
    chords = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]
    bass = [130.8, 110.0, 87.3, 98.0]
    b = 0
    tt = t0
    while tt < t1:
        bar = (b // 4) % 4
        place(buf, tt, kick(), 0.8 * gain)
        if b % 2 == 1: place(buf, tt, clap(), 0.7 * gain)
        place(buf, tt + beat / 2, hat(), gain)
        place(buf, tt, saw(bass[bar], beat * 0.9, 600), 0.9 * gain)
        place(buf, tt + beat / 2, saw(bass[bar] * 2, beat * 0.4, 900), 0.5 * gain)
        if b % 4 in (1, 3):
            for f in chords[bar]:
                place(buf, tt + beat / 2, saw(f * 2, beat * 0.35, 2500), 0.35 * gain)
        tt += beat
        b += 1

def pad(freqs, d, a=0.35, r=0.4):
    n = int(d * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        for det in (0.997, 1.0, 1.003):
            x += np.sin(2 * np.pi * f * det * t + rng.uniform(0, 6)) + 0.25 * np.sin(2 * np.pi * 2 * f * det * t)
    vib = 1 + 0.15 * np.sin(2 * np.pi * 5 * t)
    return lp(x, 2500) * env(n, a, r) * vib * 0.05

def swell(t0, buf, gain=1.0):
    # romantic slow-motion swell: C - Am - F - G, rising
    prog = [(261.6, 329.6, 392.0, 523.3), (220.0, 261.6, 329.6, 440.0), (174.6, 261.6, 349.2, 440.0), (196.0, 293.7, 392.0, 493.9)]
    for k, ch in enumerate(prog):
        place(buf, t0 + k * 0.5, pad(ch, 0.75, 0.12, 0.3), gain * (0.7 + 0.15 * k))

def bell(f, d=0.9):
    t = np.arange(int(d * SR)) / SR
    tone = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 4) + 0.25 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 7)
    return tone * np.exp(-t * 2.5) * env(len(t), 0.004, 0.08) * 0.3

# "Auld Lang Syne" (traditional, public domain), first line, in F
ALS = [("C4", 1), ("F4", 1.5), ("F4", 0.5), ("F4", 1), ("A4", 1), ("G4", 1.5), ("F4", 0.5), ("G4", 1), ("A4", 1), ("F4", 1.5), ("F4", 0.5), ("A4", 1), ("C5", 1), ("D5", 3)]
NOTE11 = {"C4": 261.6, "D4": 293.7, "F4": 349.2, "G4": 392.0, "A4": 440.0, "C5": 523.3, "D5": 587.3}
def auld_lang_syne(t0, buf, beat=0.45, gain=1.0):
    t = t0
    for nm, ln in ALS:
        place(buf, t, bell(NOTE11[nm] * 2, max(0.5, ln * beat * 1.4)), 0.8 * gain)
        place(buf, t, epiano(NOTE11[nm], max(0.4, ln * beat * 1.1)), 0.7 * gain)
        t += ln * beat
    # chords under it: F, C, F, Bb, F
    for k, (ch, ln) in enumerate([((174.6, 220.0, 261.6), 1), ((174.6, 220.0, 261.6), 4), ((130.8, 196.0, 261.6), 4), ((174.6, 220.0, 349.2), 4), ((116.5, 233.1, 293.7), 4)]):
        tb = t0 + (0 if k == 0 else 1 + 4 * (k - 1)) * beat
        if k == 0: continue
        place(buf, tb, pad(ch, 4 * beat, 0.05, 0.3), 1.2 * gain)
        place(buf, tb, pluck(ch[0] / 2, 0.6, 0.3), 0.8 * gain)

def party_horn(d=0.55, f=420):
    n = int(d * SR); t = np.arange(n) / SR
    ff = f * (1 + 0.04 * np.sin(2 * np.pi * 7 * t)) * (1 - 0.06 * t / d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(ff) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(ff * 2) / SR) * 0.3
    return bp(x, 300, 3000) * env(n, 0.02, 0.1) * 0.25

def cheer(d=2.5):
    n = int(d * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 400, 3200) * (1 - np.exp(-t * 6)) * np.exp(-np.clip(t - 0.8, 0, None) * 1.0)
    return x * 0.22

def party_bed(d, k=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 200, 1600) * 0.05 * k * (0.75 + 0.25 * np.sin(2 * np.pi * 0.3 * t) * np.sin(2 * np.pi * 0.47 * t + 1))

def pant(d):
    out = np.zeros(int(d * SR)); k = 0.0
    while k < d - 0.2:
        m = int(0.12 * SR)
        place_arr(out, k, bp(rng.standard_normal(m), 900, 3000) * np.sin(np.pi * np.arange(m) / m) * 0.12)
        k += 0.21
    return out

def patter(buf, t0, t1, g=0.4):
    k = t0
    while k < t1:
        m = int(0.05 * SR)
        place(buf, k, lp(rng.standard_normal(m), 1500) * np.exp(-np.arange(m) / SR * 80) * 0.4, g)
        k += 0.085

def sproing():
    d = 0.6; t = np.arange(int(d * SR)) / SR
    f = 520 + 260 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * 0.35

def tinks(n=5):
    out = np.zeros(int(0.5 * SR))
    for k in range(n):
        tt = np.arange(int(0.08 * SR)) / SR
        place_arr(out, k * 0.06 + rng.uniform(0, 0.02), np.sin(2 * np.pi * rng.uniform(3000, 4800) * tt) * np.exp(-tt * 60) * 0.15)
    return out

def rewind(d=0.5):
    out = np.zeros(int(d * SR)); k = 0.0; f = 2400
    while k < d - 0.03:
        tt = np.arange(int(0.025 * SR)) / SR
        place_arr(out, k, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90) * 0.18)
        k += 0.028; f *= 0.93
    return out

def sparkle():
    out = np.zeros(int(0.9 * SR))
    for k, f in enumerate((1568.0, 2093.0, 2637.0, 3136.0)):
        place_arr(out, k * 0.05, bell(f, 0.6) * 0.5)
    return out

def low_whomp():
    d = 0.8; n = int(d * SR); t = np.arange(n) / SR
    return (lp(rng.standard_normal(n), 300) * 0.5 + np.sin(2 * np.pi * (90 - 40 * t / d) * t) * 0.6) * np.sin(np.pi * t / d) ** 2 * 0.6

# ---------------- music ----------------
COUNT = [0.0, 2.4, 3.45, 4.45, 6.75, 8.75, 10.05, 11.15, 13.0, 15.0]
T_HNY = 15.5
party_loop(0.0, 15.05, mix_mus, gain=2.6)
g = np.ones(N)
def ramp(a, b, v0, v1):
    i, j = int(a * SR), int(b * SR)
    g[i:j] = np.linspace(v0, v1, j - i)
g[int(13.0 * SR):int(15.0 * SR)] = 0.45                  # slow motion: party music pushed back
ramp(15.0, 15.2, 0.45, 0.0); g[int(15.2 * SR):] = 0
mix_mus *= g
slow = np.zeros(N)
swell(13.03, slow, 1.0)
mix_mus[int(13.0 * SR):] = lp(mix_mus[int(13.0 * SR):], 700)
mix_mus += slow * 1.3
als = np.zeros(N)
auld_lang_syne(T_HNY - 0.45 + 0.45, als, beat=0.45, gain=1.0)
ga = np.ones(N); i0 = int(18.66 * SR); ga[i0:i0 + int(0.06 * SR)] = np.linspace(1, 0, int(0.06 * SR)); ga[i0 + int(0.06 * SR):] = 0
mix_mus += als * ga * 1.7

# ---------------- sfx timeline ----------------
place(mix_sfx, 0.0, party_bed(15.5), 0.9)
place(mix_sfx, 15.5, party_bed(5.65, 1.5), 0.9)
place(mix_sfx, 0.02, boom(60, 0.8), 0.7)
place(mix_sfx, 0.02, drone(2.3), 0.4)
for k in range(4):
    place(mix_sfx, 0.4 + k * 0.5, heartbeat(), 0.4)
for ct in COUNT[1:]:
    place(mix_sfx, ct - 0.01, pop(520, 940, 0.08), 0.75)         # the count badge pops
    place(mix_sfx, ct - 0.01, clap(), 0.5)
for ct in (2.4, 3.45):
    place(mix_sfx, ct - 0.06, whoosh(0.22), 0.65)               # whip pans
    place(mix_sfx, ct + 0.2, pop(760, 1400, 0.07), 0.55)         # hearts
for ct in (4.45, 6.75, 8.75, 10.05, 11.15, 11.95, 12.55):
    place(mix_sfx, ct - 0.05, whoosh(0.2), 0.35)                # cuts
place(mix_sfx, 4.55, pant(2.0), 0.8)                            # the dog pants
patter(mix_sfx, 6.82, 7.3, 0.5)                               # the dog runs off
place(mix_sfx, 7.27, slide_whistle(True, 0.35), 0.5)           # the leap
place(mix_sfx, 7.6, pop(700, 1300, 0.08), 0.4)                # hearts
place(mix_sfx, 7.7, pant(0.8), 0.6)
place(mix_sfx, 8.3, sad_slide(), 0.6)                          # Even the DOG has a date
place(mix_sfx, 8.8, spin(1.1), 1.0)                            # he spins round
place(mix_sfx, 9.22, boom(75, 0.4), 0.3)                       # Hug ANYTHING!
place(mix_sfx, 10.06, whoosh(0.18), 0.6)                        # lunge
place(mix_sfx, 10.2, sproing(), 0.8)                           # the hug
place(mix_sfx, 10.22, tinks(6), 0.9)                           # spikes
place(mix_sfx, 10.57, pop(500, 900, 0.09), 0.7)                # OUCH pop
place(mix_sfx, 11.62, pop(600, 1100, 0.08), 0.3)               # There!
place(mix_sfx, 12.55, brass_hit(110, 1.0), 0.7)                 # eye lock
place(mix_sfx, 12.57, sparkle(), 0.6)
for k in range(2):
    place(mix_sfx, 12.65 + k * 0.4, heartbeat(), 0.45)
place(mix_sfx, 13.0, low_whomp(), 0.8)                        # slow motion in
footsteps(mix_sfx, 13.05, 14.85, rate=2.2, g=0.4)
place(mix_sfx, 13.15, pop(600, 1100), 0.85)                     # share card
place(mix_sfx, 15.0, boom(65, 0.6), 0.55)                     # ONE
place(mix_sfx, T_HNY, popper(), 1.0)                           # HAPPY NEW YEAR
place(mix_sfx, T_HNY + 0.08, popper(), 0.8)
place(mix_sfx, T_HNY + 0.2, popper(), 0.7)
place(mix_sfx, T_HNY + 0.05, cheer(2.6), 1.0)
place(mix_sfx, T_HNY + 0.1, party_horn(0.6, 420), 0.8)
place(mix_sfx, T_HNY + 0.35, party_horn(0.5, 520), 0.6)
place(mix_sfx, T_HNY + 0.15, rustle(1.6), 0.7)                 # confetti
place(mix_sfx, 16.28, clap(), 0.6)                             # the handshake
place(mix_sfx, 17.6, boom(70, 0.5), 0.5)                       # A HANDSHAKE?!
place(mix_sfx, 18.66, record_scratch(), 0.8)                   # the music stops
place(mix_sfx, 19.76, rewind(0.45), 0.8)                       # the clock goes back to 10
place(mix_sfx, 19.8, pop(520, 940, 0.08), 0.75)
place(mix_sfx, 20.35, whoosh(0.2), 0.35)
place(mix_sfx, 20.45, boom(60, 0.7), 0.6)                      # AGAIN?!
place(mix_sfx, 20.47, heartbeat(), 0.45)

# ---------------- voices ----------------
lines = json.load(open("audio/ep11_lines.json"))
for L in lines:
    sr, x = wavfile.read(f"public/audio/voice/ep11/{L.get('file', L['id'])}.wav")
    x = x.astype(np.float64) / 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    assert sr == SR
    if "cut" in L:
        x = x[: int(L["cut"] * SR)].copy()
        f = int(0.02 * SR); x[-f:] *= np.linspace(1, 0, f)
    place(mix_vox, L["start"], x, L.get("gain", 1.0))
    if L.get("crowd"):  # thicken the crowd: a pitched copy a few ms later
        place(mix_vox, L["start"] + 0.025, resample(x, 1.06), L.get("gain", 1.0) * 0.45)

voice_env = np.abs(mix_vox)
k = int(0.15 * SR)
voice_env = np.convolve(voice_env, np.ones(k) / k, mode="same")
vk = np.clip(voice_env / 0.05, 0, 1)
mus = mix_mus * (1 - 0.3 * vk)
sfx = mix_sfx * (1 - 0.35 * vk)

def norm_peak(x, p):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * p

out = mix_vox * 1.0 + norm_peak(mus, 0.34) + norm_peak(sfx, 0.5)
for a, b in [(0, 4), (4, 13)]:
    v_ = mix_vox[int(a * SR):int(b * SR)]; m_ = norm_peak(mus, 0.34)[int(a * SR):int(b * SR)]
    print('voice vs music dB', a, b, round(20 * np.log10(np.sqrt(np.mean(v_ ** 2)) / np.sqrt(np.mean(m_ ** 2))), 1))
for a, b in [(0, 4), (4, 13), (13, 15.5), (15.5, 18.7)]:
    seg_ = norm_peak(mus, 0.27)[int(a * SR):int(b * SR)]
    print('music rms', a, b, round(20 * np.log10(np.sqrt(np.mean(seg_ ** 2)) + 1e-9), 1))
f = int(0.008 * SR)
out[:f] *= np.linspace(0, 1, f); out[-f:] *= np.linspace(1, 0, f)
out = out / (np.max(np.abs(out)) + 1e-9) * 0.89
stereo = np.stack([out, out], axis=1)
wavfile.write("out/ep11_mix_raw.wav", SR, (np.clip(stereo, -1, 1) * 32767).astype(np.int16))
print("mixed", stereo.shape)
