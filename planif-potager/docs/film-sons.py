"""Prépare les sons du film (simulation/sons/) à partir des enregistrements de Freesound, tous CC0 (docs/SOURCES.md).
python3 docs/film-sons.py <dossier des mp3 nommés par leur numéro> <dossier de sortie>   (demande ffmpeg et numpy)"""
import re, subprocess, sys
from pathlib import Path
import numpy as np
from concurrent.futures import ThreadPoolExecutor
E, S = sys.argv[1:3]; R = 44100
# Les ambiances : 20 s en boucle, la fin fondue dans le début. nom : (numéro, début, filtre)
FONDS = {"jardin": (852010, 14, "highpass=f=120"), "vent": (611197, 5, "highpass=f=60"), "pluie": (584268, 45, "highpass=f=150"), "grillons": (321124, 40, "highpass=f=200"), "marche": (734089, 28, "highpass=f=120")}
# Les bruits : celui de la chose qu'on voit, et rien d'autre. nom : (numéro, durée, instants de l'attaque dans l'enregistrement (ou couples numéro, instant), fondu d'entrée si le bruit n'a pas de choc net au début)
# Plusieurs prises quand le même geste revient. Rangées bout à bout, une tous les (durée + 0,15 s), l'attaque à 0,02 s : simulation/son.js (BRUITS) compte là-dessus.
BRUITS = {
    "eboulis": (655368, 1.5, [2.25]), "pousse": (637547, 1.6, [36.6], 0.2), "arbre": (637547, 1.0, [20.0], 0.06), "patates": (656727, 0.95, [6.79]), "saisie": (410427, 0.87, [16.0], 0.012),
    "ruban": (248042, 0.6, [0.1]), "clac": (767047, 0.3, [10.6]), "porte": (156001, 0.8, [2.96], 0.012), "cisaille": (390169, 1.2, [4.79]), "gravier": (505831, 0.95, [1.35]), "portillon": (322192, 0.8, [3.75]),
    "croque": (774782, 0.7, [1.75]), "vitre": (505829, 0.65, [13.52]), "eau": (0, 0.95, [(411438, 1.37), (451761, 15.47)]), "pelle": (0, 0.45, [(568846, 8.99), (558413, 9.15), (568846, 12.27), (707536, 2.5), (568846, 11.57), (558413, 13.51)]), "poule": (607245, 1.6, [0.1]),
    "neige": (432285, 3.4, [5.5]), "graines": (501064, 0.6, [2.37, 5.37, 1.01]), "casse": (0, 0.28, [(264480, 18.02), (264480, 15.62), (264480, 9.12), (264480, 4.42), (264480, 0.5)]),
    "coupe": (0, 0.65, [(390169, 2.13), (625652, 5.16), (390169, 4.82), (625652, 4.58), (390169, 7.46)]),
    "merle": (725332, 2.6, [0.9, 6.9, 12.0], 0.05), "coucou": (688844, 0.75, [32.25, 33.25]), "bourdon": (512663, 1.4, [0.8], 0.15), "corneille": (256485, 2.2, [18.9], 0.05),
    "pieces": (419469, 0.85, [0.2]), "toc": (553297, 0.75, [0.33]),
}
lire = lambda i, f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{E}/{i}.mp3", "-af", f, "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2)
def fond(x):
    n, (i, t, f) = x; L, X = 22, 2
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{E}/{i}.mp3", "-filter_complex", f"[0:a]{f},atrim={t}:{t+L+X},asetpts=PTS-STARTPTS,asplit=3[p][q][r];[p]atrim=0:{X},asetpts=PTS-STARTPTS[p];[r]atrim={L}:{L+X},asetpts=PTS-STARTPTS[r];[q]atrim={X}:{L},asetpts=PTS-STARTPTS[q];[r][p]acrossfade=d={X}:c1=qsin:c2=qsin[j];[j][q]concat=n=2:v=0:a=1,loudnorm=I=-23:TP=-4:LRA=7,aresample={R}", "-ac", "2", "-b:a", "96k", f"{S}/{n}.mp3"], check=True)
def bruit(x):
    n, (i, d, T, *doux) = x; pas = int((d + 0.15) * R); M = np.zeros((pas * len(T), 2), np.float32); h = R // 500; D = doux[0] if doux else 0
    for k, t in enumerate(T):
        j, t = t if isinstance(t, tuple) else (i, t); a = lire(j, "highpass=f=80")
        if not D: o = max(0, int((t - 0.06) * R)); z = a[o:o + int(0.3 * R)]; e = np.sqrt((z[:len(z) // h * h] ** 2).mean(1).reshape(-1, h).mean(1)); t = o / R + int(np.argmax(e > e.max() * 0.35)) / 500 # le choc exact, à deux millièmes près
        v = a[max(0, int((t - 0.02) * R)):][:int((d + 0.02) * R)].copy(); f = int((D or 0.012) * R); v[:f] *= np.linspace(0, 1, f)[:, None]; f = int(min(d * 0.45, 0.5) * R); v[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
        w = int(0.12 * R); c = np.concatenate([[0], np.cumsum((v ** 2).mean(1))]); fort = np.sqrt((c[w:] - c[:-w]).max() / w); v *= min(0.1 / max(1e-5, fort), 0.75 / max(1e-5, np.abs(v).max())); M[k * pas:k * pas + len(v)] = v # même force ressentie partout, le film règle ensuite
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-b:a", "128k", f"{S}/{n}.mp3"], input=M.tobytes(), check=True)
with ThreadPoolExecutor(3) as p:
    for faire, quoi in ((fond, FONDS), (bruit, BRUITS)): list(p.map(faire, quoi.items()))
# garde-fou : le film se tait sans rien dire quand un bruit manque ; ici, on le dit
J = (Path(__file__).parent.parent / "simulation/son.js").read_text("utf8"); J = J[J.index("const BRUITS"):J.index("};", J.index("const BRUITS"))]
A = {n: (int(c), float(d)) for n, c, d in re.findall(r"(\w+): \[(\d+), ([\d.]+)\]", J)}; Z = {n: (len(x[2]), float(x[1])) for n, x in BRUITS.items()}
print("recette et son.js d'accord :", len(Z), "bruits") if A == Z else sys.exit(f"recette et son.js pas d'accord : {set(A.items()) ^ set(Z.items())}")
