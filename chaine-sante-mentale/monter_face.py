# Monte un Short face caméra : garde les bonnes prises, coupe le reste, passe le HDR de l'iPhone en couleurs normales,
# règle la voix et écrit le calage des mots. Usage : python monter_face.py <config.json> <video.MOV> <mots.json>
# Sorties : public/face-<slug>.mp4, public/vo-face-<slug>.mp3 (jamais dans le dépôt public) et src/data/face-<slug>.vo.json
import json, subprocess, sys
cfg = json.load(open(sys.argv[1], encoding="utf-8")); src = sys.argv[2]; mots = json.load(open(sys.argv[3], encoding="utf-8"))
slug = cfg["slug"]; GAP = 0.06
cuts, sents, t = [], [], 0.0
for s in cfg["phrases"]:
    words, t0 = [], t
    for a, b in s["prises"]:
        a = round(a * 30) / 30; b = round(b * 30) / 30
        for w, x, y in mots:
            if w.startswith('toi') and words and words[-1]['word'] == 'abonne': w = '-' + w
            if a - 0.12 <= (x + y) / 2 <= b:
                W = [max(t, t + x - a), min(t + b - a, t + y - a)]
                if words and w[0] in "'-’": words[-1]["word"] += w; words[-1]["end"] = round(W[1], 3)
                else: words.append(dict(word=w, start=round(W[0], 3), end=round(W[1], 3)))
        cuts.append((a, b)); t += b - a
    for i, w in s.get("corrige", {}).items(): words[int(i)]["word"] = w
    for w in words: w["word"] = w["word"].strip(" .,;:!?")
    sents.append(dict(text=s["texte"], start=round(t0, 3), end=round(t, 3), words=words))
    for w in words: assert w["word"] in s["texte"], (w["word"], s["texte"])
json.dump(dict(duration=round(t, 3), sentences=sents), open(f"src/data/face-{slug}.vo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = len(cuts); f = []
for i, (a, b) in enumerate(cuts):
    d = b - a
    f.append(f"[{i}:v]trim=duration={d:.4f},setpts=PTS-STARTPTS,fps=30,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0:peak=5,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=contrast=1.06:saturation=1.05[v{i}]")
    f.append(f"[{i}:a]atrim=duration={d:.4f},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.012,afade=t=out:st={d-0.02:.4f}:d=0.02[a{i}]")
f.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][c]")
f.append("[c]highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000[a]")
cmd = ["ffmpeg", "-v", "error", "-y"]
for a, b in cuts: cmd += ["-ss", f"{a:.4f}", "-t", f"{b-a+0.1:.4f}", "-i", src]
cmd += ["-filter_complex", ";".join(f), "-map", "[v]", "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-g", "15", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", f"public/face-{slug}.mp4", "-map", "[a]", "-b:a", "256k", f"public/vo-face-{slug}.mp3"]
subprocess.run(cmd, check=True); print(slug, round(t, 2), "s,", n, "prises")
