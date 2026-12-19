"""Episode 6 sound: synthesized SFX + a walking pluck bed + the voice clips, mixed to one stereo WAV."""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 37.9
rng = np.random.default_rng(66)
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

# ---------------- music: a bouncy walking pluck bed, 120 bpm (F Dm Bb C) ----------------
mix_mus2 = np.zeros(N)
bpm = 120; beat = 60 / bpm
chords = [[349.2, 440.0, 523.3], [293.7, 349.2, 440.0], [233.1, 293.7, 349.2], [261.6, 329.6, 392.0]]
bass = [87.3, 73.4, 58.3, 65.4]
cache = {}
def pl(f, d, b=0.5):
    key = (round(f, 1), d)
    if key not in cache: cache[key] = pluck(f, d, b)
    return cache[key]
def walkbed(t_start, t_end, buf, gain=1.0):
    t0 = t_start; bar = 0
    while t0 < t_end:
        ch = chords[bar % 4]
        for k in range(4):
            place(buf, t0 + k * beat, pl(bass[bar % 4] * (2 if k % 2 == 0 else 3), 0.4, 0.3), 0.45 * gain)
        for k, idx in enumerate([0, 2, 1, 2, 0, 2, 1, 2]):
            if k in (3, 7): continue
            place(buf, t0 + k * beat / 2 + beat / 4, pl(ch[idx] * 2, 0.25), 0.14 * gain)
        t0 += 4 * beat; bar += 1
walkbed(2.4, 8.0, mix_mus)
walkbed(12.5, 17.35, mix_mus)
walkbed(18.95, 23.4, mix_mus, 0.8)
g = np.ones(N)
def ramp(a, b, v0, v1):
    i, j = int(a * SR), int(b * SR)
    g[i:j] = np.linspace(v0, v1, j - i)
def zero(a, b):
    g[int(a * SR):int(b * SR)] = 0
zero(0, 2.4); ramp(2.4, 2.55, 0, 1)
ramp(5.4, 5.5, 1, 0.35)            # the glance: music sags
ramp(7.75, 7.95, 0.35, 0); zero(7.95, 12.5)
ramp(12.5, 12.65, 0, 1)
ramp(15.25, 15.32, 1, 0.3)         # ring
ramp(17.3, 17.36, 0.3, 0); zero(17.36, 18.95)
ramp(18.95, 19.1, 0, 0.9)
ramp(23.2, 23.4, 0.9, 0); zero(23.4, DUR)
mix_mus *= g

# a calm morning arpeggio for the doors
for k, f in enumerate([523.3, 659.3, 784.0, 1046.5, 784.0, 659.3]):
    place(mix_mus2, 33.2 + k * 0.18, pluck(f, 0.8) * 0.3, 1.0)

# ---------------- sfx timeline ----------------
place(mix_sfx, 0.0, street_bed(2.4), 1.0)
place(mix_sfx, 2.4, street_bed(23.4 - 2.4), 1.0)
place(mix_sfx, 35.3, street_bed(DUR - 35.3, birds=True), 1.0)
place(mix_sfx, 33.1, street_bed(2.2, birds=True) * 0.4, 1.0)
footsteps(mix_sfx, 0.05, 2.4, 4.0, 0.45)
footsteps(mix_sfx, 4.9, 7.0, 4.0, 0.45)
footsteps(mix_sfx, 7.0, 17.35, 4.0, 0.4)
footsteps(mix_sfx, 35.3, DUR, 4.0, 0.45)

