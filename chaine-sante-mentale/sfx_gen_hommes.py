"""Bruitages de la vidéo longue « hommes » (synthétisés maison) -> public/sfx/ : verre, porte, klaxon, canette, sirene, sifflet."""
import wave
import numpy as np
SR = 44100
rng = np.random.default_rng(7)
def t_(d): return np.arange(int(SR * d)) / SR
def save(name, x, vol):
    x = x / (np.abs(x).max() + 1e-9) * vol
    n = int(.01 * SR); x[-n:] *= np.linspace(1, 0, n)
    with wave.open(f"public/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def hp(x, k=0.97):  # passe-haut simple
    y = np.zeros_like(x); p = 0; q = 0
    for i, v in enumerate(x): y[i] = k * (q + v - p); p = v; q = y[i]
    return y
def lp(x, a=0.2):
    y = np.zeros_like(x); s = 0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
# verre qui se brise : choc + éclats aigus aléatoires
d = 1.3; t = t_(d); x = np.zeros(len(t))
x[:int(.03 * SR)] += hp(rng.standard_normal(int(.03 * SR))) * np.linspace(1, 0, int(.03 * SR)) * 1.5
for k in range(38):
    at = rng.uniform(0, .7) ** 1.6; f = rng.uniform(2500, 7500); i = int(at * SR); tt = t_(rng.uniform(.05, .35))
    s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(18, 45)) * rng.uniform(.2, .8) * (1 - at)
    x[i:i + len(s)] += s[:len(x) - i]
x += hp(rng.standard_normal(len(t))) * np.exp(-t * 9) * .35
save("verre", x, .75)
# porte qui claque : basse sourde + bois
t = t_(.8); save("porte", np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9) + .6 * lp(rng.standard_normal(len(t)), .08) * np.exp(-t * 14), .8)
# klaxon : deux carrés adoucis
t = t_(.7); k = np.sign(np.sin(2 * np.pi * 415 * t)) + np.sign(np.sin(2 * np.pi * 523 * t))
save("klaxon", lp(k, .25) * np.minimum(1, t / .02) * np.minimum(1, (.7 - t) / .05), .45)
# canette : « pschitt »
t = t_(.55); save("canette", hp(rng.standard_normal(len(t)), .9) * np.exp(-t * 6) * np.minimum(1, t / .01) + .5 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 60), .5)
# sirène (alarme du cerveau), douce
t = t_(1.6); f = 620 + 180 * np.sin(2 * np.pi * 1.4 * t); ph = 2 * np.pi * np.cumsum(f) / SR
save("sirene", (np.sin(ph) + .3 * np.sin(2 * ph)) * np.minimum(1, t / .1) * np.minimum(1, (1.6 - t) / .2), .35)
# sifflet de cocotte (pression)
t = t_(1.2); save("sifflet", (np.sin(2 * np.pi * 2100 * t) + .4 * hp(rng.standard_normal(len(t)), .95)) * np.minimum(1, t / .4) * np.minimum(1, (1.2 - t) / .1), .3)
print("ok")
