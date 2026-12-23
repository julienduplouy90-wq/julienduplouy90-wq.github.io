"""Bruitages synthétisés (libres de droits, faits maison) -> public/sfx/*.wav
python sfx_gen.py
"""
import wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=None, curve=4.0):
    """Attack then exponential-ish release over the whole length."""
    x = np.linspace(0, 1, n)
    att = np.clip(x / max(a, 1e-4) * (n / SR), 0, 1) if a else 1
    att = np.clip(np.arange(n) / max(1, int(a * SR)), 0, 1)
    rel = (1 - x) ** curve if r is None else np.clip((1 - x) / r, 0, 1) ** curve
    return att * rel


def lp(x, k):
    """One-pole low-pass with coefficient k (0..1, smaller = darker); k can be an array."""
    k = np.broadcast_to(k, x.shape)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k[i] * (x[i] - acc)
        y[i] = acc
    return y


def hp(x, k):
    return x - lp(x, k)


def sweep_sine(f0, f1, d, shape="exp"):
    t = t_(d)
    f = f0 * (f1 / f0) ** (t / d) if shape == "exp" else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def save(name, x, gain=0.9):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"public/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(name, f"{len(x) / SR:.2f}s")


noise = lambda d: rng.standard_normal(int(SR * d))

# whip: fast airy swish, bright -> dark
d = 0.28
n = noise(d)
k = np.linspace(0.9, 0.05, len(n))
save("whip", hp(lp(n, k), 0.02) * env(len(n), 0.02, curve=2.5), 0.8)

# swish: lighter, shorter
d = 0.16
n = noise(d)
save("swish", hp(lp(n, np.linspace(0.6, 0.15, len(n))), 0.05) * np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2, 0.6)

# riser: noise + rising tone, crescendo, abrupt end
d = 1.0
t = t_(d)
x = 0.5 * lp(noise(d), np.linspace(0.05, 0.8, len(t))) + 0.5 * sweep_sine(180, 1400, d) * (0.5 + 0.5 * np.sin(2 * np.pi * np.linspace(4, 30, len(t)) * t))
save("riser", x * (t / d) ** 2.2, 0.7)

# subboom: deep hit with click
d = 1.0
t = t_(d)
x = sweep_sine(70, 32, d) * np.exp(-t * 4.5) + 0.6 * lp(noise(d), 0.3) * np.exp(-t * 60)
save("subboom", x, 0.95)

# stamp: low thud + paper slap
d = 0.35
t = t_(d)
x = sweep_sine(140, 60, d) * np.exp(-t * 18) + 0.7 * hp(noise(d), 0.3) * np.exp(-t * 45)
save("stamp", x, 0.95)

# whisper: breathy, tremolo, "sss/chh" bursts
d = 1.6
t = t_(d)
n = hp(lp(noise(d), 0.5), 0.25)
trem = np.clip(np.sin(2 * np.pi * 3.1 * t) + 0.6 * np.sin(2 * np.pi * 5.3 * t + 1) + 0.4, 0, None)
save("whisper", n * trem * np.sin(np.pi * t / d) ** 0.5, 0.5)

# glitch: bit-crushed stutter
d = 0.45
t = t_(d)
sq = np.sign(np.sin(2 * np.pi * np.repeat(rng.choice([220, 330, 660, 880, 1320], 9), int(len(t) / 9) + 1)[: len(t)] * t))
gate = (np.floor(t * 40) % 3 != 0).astype(float)
crushed = np.round(noise(d) * 3) / 3
save("glitch", (0.6 * sq + 0.4 * crushed) * gate * np.exp(-t * 3), 0.45)

# deflate: descending pitch + air leak
d = 0.8
t = t_(d)
x = 0.6 * sweep_sine(520, 110, d) * (1 + 0.3 * np.sin(2 * np.pi * 22 * t)) + 0.5 * lp(noise(d), 0.25)
save("deflate", x * env(len(t), 0.01, curve=1.3), 0.6)

# brick: dull short thud
d = 0.18
t = t_(d)
save("brick", (sweep_sine(220, 90, d) + 0.6 * lp(noise(d), 0.2)) * np.exp(-t * 30), 0.8)

# dings: ascending C6 E6 G6 (+ octave harmonic)
for i, f in enumerate([1046.5, 1318.5, 1568.0], 1):
    d = 0.9
    t = t_(d)
    x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3.01 * f * t)) * np.exp(-t * 5)
    save(f"ding{i}", x * np.clip(t / 0.003, 0, 1), 0.6)

# creak: wooden balance creak
d = 0.7
t = t_(d)
f = 95 + 25 * np.sin(2 * np.pi * 1.3 * t) + 8 * rng.standard_normal(len(t)).cumsum() / 300
saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
save("creak", lp(saw, 0.25) * np.sin(np.pi * t / d), 0.5)

# sparkle: random high pings
d = 0.8
t = t_(d)
x = np.zeros_like(t)
for k in range(9):
    s = rng.uniform(0, 0.5)
    f = rng.uniform(2500, 5200)
    m = t >= s
    x[m] += np.sin(2 * np.pi * f * (t[m] - s)) * np.exp(-(t[m] - s) * 18)
save("sparkle", x, 0.45)

# type: crisp tiny click
d = 0.05
t = t_(d)
save("type", hp(noise(d), 0.4) * np.exp(-t * 160), 0.5)

# pop2: bubbly pop (pitch drop)
d = 0.12
t = t_(d)
save("pop2", sweep_sine(900, 300, d) * np.exp(-t * 35), 0.7)

# heartbeat-soft already exists; tension: low pulse
d = 1.2
t = t_(d)
x = sweep_sine(55, 55, d) * (np.exp(-((t % 0.6) * 12)))
save("pulse", x, 0.7)