place(mix_sfx, 0.0, boom(60, 0.8), 0.8)
place(mix_sfx, 0.0, drone(2.4), 0.6)
place(mix_sfx, 2.3, whoosh(0.3), 0.8)
place(mix_sfx, 2.42, pop(600, 1100), 0.6)                 # 6 MINUTES EARLIER
place(mix_sfx, 4.5, whoosh(0.25), 0.5)                    # both turn
place(mix_sfx, 5.42, brass_hit(98, 0.7), 0.8)             # the glance: dun
place(mix_sfx, 6.95, whoosh(0.3), 0.6)
place(mix_sfx, 9.42, brass_hit(110, 0.35), 0.7)           # villain: dun dun DUNNN
place(mix_sfx, 9.62, brass_hit(103.8, 0.35), 0.7)
place(mix_sfx, 9.82, brass_hit(87.3, 1.1), 0.8)
place(mix_sfx, 10.95, wind(1.6), 1.0)                     # tumbleweed
place(mix_sfx, 11.0, cricket(1.5), 1.0)
place(mix_sfx, 12.45, whoosh(0.25), 0.5)
place(mix_sfx, 13.55, rustle(0.3), 0.6)                   # phone up
place(mix_sfx, 15.3, boom(62, 0.7), 0.7)
place(mix_sfx, 15.3, ringtone(1.7), 1.6)                  # it actually rings
place(mix_sfx, 17.33, record_scratch(), 0.9)              # STOP
place(mix_sfx, 17.38, thunk(), 0.6)
place(mix_sfx, 18.85, whoosh(0.3), 0.7)                   # into the wig shop
place(mix_sfx, 19.2, step(), 0.5); place(mix_sfx, 19.45, step(), 0.5); place(mix_sfx, 19.7, step(), 0.5)
place(mix_sfx, 21.95, squeak(), 0.9)                      # 🐶?
place(mix_sfx, 22.55, thwack(), 0.7)                      # brain covers its eyes
place(mix_sfx, 23.3, whoosh(0.3), 0.7)                    # hallway
footsteps(mix_sfx, 23.4, 24.3, 2.2, 0.6)
place(mix_sfx, 24.35, jingle(), 1.0)                      # keys
place(mix_sfx, 24.6, tada(), 0.6)                         # "Lost her."
footsteps(mix_sfx, 25.45, 26.35, 2.2, 0.6)
place(mix_sfx, 26.4, jingle(), 1.0)
place(mix_sfx, 26.47, record_scratch(), 0.7)
place(mix_sfx, 26.5, brass_hit(98, 0.9), 0.9)             # the look
place(mix_sfx, 28.12, boom(55, 0.9), 0.8)                 # NEIGHBOURS
place(mix_sfx, 30.95, sad_slide(), 0.7)                   # "...me too."
place(mix_sfx, 32.25, whoosh(0.25), 0.5)
place(mix_sfx, 32.75, slam(), 1.0)                        # SLAM SLAM
place(mix_sfx, 32.78, slam(), 0.9)
place(mix_sfx, 33.05, whoosh(0.3), 0.6)
place(mix_sfx, 33.12, pop(600, 1100), 0.6)                # NEXT MORNING
place(mix_sfx, 33.35, creak(), 0.9)                       # both doors at once
place(mix_sfx, 33.37, creak(), 0.7)
place(mix_sfx, 34.02, record_scratch(), 0.5)
place(mix_sfx, 35.25, whoosh(0.3), 0.7)
place(mix_sfx, 35.3, boom(60, 0.8), 0.8)
place(mix_sfx, 35.3, drone(DUR - 35.3), 0.6)

# ---------------- voices ----------------
lines = json.load(open("audio/ep06_lines.json"))
for L in lines:
    sr, x = wavfile.read(f"public/audio/voice/ep06/{L.get('file', L['id'])}.wav")
    x = x.astype(np.float64) / 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    assert sr == SR
    if "cut" in L:
        n = int(L["cut"] * SR)
        x = x[:n] * env(n, 0.001, 0.04)
    place(mix_vox, L["start"], x, L.get("gain", 1.0))

voice_env = np.abs(mix_vox)
k = int(0.15 * SR)
voice_env = np.convolve(voice_env, np.ones(k) / k, mode="same")
vk = np.clip(voice_env / 0.05, 0, 1)
mus = mix_mus * (1 - 0.55 * vk)
mus2 = mix_mus2 * (1 - 0.4 * vk)
sfx = mix_sfx * (1 - 0.45 * vk)

def norm_peak(x, p):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * p

out = mix_vox * 1.0 + norm_peak(mus, 0.16) + norm_peak(mus2, 0.12) + norm_peak(sfx, 0.4)
out = out / (np.max(np.abs(out)) + 1e-9) * 0.89
stereo = np.stack([out, out], axis=1)
wavfile.write("out/ep06_mix_raw.wav", SR, (np.clip(stereo, -1, 1) * 32767).astype(np.int16))
print("mixed", stereo.shape)
