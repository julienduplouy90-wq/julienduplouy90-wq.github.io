"""Original background music for the Shorts (one track per Short), synthesised with numpy.

Usage: python music_gen.py            -> writes public/musique-<slug>.mp3 for every track below
       python music_gen.py ados psy   -> only those
       python music_gen.py question-a question-b   -> Shorts « viral » : piste « question », calée sur la durée exacte
                                                      du Short (src/data/question-a.vo.json) et bouclable sans coupure
Each track: own key, tempo, chord loop and instruments; calm, sits under the voice (volume 0.1 in PremiumShort).
"""
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 44100
DUR = 44.0
rng = np.random.default_rng(7)

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def chord(name, octave=4):
    """'Am', 'F', 'Cmaj7', 'Dm7', 'Gsus' -> list of midi notes."""
    root = name[:2] if len(name) > 1 and name[1] in "#b" else name[:1]
    q = name[len(root):]
    r = 12 * (octave + 1) + NOTE[root]
    if q.startswith("m") and not q.startswith("maj"):
        iv = [0, 3, 7]
        q = q[1:]
    elif q.startswith("sus"):
        iv = [0, 5, 7]
        q = q[3:]
    else:
        iv = [0, 4, 7]
    if q == "7":
        iv.append(10)
    elif q == "maj7":
        iv.append(11)
    elif q == "add9":
        iv.append(14)
    return [r + i for i in iv]


def env(n, a=0.005, d=0.3, s=0.0, r=0.05, length=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    e = e * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    if length is not None:
        rel = np.clip((t - length) / max(r, 1e-4), 0, 1)
        e = e * (1 - rel)
    return e


# ---------- instruments ----------
def keys(f, n, bright=1.0):  # soft electric piano
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + 0.12 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6)
    return w * env(n, 0.004, 0.9, 0.15, 0.2, n / SR - 0.2)


def bell(f, n):  # celesta / music box
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 5) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 9)
    return w * env(n, 0.002, 0.6)


def marimba(f, n):
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 20)
    return w * env(n, 0.002, 0.25)


def pluck(f, n):  # nylon-guitar-like: bright attack, upper partials die fast
    t = np.arange(n) / SR
    w = np.zeros(n)
    for h in range(1, 7):
        w += np.sin(2 * np.pi * f * h * t) * np.exp(-t * (1.5 + h * 2.2)) / h ** 1.2
    return w * env(n, 0.002, 99)


def pad(f, n, warm=1.0):  # slow detuned additive pad
    t = np.arange(n) / SR
    w = np.zeros(n)
    for det in (-0.12, 0.0, 0.11):
        ff = f * 2 ** (det / 12)
        for h, a in ((1, 1.0), (2, 0.3 * warm), (3, 0.12 * warm), (4, 0.05 * warm)):
            w += a * np.sin(2 * np.pi * ff * h * t + rng.uniform(0, 6.28))
    a = min(1.2, n / SR * 0.4)
    return w / 3 * env(n, a, 99, 1.0, min(1.0, n / SR * 0.4), n / SR - min(1.0, n / SR * 0.4))


def synth(f, n):  # rounded square arp
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + np.sin(2 * np.pi * 3 * f * t) / 5 + np.sin(2 * np.pi * 5 * f * t) / 12
    return w * env(n, 0.004, 0.18)


def bass(f, n):
    t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    return w * env(n, 0.01, 0.8, 0.4, 0.08, n / SR - 0.08)


def kick(n=int(0.35 * SR)):
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def hat(n=int(0.06 * SR)):
    x = rng.uniform(-1, 1, n)
    x = np.diff(x, prepend=0)
    return x * np.exp(-np.arange(n) / SR * 70) * 0.5


def shaker(n=int(0.09 * SR)):
    x = rng.uniform(-1, 1, n)
    t = np.arange(n) / SR
    return x * np.minimum(1, t / 0.02) * np.exp(-t * 40) * 0.35


def snare(n=int(0.2 * SR)):
    t = np.arange(n) / SR
    x = rng.uniform(-1, 1, n) * np.exp(-t * 25) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    return x


