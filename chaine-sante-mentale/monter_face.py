# Monte un Short face caméra : garde les bonnes prises, coupe le reste, passe le HDR de l'iPhone en couleurs normales,
# règle la voix et écrit le calage des mots. Usage : python monter_face.py <config.json> <video.MOV> <mots.json>
# Sorties : public/face-<slug>.mp4, public/vo-face-<slug>.mp3 (jamais dans le dépôt public) et src/data/face-<slug>.vo.json
import json, subprocess, sys
cfg = json.load(open(sys.argv[1], encoding="utf-8")); src = sys.argv[2]; mots = json.load(open(sys.argv[3], encoding="utf-8"))
slug = cfg["slug"]; GAP = 0.06
import difflib, unicodedata
norm = lambda w: "".join(c for c in unicodedata.normalize("NFD", w.lower()) if c.isalnum())
def caler(texte, dits, t0, t1):
    """Donne un début et une fin à chaque mot du texte, d'après les mots entendus (comparaison lettre à lettre)."""
    H, T = "", []
    for w, x, y in dits:
        n = norm(w)
        for i, c in enumerate(n): H += c; T.append((x + (y - x) * i / len(n), x + (y - x) * (i + 1) / len(n)))
    mots = [m.strip(" .,;:!?«»") for m in texte.split()]; mots = [m for m in mots if m]
    toks = []
    for m in mots:
        if m == "%": toks[-1] += " %"
        else: toks.append(m)
    J = "".join(norm(m) for m in toks); pos = {}
    for i, j, k in difflib.SequenceMatcher(None, J, H, autojunk=False).get_matching_blocks():
        for q in range(k): pos[i + q] = T[j + q]
    out, c = [], 0
    for m in toks:
        r = [pos[i] for i in range(c, c + len(norm(m))) if i in pos]; c += len(norm(m))
        out.append([m, r[0][0] if r else None, r[-1][1] if r else None])
    for i, o in enumerate(out):
        if o[1] is None:
            o[1] = out[i - 1][2] if i else t0
            o[2] = next((q[1] for q in out[i + 1:] if q[1] is not None), t1)
    p = t0
    for o in out: o[1] = max(p, min(o[1], t1 - 0.05)); o[2] = max(o[1] + 0.03, min(o[2], t1)); p = o[1]
    return [dict(word=m, start=round(x, 3), end=round(y, 3)) for m, x, y in out]
cuts, sents, coupes, t = [], [], [], 0.0
for s in cfg["phrases"]:
    dits, t0 = [], t
    for k, (a, b) in enumerate(s["prises"]):
        a = round(a * 30) / 30; b = round(b * 30) / 30
        if k: coupes.append(round(t, 3))
        dits += [(w, max(t, t + x - a), min(t + b - a, t + y - a)) for w, x, y in mots if a - 0.12 <= (x + y) / 2 <= b]
        cuts.append((a, b)); t += b - a
    sents.append(dict(text=s["texte"], start=round(t0, 3), end=round(t, 3), words=caler(s["texte"], dits, t0, t)))
json.dump(dict(duration=round(t, 3), sentences=sents, coupes=coupes), open(f"src/data/face-{slug}.vo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if "--mots" in sys.argv: sys.exit()
n = len(cuts); f = []
for i, (a, b) in enumerate(cuts):
    d = b - a
    f.append(f"[{i}:v]trim=duration={d:.4f},setpts=PTS-STARTPTS,fps=30,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0:peak=5,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=contrast=1.06:saturation=1.05[v{i}]")
    f.append(f"[{i}:a]atrim=duration={d:.4f},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.012,afade=t=out:st={d-0.02:.4f}:d=0.02[a{i}]")
f.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][c]")
f.append("[c]highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000[a]")
cmd = ["ffmpeg", "-v", "error", "-y", "-threads", "2"]
for a, b in cuts: cmd += ["-ss", f"{a:.4f}", "-t", f"{b-a+0.1:.4f}", "-i", src]
cmd += ["-filter_complex", ";".join(f), "-map", "[v]", "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-g", "15", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", f"public/face-{slug}.mp4", "-map", "[a]", "-b:a", "256k", f"public/vo-face-{slug}.mp3"]
subprocess.run(cmd, check=True); print(slug, round(t, 2), "s,", n, "prises")
