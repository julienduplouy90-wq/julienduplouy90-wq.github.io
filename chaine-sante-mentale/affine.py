"""Un mot dont le début tombe avant un vrai blanc commence en fait après ce blanc. python affine.py expl-partie1 …"""
import json, subprocess, sys, numpy as np
for n in sys.argv[1:]:
    p = f"src/data/{n}.vo.json"; v = json.load(open(p, encoding="utf-8"))
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"public/vo-{n}.mp3", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    m = len(x) // 160; on = 20 * np.log10(np.sqrt((x[:m * 160].reshape(m, 160) ** 2).mean(1)) + 1e-7) > -42
    c = 0; W = [w for s in v["sentences"] for w in s["words"]]
    for i, w in enumerate(W):
        a, b = int(w["start"] * 100), int(w["end"] * 100); k = np.flatnonzero(on[a:b])
        if len(k) < 2: continue
        d = np.diff(k); j = int(d.argmax())
        if d[j] >= 20 and k[j] - k[0] <= 25 and b - a - k[j + 1] >= 6:
            if i: W[i - 1]["end"] = max(W[i - 1]["end"], round((a + k[j]) / 100, 3))
            w["start"] = round((a + k[j + 1]) / 100, 3); c += 1
    for s in v["sentences"]: s["start"], s["end"] = s["words"][0]["start"], s["words"][-1]["end"]
    json.dump(v, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print(n, c, "mots recalés")
