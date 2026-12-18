"""Voix off phrase par phrase, recollée avec des pauses courtes.
python vo_build.py vo/schizophrenie.txt public/vo-schizophrenie.mp3 [--voice V --rate R --gap 0.22]
Écrit src/data/<nom>.vo.json : phrases (start/end) + mots horodatés, pour caler les plans.
"""
import argparse, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser()
ap.add_argument("txt"); ap.add_argument("out")
ap.add_argument("--voice", default="fr-FR-VivienneMultilingualNeural")
ap.add_argument("--rate", default="+12%")
ap.add_argument("--gap", type=float, default=0.22)
a = ap.parse_args()
lines = [l.strip() for l in open(a.txt, encoding="utf-8") if l.strip()]
tmp = tempfile.mkdtemp()
sr = 24000
parts, data, t = [], [], 0.0
def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
for i, line in enumerate(lines):
    mp3 = f"{tmp}/{i}.mp3"
    subprocess.run([sys.executable, "tts.py", "--voice", a.voice, "--rate", a.rate, "--text", line, "--out", mp3], check=True, capture_output=True)
    words = json.load(open(mp3 + ".words.json"))
    # rogner le silence de tête/queue selon les mots
    s0 = max(0, words[0]["start"] - 0.04); s1 = min(dur(mp3), words[-1]["end"] + 0.12)
    wav = f"{tmp}/{i}.wav"
    subprocess.run(["ffmpeg","-y","-v","error","-i",mp3,"-ss",str(s0),"-to",str(s1),"-ar",str(sr),"-ac","1",wav], check=True)
    d = dur(wav)
    data.append({"text": line, "start": round(t,3), "end": round(t+d,3),
                 "words": [{"word": w["word"], "start": round(t + w["start"] - s0,3), "end": round(t + w["end"] - s0,3)} for w in words]})
    parts.append(wav); t += d
    if i < len(lines)-1:
        g = f"{tmp}/g{i}.wav"
        subprocess.run(["ffmpeg","-y","-v","error","-f","lavfi","-i",f"anullsrc=r={sr}:cl=mono","-t",str(a.gap),g], check=True)
        parts.append(g); t += a.gap
lst = f"{tmp}/list.txt"
open(lst,"w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",lst,"-af","loudnorm=I=-16:TP=-1.5","-ar","44100","-b:a","192k",a.out], check=True)
name = os.path.splitext(os.path.basename(a.txt))[0]
json.dump({"duration": round(t,3), "sentences": data}, open(f"src/data/{name}.vo.json","w",encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{a.out}: {t:.2f}s, {len(lines)} phrases")
for s in data: print(f"{s['start']:6.2f}-{s['end']:6.2f} {s['text']}")