def rim(n=int(0.05 * SR)):
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 90) * 0.5


INST = {"keys": keys, "bell": bell, "marimba": marimba, "pluck": pluck, "synth": synth}


def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    k = min(len(x), len(buf) - i)
    buf[i:i + k] += x[:k]


def reverb(x, secs=2.2, mix=0.25):
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 3.2)
    ir[0] = 0
    L = len(x) + n
    N = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)]
    y /= np.abs(y).max() + 1e-9
    return (1 - mix) * x / (np.abs(x).max() + 1e-9) + mix * y


# ---------- tracks ----------
LULLABY = [64, None, 67, 64, 62, None, 60, None, 64, 67, 69, 67, 64, None, 62, None]
TRACKS = {
    # slug: bpm, chords (1 bar each), lead instrument, arp pattern (8ths, chord-tone index, -1 = rest), drums
    "ados": dict(bpm=88, chords=["Am7", "Fmaj7", "C", "G"], lead="keys", arp=[0, 2, 1, 3, 2, 1, 0, -1], drums="lofi", pad=0.5),
    "saison": dict(bpm=68, chords=["Dm", "Bb", "F", "C"], lead="bell", arp=[0, -1, 2, -1, 1, -1, 2, 3], drums="none", pad=0.9),
    "souriante": dict(bpm=100, chords=["C", "Am", "F", "G"], lead="marimba", arp=[0, 1, 2, 1, 3, 2, 1, 2], drums="shaker", pad=0.4),
    "aider": dict(bpm=78, chords=["G", "D", "Em", "C"], lead="pluck", arp=[0, 1, 2, 3, 2, 1, -1, -1], drums="soft", pad=0.6),
    "burnout": dict(bpm=96, chords=["Em", "C", "G", "D"], lead="synth", arp=[0, 1, 2, 1, 0, 1, 2, 3], drums="pulse", pad=0.5),
    "psy": dict(bpm=74, chords=["Fmaj7", "C", "Dm7", "Bbmaj7"], lead="keys", arp=[0, 2, 3, 2, 1, -1, 2, -1], drums="rim", pad=0.7),
    "negatifs": dict(bpm=64, chords=["Bm", "G", "D", "A"], lead="bell", arp=[0, -1, 1, -1, 2, -1, 1, -1], drums="none", pad=1.0),
    "danger": dict(bpm=84, chords=["Cmaj7", "Em7", "Am7", "Fmaj7"], lead="pluck", arp=[0, 2, 1, 2, 3, 2, 1, -1], drums="rim", pad=0.6),
    "traitement": dict(bpm=72, chords=["Eb", "Bb", "Cm", "Ab"], lead="keys", arp=[0, 1, 2, -1, 1, 2, 3, -1], drums="soft", pad=0.8),
    "brouillard": dict(bpm=70, chords=["Am", "Em", "F", "C"], lead="synth", arp=[0, -1, 2, 1, -1, 2, 3, -1], drums="none", pad=1.0),
    "bouger": dict(bpm=104, chords=["D", "A", "Bm", "G"], lead="marimba", arp=[0, 1, 2, 3, 2, 1, 2, 1], drums="shaker", pad=0.4),
    "seniors": dict(bpm=76, chords=["Fmaj7", "Am7", "Bbmaj7", "Csus"], lead="keys", arp=[0, 2, 1, -1, 3, 2, -1, -1], drums="lofi", pad=0.6),
    # Shorts « viral » (hooks A/B) : lancer avec le suffixe -a ou -b
    "question": dict(bpm=66, chords=["Gbmaj7", "Db", "Ebm7", "Bbm7"], lead="pluck", arp=[0, -1, 2, 1, 3, -1, 2, -1], drums="none", pad=0.9),
    "sanstristesse": dict(bpm=82, chords=["Em7", "Am7", "Cmaj7", "Bm7"], lead="bell", arp=[0, 2, -1, 1, 3, -1, 2, 1], drums="rim", pad=0.7),
    "jamaisdire": dict(bpm=92, chords=["Cm7", "F", "Bbmaj7", "Gm7"], lead="pluck", arp=[0, 1, 2, 3, -1, 2, 1, -1], drums="lofi", pad=0.5),
    "detrop": dict(bpm=62, chords=["F#m", "E", "D", "E"], lead="keys", arp=[0, -1, 1, 2, -1, 3, 2, -1], drums="none", pad=1.0),
    "douleurs": dict(bpm=80, chords=["Cm7", "Gm7", "Abmaj7", "Fm7"], lead="marimba", arp=[0, 2, 1, -1, 2, 3, 1, -1], drums="pulse", pad=0.6),
    "arret": dict(bpm=90, chords=["A", "D", "F#m7", "E"], lead="synth", arp=[0, 1, -1, 2, 3, -1, 2, 1], drums="shaker", pad=0.5),
    # Vidéo longue « dépression » : une musique par acte, plus longue que l'acte ; « arp2 » alterne toutes les 8 mesures
    "longdep-accroche": dict(dur=40, bpm=50, chords=["Am", "Am", "Fmaj7", "Fmaj7"], lead="bell", arp=[-1, -1, -1, -1, 0, -1, -1, -1], drums="none", pad=1.3),
    "longdep-acte1": dict(dur=200, bpm=72, chords=["C", "Am7", "Fmaj7", "G", "C", "Em7", "Fmaj7", "Gsus"], lead="keys", arp=[0, -1, 2, 1, -1, 2, 3, -1], arp2=[0, 2, -1, 1, 3, -1, 2, -1], drums="soft", pad=0.6),
    "longdep-callyope": dict(dur=75, bpm=80, chords=["Fmaj7", "C", "G", "Am7"], lead="pluck", arp=[0, 1, 2, -1, 3, 2, 1, -1], drums="rim", pad=0.5),
    "longdep-acte2": dict(dur=190, bpm=60, chords=["Am", "Fmaj7", "Dm", "Em", "Am", "Dm7", "Fmaj7", "Esus"], lead="bell", arp=[0, -1, -1, 2, -1, -1, 1, -1], arp2=[-1, 0, -1, -1, 1, -1, -1, 2], drums="none", pad=1.2),
    "longdep-acte3": dict(dur=220, bpm=76, chords=["Am7", "Fmaj7", "C", "G", "Dm7", "Fmaj7", "C", "Gsus"], lead="pluck", arp=[0, 2, 1, 2, 3, 2, 1, -1], arp2=[0, -1, 1, 2, -1, 3, 2, 1], drums="soft", pad=0.7),
    "longdep-acte4": dict(dur=125, bpm=84, chords=["C", "G", "Am7", "Fmaj7", "C", "Em7", "Fmaj7", "G"], lead="pluck", arp=[0, 1, 2, 3, 2, 1, 2, -1], arp2=[0, 2, 3, 2, 1, 2, 3, 2], drums="shaker", pad=0.7),
    # vidéo longue « la dépression des hommes » (22/12/2026) : une piste par acte, différente de « longdep »
    "hommes-accroche": dict(dur=48, bpm=58, chords=["Dm", "Dm", "Bb", "A"], lead="bell", arp=[0, -1, -1, -1, 1, -1, -1, -1], drums="soft", pad=1.3),
    "hommes-acte1": dict(dur=150, bpm=84, chords=["G", "D", "Em", "C", "G", "Bm", "C", "Dsus"], lead="pluck", arp=[0, 1, 2, 1, 3, 1, 2, 1], arp2=[0, 2, 1, 3, 2, 1, 0, -1], drums="soft", pad=0.6),
    "hommes-acte2": dict(dur=130, bpm=60, chords=["Em", "C", "Am", "B", "Em", "Am7", "C", "Bsus"], lead="keys", arp=[0, -1, -1, 1, -1, -1, 2, -1], arp2=[-1, 0, -1, 2, -1, -1, 1, -1], drums="none", pad=1.2),
    "hommes-acte3": dict(dur=155, bpm=70, chords=["F", "C", "Dm7", "Bbmaj7", "F", "C", "Bbmaj7", "Csus"], lead="keys", arp=[0, 2, 1, -1, 3, 2, 1, -1], arp2=[0, -1, 2, 1, -1, 3, 1, 2], drums="soft", pad=0.8),
    "hommes-acte4": dict(dur=105, bpm=92, chords=["D", "A", "Bm", "G", "D", "A", "G", "Asus"], lead="marimba", arp=[0, 1, 2, 3, 2, 1, 2, -1], arp2=[0, 2, 3, 2, 1, 2, 3, 2], drums="shaker", pad=0.6),
    # vidéo longue « post-partum » (22/12/2026) : la berceuse revient dans chaque piste, fausse au pire moment, juste à la fin
    "pp-accroche": dict(dur=34, bpm=52, chords=["Am", "F", "C", "E"], lead="pluck", arp=[2, -1, 0, -1, -1, 1, -1, 3], drums="none", pad=1.2, melody=LULLABY, mkey=-3, detune=0.35),
    "pp-acte1": dict(dur=140, bpm=76, chords=["C", "G", "Am", "F", "C", "Em", "F", "Gsus"], lead="bell", arp=[0, 2, 1, 2, -1, 2, 1, -1], arp2=[0, -1, 2, 1, 3, -1, 2, -1], drums="none", pad=0.7, melody=LULLABY, mkey=0, detune=0.05),
    "pp-acte2": dict(dur=165, bpm=54, chords=["Dm", "Bb", "Gm", "A", "Dm", "Bb", "F", "Asus"], lead="synth", arp=[0, -1, 1, -1, -1, 2, -1, -1], arp2=[-1, 1, -1, -1, 0, -1, 2, -1], drums="none", pad=1.2, melody=LULLABY, mkey=2, detune=0.55),
    "pp-acte3": dict(dur=150, bpm=68, chords=["Bb", "F", "Gm7", "Ebmaj7", "Bb", "Dm7", "Ebmaj7", "Fsus"], lead="pluck", arp=[0, -1, 1, 2, -1, 3, 2, 1], arp2=[2, -1, 0, 1, 3, -1, 1, -1], drums="soft", pad=0.8, melody=LULLABY, mkey=5, detune=0.0),
    "pp-acte4": dict(dur=100, bpm=88, chords=["A", "E", "F#m", "D", "A", "C#m", "D", "Esus"], lead="keys", arp=[0, 2, 1, 3, -1, 2, 1, 0], arp2=[3, 2, 1, 2, 0, -1, 2, 1], drums="shaker", pad=0.6, melody=LULLABY, mkey=7, detune=0.0),
    # vidéo longue « Dépression : pourquoi tout devient difficile » (voix de Julien) : A curieuse = parties 1 et 2
    "expl-curieuse": dict(dur=230, bpm=74, chords=["Em7", "Cmaj7", "G", "D", "Em7", "Am7", "Cmaj7", "Dsus"], lead="marimba", arp=[0, -1, 2, -1, 1, 3, -1, 2], arp2=[0, 1, -1, 2, -1, 3, 1, -1], drums="soft", pad=0.7),
    "expl-labo": dict(dur=175, bpm=86, chords=["Dm7", "Bbmaj7", "F", "C", "Dm7", "Gm7", "Bbmaj7", "Csus"], lead="synth", arp=[0, 2, -1, 1, 2, -1, 3, -1], arp2=[0, -1, 1, 2, -1, 1, 3, 2], drums="rim", pad=0.6),
    "expl-douce": dict(dur=125, bpm=58, chords=["Cmaj7", "Am7", "Fmaj7", "Gsus", "Em7", "Am7", "Dm7", "Gsus"], lead="keys", arp=[0, -1, 2, -1, -1, 1, -1, -1], arp2=[-1, 0, -1, 1, -1, -1, 3, -1], drums="none", pad=1.1),
    "expl-boucle": dict(dur=70, bpm=70, chords=["Am", "G", "Fmaj7", "Em7"], lead="bell", arp=[0, 1, 2, 3, 2, 1, 0, -1], drums="soft", pad=0.9),
    "expl-ouvre": dict(dur=170, bpm=80, chords=["F", "C", "Gm7", "Bbmaj7", "F", "Am7", "Bbmaj7", "C"], lead="pluck", arp=[0, 1, 2, -1, 3, 2, 1, -1], arp2=[0, 2, 1, 3, -1, 2, 3, 1], drums="soft", pad=0.8),
    # Shorts face caméra : une musique différente chacun
    "face-proche": dict(dur=30, bpm=100, chords=["Dmaj7", "Bm7", "Gmaj7", "Gm"], lead="pluck", arp=[0, 2, 3, -1, 1, -1, 2, 0], arp2=[3, -1, 2, 1, -1, 0, 1, 2], drums="shaker", pad=0.6),
    "face-bouton": dict(dur=48, bpm=106, chords=["Em7", "G", "Am7", "Dsus"], lead="marimba", arp=[0, 2, 1, -1, 3, 1, -1, 2], arp2=[1, -1, 3, 2, 0, -1, 2, 1], drums="lofi", pad=0.5),
    "face-triste": dict(dur=40, bpm=66, chords=["Ebmaj7", "Cm7", "Fm7", "Bbsus"], lead="bell", arp=[0, -1, 2, 1, -1, 3, -1, 1], arp2=[2, -1, 1, 0, -1, 2, 3, -1], drums="shaker", pad=0.9),
    "face-fatigue": dict(dur=32, bpm=72, chords=["Abmaj7", "Fm7", "Dbmaj7", "Dbm"], lead="synth", arp=[0, 1, -1, 3, -1, 2, 0, -1], arp2=[3, -1, 2, -1, 1, 0, -1, 2], drums="lofi", pad=0.9),
    "face-nul": dict(dur=38, bpm=86, chords=["F#m7", "Dmaj7", "Bm7", "Emaj7"], lead="synth", arp=[2, 0, -1, 1, 3, -1, 0, 1], arp2=[0, -1, 1, 2, -1, 3, 2, -1], drums="soft", pad=0.7),
    "face-cercle": dict(dur=38, bpm=112, chords=["Gm7", "Ebmaj7", "Bbmaj7", "Dm7"], lead="pluck", arp=[0, 1, 2, 3, -1, 2, -1, 1], arp2=[3, 1, -1, 0, 2, -1, 1, 2], drums="lofi", pad=0.5),
    "face-envie": dict(dur=42, bpm=116, chords=["Amaj7", "C#m7", "Dmaj7", "Esus"], lead="marimba", arp=[0, 3, -1, 2, 1, 2, -1, 0], arp2=[2, -1, 0, 3, -1, 1, 2, 3], drums="shaker", pad=0.6),
    # Shorts post-partum (histoires) : une musique différente chacun
    "ppmessage": dict(bpm=80, chords=["Ebm7", "Bmaj7", "Db", "Absus"], lead="synth", arp=[0, 2, -1, 1, -1, 3, 2, -1], drums="shaker", pad=0.9),
    "ppsourire": dict(bpm=94, chords=["Bm7", "Gmaj7", "Em7", "F#sus"], lead="marimba", arp=[0, -1, 1, 3, -1, 2, 1, -1], drums="lofi", pad=0.5),
    "ppquestion": dict(bpm=98, chords=["Fmaj7", "Em7", "Dm7", "Csus"], lead="bell", arp=[0, 1, 2, -1, 2, 1, 3, -1], drums="shaker", pad=0.6),
}
VTAIL = 0.3  # même valeur que dans src/short/viral.tsx


