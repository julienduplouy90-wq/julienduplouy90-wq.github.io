"""Bruitages de la vidéo longue (synthétisés maison) -> public/sfx/ : guitare-notes, vibreur, sonnette."""
import wave
import numpy as np
SR = 44100
def t_(d): return np.arange(int(SR * d)) / SR
def save(name, x, vol):
    x = x / (np.abs(x).max() + 1e-9) * vol
    n = int(.01 * SR); x[-n:] *= np.linspace(1, 0, n)
    with wave.open(f"public/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def pluck(f, d):
    t = t_(d); return sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (1.1 + h * 1.7)) / h ** 1.15 for h in range(1, 9))
# trois notes, un peu fausses exprès (mi, sol, si désaccordés)
x = np.zeros(int(SR * 3.2))
for f, at in ((164.8, 0), (199.5, .55), (240.5, 1.1)):
    p = pluck(f, 2.0); i = int(at * SR); x[i:i + len(p)] += p
save("guitare-notes", x, .7)
t = t_(1.1)
save("vibreur", (np.sin(2 * np.pi * 150 * t) + .5 * np.sin(2 * np.pi * 300 * t)) * (((t % .55) < .36) * np.minimum(1, (t % .55) / .02)), .5)
t = t_(1.6)
d1 = np.sin(2 * np.pi * 659 * t) * np.exp(-t * 4); d2 = np.where(t > .45, np.sin(2 * np.pi * 523 * t) * np.exp(-(t - .45) * 3.2), 0)
save("sonnette", d1 + d2, .55)
