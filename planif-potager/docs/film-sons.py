"""Prépare les sons du film (simulation/sons/) à partir des enregistrements de Freesound, tous CC0 (docs/SOURCES.md).
python3 docs/film-sons.py <dossier des mp3 nommés par leur numéro> <dossier de sortie>   (demande ffmpeg et numpy)"""
import subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
E, S = sys.argv[1:3]
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
# Les ambiances : 22 s en boucle, la fin fondue dans le début. nom : (numéro, début, filtre)
FONDS = {"jardin": (852010, 14, "highpass=f=120"), "ete": (815552, 2, "highpass=f=120"), "rafale": (565140, 4, "highpass=f=70"), "pluie": (671244, 3, "highpass=f=150")}
# Les gestes : un vrai passage, coupé là où le geste commence. nom : (numéro, début, durée, fondu de sortie, filtre)
NET = "afftdn=nr=12:nf=-50,"
GESTES = {
    "merle1": (725332, 0.9, 2.6, 0.5, "highpass=f=900"), "merle2": (725332, 6.9, 2.5, 0.5, "highpass=f=900"), "merle3": (725332, 12.0, 3.3, 0.6, "highpass=f=900"),
    "creuse": (696531, 4.0, 3.6, 0.5, "highpass=f=70"), "arrose": (532890, 2.6, 3.4, 0.9, "highpass=f=120"), "feuillage": (637547, 36.6, 3.2, 0.9, NET + "highpass=f=150"), "abeille": (588533, 22.1, 2.5, 0.7, "highpass=f=90"),
    "neige": (614137, 1.2, 2.3, 0.4, "highpass=f=80"), "feuilles": (832025, 0.1, 2.4, 0.5, NET + "highpass=f=120"), "rateau": (708194, 7.9, 2.4, 0.5, NET + "highpass=f=120"), "noix": (466323, 5.6, 2.4, 0.6, "highpass=f=70"),
}
# Les prises : le même geste refait plusieurs fois, pour ne jamais entendre deux fois le même son. nom : (numéro, durée, instants de l'attaque dans l'enregistrement)
# Rangées bout à bout dans un seul fichier, une tous les (durée + 0,15 s), l'attaque à 0,02 s : simulation/son.js (PRISES) compte là-dessus.
PRISES = {
    "carte": (466796, 0.28, [4.325, 6.095, 8.73, 10.385, 12.775, 13.94, 15.76]), "page": (641757, 0.5, [4.375, 9.945, 13.67, 17.565, 18.205]), "doigt": (704862, 0.15, [3.16, 3.48, 3.995, 4.48, 4.75, 7.795, 9.525, 10.405]),
    "planche": (537755, 0.32, [2.225, 5.19, 6.37, 7.34, 8.205, 9.005, 10.385, 11.825, 12.65, 14.385]), "beche": (703165, 0.7, [0.985, 5.15, 6.05, 7.08]), "terre": (696531, 0.4, [0.085, 1.13, 2.095, 4.99, 6.07, 13.055, 14.18, 15.16, 17.445]),
    "feuille": (853612, 0.45, [3.88, 8.605, 10.845, 14.48, 16.57, 17.535, 18.525]), "panier": (846928, 0.4, [0.965, 1.895, 2.9, 3.91, 5.005, 5.92, 7.12, 9.03, 10.15]), "casse": (764585, 0.25, [0.67, 3.42, 4.965, 6.425, 8.615]),
    "arrache": (364697, 0.4, [0.635, 1.13, 2.19, 2.53]), "coupe": (699492, 0.6, [0.02]), "crayon": (650994, 0.35, [6.94, 9.75, 16.785, 22.66, 23.185, 29.02]), "glisse": (453425, 0.55, [0.1, 1.74, 3.145, 4.17]),
    "pieces": (766410, 0.9, [0.085]), "portillon": (322192, 0.8, [3.75]), "serre": (520884, 0.5, [4.27, 11.7, 27.72]),
}
def fond(x):
    n, (i, t, f) = x; L, X = 22, 2
    # la pluie est enregistrée au téléphone, d'un seul côté : deux passages, un par oreille
    src = f"[0:a]{f},asplit[a][b];[a]atrim={t}:{t+L+X},asetpts=PTS-STARTPTS,pan=mono|c0=c0[g];[b]atrim={t+9}:{t+9+L+X},asetpts=PTS-STARTPTS,pan=mono|c0=c0[d];[g][d]join=inputs=2:channel_layout=stereo[s]" if n == "pluie" else f"[0:a]{f},atrim={t}:{t+L+X},asetpts=PTS-STARTPTS[s]"
    ff("-i", f"{E}/{i}.mp3", "-filter_complex", f"{src};[s]asplit=3[p][q][r];[p]atrim=0:{X},asetpts=PTS-STARTPTS[p];[r]atrim={L}:{L+X},asetpts=PTS-STARTPTS[r];[q]atrim={X}:{L},asetpts=PTS-STARTPTS[q];[r][p]acrossfade=d={X}:c1=qsin:c2=qsin[j];[j][q]concat=n=2:v=0:a=1,loudnorm=I=-23:TP=-4:LRA=7,aresample=44100", "-ac", "2", "-b:a", "96k", f"{S}/{n}.mp3")
def geste(x):
    n, (i, t, d, o, f) = x; tete = f"{E}/{i}.mp3"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-ss", str(t), "-t", str(d), "-i", tete, "-af", f + ",volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    c = float(r.split("max_volume: ")[1].split(" dB")[0]) # tous au même sommet : le film règle ensuite chaque force
    ff("-ss", str(t), "-t", str(d), "-i", tete, "-af", f"{f},volume={-3 - c}dB,afade=t=in:d={0.4 if n in ('arrose', 'abeille', 'feuillage') else 0.02},afade=t=out:st={d - o}:d={o}:curve=qsin,aresample=44100", "-ac", "2", "-b:a", "128k", f"{S}/{n}.mp3")
def prises(x):
    n, (i, d, T) = x; R = 44100; pas = int((d + 0.15) * R); M = np.zeros((pas * len(T), 2), np.float32)
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{E}/{i}.mp3", "-af", "highpass=f=80", "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True).stdout; a = np.frombuffer(b, np.float32).reshape(-1, 2)
    for k, t in enumerate(T):
        o = max(0, int((t - 0.03) * R)); z = a[o:o + int(0.27 * R)]; h = R // 500; e = np.sqrt((z[:len(z) // h * h] ** 2).mean(1).reshape(-1, h).mean(1)); t = o / R + int(np.argmax(e > e.max() * 0.35)) / 500 # le choc exact, à deux millièmes près
        v = a[max(0, int((t - 0.02) * R)):][:int((d + 0.02) * R)].copy(); f = int(0.012 * R); v[:f] *= np.linspace(0, 1, f)[:, None]; f = int(d * 0.45 * R); v[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
        c = v[int(0.02 * R):int(0.16 * R)]; v *= min(0.1 / max(1e-5, np.sqrt((c ** 2).mean())), 0.7 / max(1e-5, np.abs(v).max())); M[k * pas:k * pas + len(v)] = v # même force ressentie d'une prise à l'autre
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-b:a", "128k", f"{S}/{n}.mp3"], input=M.tobytes(), check=True)
with ThreadPoolExecutor(3) as p:
    for faire, quoi in ((fond, FONDS), (geste, GESTES), (prises, PRISES)): list(p.map(faire, quoi.items()))
