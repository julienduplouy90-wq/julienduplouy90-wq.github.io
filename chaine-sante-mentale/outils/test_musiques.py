# Vérifie que chaque Short a sa propre musique. Usage : python outils/test_musiques.py
# 1) réglages : pas deux pistes avec la même mélodie, ni le même trio instrument + batterie + tempo proche ;
#    pour une piste de Short viral, la suite d'accords doit aussi être inédite, même transposée.
# 2) fichiers : aucun mp3 partagé par deux Shorts (A et B d'un même Short ont le même morceau, c'est voulu).
import collections, glob, itertools, re, sys
sys.path.insert(0, ".")
from music_gen import NOTE, TRACKS
VIRAL = {re.sub(r".*[\\/]|-a\.vo\.json$", "", f) for f in glob.glob("src/data/*-a.vo.json")}
def suite(c):
    r = [NOTE[x[:2] if x[1:2] in ("#", "b") else x[0]] for x in c]
    q = ["m" if re.match(r"[A-G][#b]?m(?!aj)", x) else "M" for x in c]
    return tuple(((n - r[0]) % 12, k) for n, k in zip(r, q))
bad = 0
for (a, x), (b, y) in itertools.combinations(TRACKS.items(), 2):
    why = []
    if x["arp"] == y["arp"]: why.append("même mélodie")
    if x["lead"] == y["lead"] and x["drums"] == y["drums"] and abs(x["bpm"] - y["bpm"]) < 6: why.append("instrument, batterie et tempo trop proches")
    if ({a, b} & VIRAL) and suite(x["chords"]) == suite(y["chords"]): why.append("même suite d'accords")
    for w in why: print("TROP PROCHE", a, b, ":", w); bad += a in VIRAL or b in VIRAL
use = collections.defaultdict(set)
for f in glob.glob("src/short/*.tsx"):
    for m in re.findall(r'musique-[\w-]+?\.mp3', open(f, encoding="utf-8").read()): use[re.sub(r"-[ab]\.mp3$", "", m)].add(re.split(r"[\\/]", f)[-1])
for m, fs in use.items():
    if len(fs) > 1: print("PARTAGÉE", m, sorted(fs))
print(len(TRACKS), "pistes,", bad, "problème(s) sur les nouveaux Shorts"); sys.exit(bool(bad))
