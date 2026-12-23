"""Bruitages de la vidéo longue « post-partum » (synthétisés maison) -> public/sfx/ :
vibre, envoi, touche, efface, nuit (ambiance), babyphone, acouphene, boite (boîte à musique), toc (stylo), murmure (repas), tissu, plongee, remonte, bougie."""
import wave
import numpy as np
SR = 44100
rng = np.random.default_rng(11)
def t_(d): return np.arange(int(SR * d)) / SR
def save(name, x, vol):
    x = x / (np.abs(x).max() + 1e-9) * vol
    n = int(.01 * SR); x[-n:] *= np.linspace(1, 0, n); x[:n // 4] *= np.linspace(0, 1, n // 4)
    with wave.open(f"public/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def lp(x, a=0.2):
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def hp(x, a=0.2): return x - lp(x, a)
# téléphone qui vibre sur le carrelage : 2 salves
t = t_(1.0); g = ((t % .5) < .32).astype(float)
save("vibre", (np.sign(np.sin(2 * np.pi * 165 * t)) * .6 + np.sin(2 * np.pi * 330 * t) * .3) * g * (1 + .3 * rng.standard_normal(len(t))) , .5)
# message envoyé : « fwip » qui monte
t = t_(.28); f = 500 + 2600 * (t / .28) ** 1.5; save("envoi", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / .28) ** 2, .45)
# frappe de clavier tactile
t = t_(.045); save("touche", hp(rng.standard_normal(len(t)), .5) * np.exp(-t * 160) + np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 200), .35)
# effacement : petit tic sec
t = t_(.04); save("efface", np.sin(2 * np.pi * 1300 * t) * np.exp(-t * 180), .3)
# ambiance de nuit : frigo lointain + souffle grave (boucle 10 s)
t = t_(10.0); x = lp(rng.standard_normal(len(t)), .02) * 3 + .25 * np.sin(2 * np.pi * 50 * t) + .12 * np.sin(2 * np.pi * 100 * t)
save("nuit", x * (1 + .1 * np.sin(2 * np.pi * .13 * t)), .22)
# babyphone : grésillement par bouffées
t = t_(1.4); env = np.clip(np.sin(2 * np.pi * 1.6 * t), 0, 1) ** 2
save("babyphone", hp(rng.standard_normal(len(t)), .35) * env * (rng.random(len(t)) > .3) + .2 * np.sin(2 * np.pi * 980 * t) * env, .28)
# acouphène : sifflement aigu qui monte (4 s)
t = t_(4.0); save("acouphene", (np.sin(2 * np.pi * 6200 * t) + .4 * np.sin(2 * np.pi * 6230 * t)) * np.minimum(1, t / 2.5) * np.minimum(1, (4 - t) / .4), .16)
# boîte à musique : une note claire (mi aigu) avec harmoniques
t = t_(1.6); f = 1318.5; save("boite", (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * 2 * f * t) + .25 * np.sin(2 * np.pi * 3.01 * f * t)) * np.exp(-t * 3.2), .4)
# stylo posé sur la table
t = t_(.25); save("toc", np.sin(2 * np.pi * 900 * t) * np.exp(-t * 60) + .5 * hp(rng.standard_normal(len(t)), .4) * np.exp(-t * 120) + .6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 40), .55)
# repas de famille : murmure (bruit filtré modulé comme des syllabes), 6 s
t = t_(6.0); m = np.zeros(len(t))
for k in range(7): m += np.clip(np.sin(2 * np.pi * rng.uniform(2.5, 5) * t + rng.uniform(0, 6)), 0, 1)
save("murmure", lp(rng.standard_normal(len(t)), .06) * m * np.minimum(1, t / .6) * np.minimum(1, (6 - t) / .6), .3)
# tissu (main posée)
t = t_(.45); save("tissu", lp(rng.standard_normal(len(t)), .3) * np.sin(np.pi * t / .45) ** 2, .25)
# plongée sous l'eau (le son s'étouffe) et remontée
t = t_(1.0); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); s = 0.0
for i in range(len(t)): a = .25 * (1 - t[i]) + .01; s += a * (n[i] - s); y[i] = s
save("plongee", y * np.sin(np.pi * t) + .3 * np.sin(2 * np.pi * 60 * t) * np.exp(-t * 2), .4)
save("remonte", y[::-1] * np.sin(np.pi * t), .4)
# souffle sur une bougie / petit « fff »
t = t_(.5); save("bougie", hp(rng.standard_normal(len(t)), .3) * np.sin(np.pi * t / .5), .25)
print("ok")
