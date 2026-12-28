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
    "arbre": (637547, 1.0, [20.0], 0.06), "patates": (656727, 0.95, [6.79]), "saisie": (410427, 0.87, [16.0], 0.012),
    "ruban": (248042, 0.6, [0.1]), "porte": (156001, 0.8, [2.96], 0.012), "cisaille": (390169, 1.2, [4.79]), "gravier": (505831, 0.95, [1.35]), "portillon": (322192, 0.8, [3.75]),
    "croque": (774782, 0.7, [1.75]), "vitre": (505829, 0.65, [13.52]), "eau": (0, 0.95, [(411438, 1.37), (451761, 15.47)]), "pelle": (0, 0.45, [(568846, 8.99), (558413, 9.15), (568846, 12.27), (707536, 2.5), (568846, 11.57), (558413, 13.51)]), "poule": (607245, 1.6, [0.1]),
    "neige": (432285, 3.4, [5.5]), "graines": (501064, 0.6, [2.37, 5.37, 1.01]), "casse": (0, 0.28, [(264480, 18.02), (264480, 15.62), (264480, 9.12), (264480, 4.42), (264480, 0.5)]),
    "coupe": (0, 0.65, [(390169, 2.13), (625652, 5.16), (390169, 4.82), (625652, 4.58), (390169, 7.46)]),
    "merle": (725332, 2.6, [0.9, 6.9, 12.0], 0.05), "coucou": (688844, 0.75, [32.25, 33.25]), "bourdon": (512663, 1.4, [0.8], 0.15), "corneille": (256485, 2.2, [18.9], 0.05),
    "pieces": (419469, 0.85, [0.2]), "toc": (553297, 0.75, [0.33]), "affole": (232495, 1.1, [6.0]),
    "voix": ("voix", 2.0, [1.0, 4.0, 7.0, 10.0, 13.0], 0.012), # la seule qui n'est pas un enregistrement : docs/film-voix.py la fabrique, et le film l'écrit (« Voix de synthèse »)
}
# Les grands moments (l'ouverture, la plongée) : plusieurs vrais enregistrements joués ensemble, comme au cinéma. nom : (durée, [couches])
# couche : numéro, pris à, posé à, durée, force, puis au besoin : monte (force de départ, la montée s'accélère), vite (vitesse au départ, à l'arrivée), envers (joué à l'envers : il aspire vers le choc), fin (fondu de sortie)
GRANDS = {
    "craque": (1.07, [dict(n=869103, a=2.65, t=0.0, d=0.5, v=0.6), dict(n=712918, a=0.15, t=0.0, d=1.07, v=0.75, monte=0.2), dict(n=139952, a=0.22, t=0.0, d=1.07, v=0.9, monte=0.2), dict(n=655368, a=2.25, t=0.3, d=0.77, v=0.5, monte=0.25), dict(n=840628, a=0.62, t=0.47, d=0.6, v=0.6, monte=0.02, envers=1)]),
    "maison": (2.0, [dict(n=840628, a=0.6, t=0.0, d=2.0, v=1.0, fin=1.2), dict(n=869103, a=6.92, t=0.0, d=0.9, v=1.0, fin=0.4), dict(n=522098, a=0.05, t=0.0, d=0.6, v=0.7, fin=0.3), dict(n=139952, a=1.29, t=0.0, d=1.0, v=0.4, fin=0.7), dict(n=691986, a=1.42, t=0.2, d=0.7, v=0.3, fin=0.4), dict(n=655368, a=2.6, t=0.3, d=1.2, v=0.22, fin=0.9)]),
    "jaillit": (1.3, [dict(n=637547, a=36.6, t=0.0, d=1.3, v=1.0, monte=0.25), dict(n=637547, a=20.0, t=0.0, d=1.3, v=0.6, monte=0.2)]),
    "arret": (0.5, [dict(n=584891, a=3.86, t=0.0, d=0.5, v=1.0, fin=0.35), dict(n=669719, a=4.55, t=0.0, d=0.4, v=0.6, fin=0.3)]),
    "pique": (1.5, [dict(n=721250, a=1.7, t=0.0, d=1.5, v=1.0, monte=0.12, vite=(0.75, 1.6)), dict(n=182837, a=3.0, t=0.0, d=1.5, v=0.6, monte=0.3, vite=(0.8, 1.5)), dict(n=611197, a=6.0, t=0.0, d=1.5, v=0.5, monte=0.4), dict(n=338089, a=0.7, t=0.75, d=0.75, v=0.6, monte=0.02, envers=1)]),
    # On parle à son jardin : chaque chose tombe du ciel.
    "pose": (1.3, [dict(n=372877, a=0.05, t=0.0, d=1.2, v=1.0, fin=0.8), dict(n=584891, a=3.86, t=0.0, d=0.7, v=0.6, fin=0.5), dict(n=104347, a=1.0, t=0.03, d=1.2, v=0.45, fin=0.9)]),
    "tronc": (0.9, [dict(n=504626, a=0.4, t=0.0, d=0.6, v=1.0, fin=0.4), dict(n=457531, a=2.93, t=0.0, d=0.6, v=0.7, fin=0.4), dict(n=637547, a=20.0, t=0.02, d=0.88, v=0.5, fin=0.5)]),
    "planches": (1.1, [dict(n=577455, a=0.1, t=0.0, d=1.1, v=1.0, fin=0.6), dict(n=596484, a=0.7, t=0.02, d=1.0, v=0.7, fin=0.5), dict(n=584891, a=3.86, t=0.0, d=0.6, v=0.5, fin=0.45)]),
    "plouf": (1.3, [dict(n=666549, a=0.0, t=0.0, d=1.3, v=1.0, fin=0.9), dict(n=378262, a=1.15, t=0.0, d=1.3, v=0.8, fin=0.8)]),
    "atterrit": (1.1, [dict(n=584891, a=3.86, t=0.0, d=0.9, v=0.9, fin=0.6), dict(n=457531, a=2.93, t=0.0, d=0.8, v=1.0, fin=0.5), dict(n=338089, a=0.69, t=0.0, d=1.1, v=0.8, fin=0.8), dict(n=396813, a=20.88, t=0.0, d=0.5, v=0.9, fin=0.35), dict(n=494071, a=4.59, t=0.0, d=0.9, v=0.35, fin=0.6)]),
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
def grand(x):
    n, (d, C) = x; M = np.zeros((int((d + 0.04) * R), 2), np.float32)
    for c in C:
        a = lire(c["n"], "highpass=f=40"); k = int(c["d"] * R); u = np.linspace(0, 1, k); o = c["a"]
        if not {"monte", "envers"} & set(c): o = max(0.06, o); z = a[int((o - 0.06) * R):int((o + 0.24) * R)]; h = R // 500; e = np.sqrt((z[:len(z) // h * h] ** 2).mean(1).reshape(-1, h).mean(1)); o = o - 0.06 + int(np.argmax(e > e.max() * 0.35)) / 500 - 0.004 # le choc exact
        p = np.cumsum(np.interp(u, [0, 1], c.get("vite", (1, 1)))) + o * R; p = np.minimum(p, len(a) - 2); q = np.stack([np.interp(p, np.arange(len(a)), a[:, z]) for z in (0, 1)], 1) # une vitesse qui augmente : la chute s'accélère
        if c.get("envers"): q = q[::-1]
        w = R // 20; e = np.concatenate([[0], np.cumsum((q ** 2).mean(1))]); q = q / max(1e-5, np.sqrt((e[w:] - e[:-w]).max() / w)) * c["v"]
        if "monte" in c: q = q * (c["monte"] + (1 - c["monte"]) * u ** 2)[:, None]
        g = np.ones(k); m = int((0.02 if "monte" in c else 0.002) * R); g[:m] = np.linspace(0, 1, m); m = int(c.get("fin", 0.025) * R); g[-m:] *= np.linspace(1, 0, m) ** 1.5; o = int((0.02 + c["t"]) * R); q = (q * g[:, None])[:len(M) - o]; M[o:o + len(q)] += q
    M = np.tanh(M * 0.9); M *= 0.9 / np.abs(M).max()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-b:a", "160k", f"{S}/{n}.mp3"], input=M.astype(np.float32).tobytes(), check=True)
with ThreadPoolExecutor(3) as p:
    for faire, quoi in ((fond, FONDS), (bruit, BRUITS), (grand, GRANDS)): list(p.map(faire, quoi.items()))
# garde-fou : le film se tait sans rien dire quand un bruit manque ; ici, on le dit
J = (Path(__file__).parent.parent / "simulation/son.js").read_text("utf8"); J = J[J.index("const BRUITS"):J.index("};", J.index("const BRUITS"))]
A = {n: (int(c), float(d)) for n, c, d in re.findall(r"(\w+): \[(\d+), ([\d.]+)\]", J)}; Z = {n: (len(x[2]), float(x[1])) for n, x in BRUITS.items()} | {n: (1, float(x[0])) for n, x in GRANDS.items()}
print("recette et son.js d'accord :", len(Z), "bruits") if A == Z else sys.exit(f"recette et son.js pas d'accord : {set(A.items()) ^ set(Z.items())}")