def render(slug, cfg, loop=None):
    """loop = durée exacte (s) : tempo ajusté à un nombre entier de mesures, et la fin (résonances) se replie sur le début."""
    if loop:
        bars = max(1, round(loop / (240 / cfg["bpm"])))
        cfg = dict(cfg, bpm=240 * bars / loop)
    DUR = cfg.get("dur", 44.0)
    total = loop + 4 if loop else DUR
    buf = np.zeros(int(total * SR))
    drums = np.zeros_like(buf)
    beat = 60 / cfg["bpm"]
    bar = 4 * beat
    nb = bars if loop else int(DUR / bar) + 1
    lead = INST[cfg["lead"]]
    for b in range(nb):
        t0 = b * bar
        ch = cfg["chords"][b % len(cfg["chords"])]
        notes = chord(ch, 4)
        # pad (whole bar), bass (root, 2 hits)
        for m in chord(ch, 3)[:3]:
            add(buf, pad(hz(m), int(bar * SR * 1.05)) * 0.11 * cfg["pad"], t0)
        root = chord(ch, 2)[0]
        add(buf, bass(hz(root), int(beat * 2 * SR)) * 0.28, t0)
        add(buf, bass(hz(root), int(beat * 1.5 * SR)) * 0.22, t0 + 2.5 * beat)
        # arpeggio, sparser in the first 2 bars (intro)
        for i, k in enumerate(cfg["arp2"] if "arp2" in cfg and (b // 8) % 2 else cfg["arp"]):
            if k < 0 or (not loop and b < 2 and i % 2):
                continue
            m = notes[k % len(notes)] + (12 if k >= len(notes) else 0)
            add(buf, lead(hz(m), int(beat * 1.6 * SR)) * 0.2, t0 + i * beat / 2)
        # berceuse (fil rouge de la vidéo post-partum) : 16 noires, une mesure sur deux blocs de 4, « detune » en demi-tons = faux
        mel = cfg.get("melody")
        if mel and (b // 4) % 2 == 1:
            for i, m in enumerate(mel[(b % 4) * 4:(b % 4) * 4 + 4]):
                if m is None:
                    continue
                det = cfg.get("detune", 0) * np.sin(b * 1.7 + i * 2.3)
                add(buf, bell(hz(m + cfg.get("mkey", 0) + det), int(beat * 1.8 * SR)) * 0.17, t0 + i * beat)
        # drums
        d = cfg["drums"]
        if d == "none" or (b < 1 and not loop):
            continue
        for q in range(4):
            tq = t0 + q * beat
            if d in ("lofi", "soft", "pulse") and q in (0, 2):
                add(drums, kick() * (0.55 if d != "soft" else 0.4), tq + (0.03 if d == "lofi" and q == 2 else 0))
            if d == "lofi" and q in (1, 3):
                add(drums, snare() * 0.22, tq)
            if d in ("lofi", "pulse"):
                add(drums, hat() * 0.5, tq + beat / 2 + (0.02 if d == "lofi" else 0))
            if d == "pulse":
                add(drums, hat() * 0.3, tq)
            if d == "shaker":
                add(drums, shaker(), tq)
                add(drums, shaker() * 0.6, tq + beat / 2)
                if q == 0:
                    add(drums, kick() * 0.35, tq)
            if d == "rim" and q == 3:
                add(drums, rim(), tq)
            if d == "soft" and q == 3:
                add(drums, shaker() * 0.7, tq)
    mix = reverb(buf, 2.4, 0.3) + 0.5 * drums / (np.abs(drums).max() + 1e-9) * (0 if cfg["drums"] == "none" else 1)
    # fades
    if loop:
        n = round(loop * SR)
        tail = mix[n:]
        mix = mix[:n].copy()
        mix[:len(tail)] += tail
    else:
        t = np.arange(len(mix)) / SR
        mix *= np.minimum(1, t / 1.5) * np.clip((DUR - t) / 3.0, 0, 1)
    mix = mix / np.abs(mix).max() * 0.85
    pcm = (mix * 32767).astype(np.int16)
    wav = os.path.join(tempfile.gettempdir(), f"musique-{slug}.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    out = f"public/musique-{slug}.mp3"
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", wav, "-af", "loudnorm=I=-19:TP=-2", "-ar", "44100", "-b:a", "160k", out], check=True)
    print("ok", out)


if __name__ == "__main__":
    for s in (sys.argv[1:] or TRACKS):
        base = s[:-2] if s[-2:] in ("-a", "-b") else s
        if base != s:
            vo = json.load(open(f"src/data/{s}.vo.json", encoding="utf-8"))
            render(s, TRACKS[base], loop=round((vo["duration"] + VTAIL) * 30) / 30)
        elif f"{s}-a.vo.json" in os.listdir("src/data"):
            continue  # piste d'un Short A/B : demander s-a et s-b
        else:
            render(s, TRACKS[s])
