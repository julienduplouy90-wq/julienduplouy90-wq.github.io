"""Voix off phrase par phrase, recollée avec des pauses courtes.
python vo_build.py vo/schizophrenie.txt public/vo-schizophrenie.mp3 [--voice V --rate R --gap 0.22]
Short « viral » (hooks A/B) : le .txt commence par deux lignes « A: … » et « B: … ».
python vo_build.py vo/question.txt public/vo-question-a.mp3 --hook A   -> src/data/question-a.vo.json (pause 0,12 s, durée cible 22–30 s)
Une ligne peut finir par « | 1.3 » : pause de 1,3 s après cette phrase (au lieu de --gap).
Écrit src/data/<nom>.vo.json : phrases (start/end) + mots horodatés, pour caler les plans.
"""
import argparse, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser()
ap.add_argument("txt"); ap.add_argument("out")
ap.add_argument("--voice", default="fr-FR-VivienneMultilingualNeural")
ap.add_argument("--rate", default="+12%")
ap.add_argument("--gap", type=float)
ap.add_argument("--hook", choices=["A", "B"])
a = ap.parse_args()
if a.gap is None:
    a.gap = 0.12 if a.hook else 0.22
lines = [l.strip() for l in open(a.txt, encoding="utf-8") if l.strip()]
hooks = {l[0]: l[2:].strip() for l in lines if l[:2] in ("A:", "B:")}
if hooks:
    if not a.hook:
        sys.exit("Ce script a deux hooks : ajoute --hook A ou --hook B.")
    lines = [hooks[a.hook]] + [l for l in lines if l[:2] not in ("A:", "B:")]
elif a.hook:
    sys.exit("Ce script n'a pas de lignes « A: » et « B: ».")
# Réplique d'un personnage : la ligne commence par « [clara] », « [malik] »… (voix, vitesse, hauteur propres).
CAST = {"clara": ("fr-FR-DeniseNeural", "-4%", "-2Hz"), "malik": ("fr-FR-HenriNeural", "+0%", "+0Hz"),
        "anne": ("fr-CH-ArianeNeural", "-2%", "+0Hz"), "mere": ("fr-BE-CharlineNeural", "+2%", "+0Hz"),
        "collegue": ("fr-FR-RemyMultilingualNeural", "+4%", "+0Hz"), "voisine": ("fr-FR-YvetteNeural", "+6%", "+4Hz"),
        "sarah": ("fr-FR-YvetteNeural", "+0%", "+0Hz"), "oncle": ("fr-FR-YvesNeural", "+4%", "+0Hz")}
import re
who = []
for k, l in enumerate(lines):
    m = re.match(r"^\[(\w+)\]\s*", l)
    who.append(m.group(1) if m else None)
    if m: lines[k] = l[m.end():]
gaps = []
for k, l in enumerate(lines):
    head, sep, tail = l.rpartition(" | ")
    if sep: lines[k] = head.strip()
    gaps.append(float(tail) if sep else a.gap)
tmp = tempfile.mkdtemp()
sr = 24000
parts, data, t = [], [], 0.0
def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
for i, line in enumerate(lines):
    mp3 = f"{tmp}/{i}.mp3"
    v, r, pi = CAST[who[i]] if who[i] else (a.voice, a.rate, "+0Hz")
    subprocess.run([sys.executable, "tts.py", "--voice", v, f"--rate={r}", f"--pitch={pi}", "--text", line, "--out", mp3], check=True, capture_output=True)
    words = json.load(open(mp3 + ".words.json", encoding="utf-8"))
    # rogner le silence de tête/queue selon les mots
    s0 = max(0, words[0]["start"] - 0.04); s1 = min(dur(mp3), words[-1]["end"] + 0.12)
    wav = f"{tmp}/{i}.wav"
    subprocess.run(["ffmpeg","-y","-v","error","-i",mp3,"-ss",str(s0),"-to",str(s1),"-ar",str(sr),"-ac","1",wav], check=True)
    d = dur(wav)
    data.append({"who": who[i], "text": line, "start": round(t,3), "end": round(t+d,3),
                 "words": [{"word": w["word"], "start": round(t + w["start"] - s0,3), "end": round(t + w["end"] - s0,3)} for w in words]})
    parts.append(wav); t += d
    if i < len(lines)-1:
        g = f"{tmp}/g{i}.wav"
        subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i",f"anullsrc=r={sr}:cl=mono","-t",str(gaps[i]),g], check=True)
        parts.append(g); t += gaps[i]
lst = f"{tmp}/list.txt"
open(lst,"w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",lst,"-af","loudnorm=I=-16:TP=-1.5","-ar","44100","-b:a","192k",a.out], check=True)
name = os.path.splitext(os.path.basename(a.txt))[0] + (f"-{a.hook.lower()}" if a.hook else "")
json.dump({"duration": round(t,3), "sentences": data}, open(f"src/data/{name}.vo.json","w",encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{a.out}: {t:.2f}s, {len(lines)} phrases")
if a.hook and not 22 <= t + 0.3 <= 30:
    print(f"⚠ durée hors cible : {t + 0.3:.1f}s (22 à 30 s)")
if a.hook and len(lines[0].split()) > 14:
    print("⚠ hook trop long (12 mots max)")
for s in data: print(f"{s['start']:6.2f}-{s['end']:6.2f} {s['text']}")
