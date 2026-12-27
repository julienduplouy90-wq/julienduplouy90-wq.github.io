"""Prépare les sons du film (simulation/sons/) à partir des enregistrements de Freesound, tous CC0 (docs/SOURCES.md).
python3 -I docs/film-sons.py <dossier des mp3 nommés par leur numéro> <dossier de sortie>   (demande ffmpeg)"""
import subprocess, sys
from concurrent.futures import ThreadPoolExecutor
E, S = sys.argv[1:3]
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
# Les ambiances : 22 s en boucle, la fin fondue dans le début. nom : (numéro, début, filtre)
FONDS = {"jardin": (852010, 14, "highpass=f=120"), "ete": (815552, 2, "highpass=f=120"), "rafale": (565140, 4, "highpass=f=70"), "pluie": (671244, 3, "highpass=f=150")}
# Les gestes : un vrai passage, coupé là où le geste commence. nom : (numéro, début, durée, fondu de sortie, filtre)
NET = "afftdn=nr=12:nf=-50,"
GESTES = {
    "merle1": (725332, 0.9, 2.6, 0.5, "highpass=f=900"), "merle2": (725332, 6.9, 2.5, 0.5, "highpass=f=900"), "merle3": (725332, 12.0, 3.3, 0.6, "highpass=f=900"),
    "beche1": (703165, 1.9, 1.35, 0.35, "highpass=f=70"), "beche2": (703165, 4.85, 1.4, 0.35, "highpass=f=70"), "creuse": (696531, 4.0, 3.6, 0.5, "highpass=f=70"),
    "arrose": (532890, 2.6, 3.4, 0.9, "highpass=f=120"), "feuillage": (637547, 36.6, 3.2, 0.9, NET + "highpass=f=150"), "cueille": (699492, 0, 0.75, 0.25, "highpass=f=120"),
    "panier1": (846928, 0.7, 0.72, 0.2, "highpass=f=70"), "panier2": (846928, 3.0, 0.72, 0.2, "highpass=f=70"), "abeille": (588533, 22.1, 2.5, 0.7, "highpass=f=90"),
    "neige": (614137, 1.2, 2.3, 0.4, "highpass=f=80"), "feuilles": (832025, 0.1, 2.4, 0.5, NET + "highpass=f=120"), "rateau": (708194, 7.9, 2.4, 0.5, NET + "highpass=f=120"), "crayon": (650994, 0.1, 1.8, 0.3, NET + "highpass=f=250"),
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
with ThreadPoolExecutor(3) as p: list(p.map(fond, FONDS.items())); list(p.map(geste, GESTES.items()))
