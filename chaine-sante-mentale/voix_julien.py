"""Monte la voix enregistrée : garde les bonnes prises, coupe reprises, bruits et longs blancs, puis cale les mots.
python voix_julien.py <brut.wav> <montage.json> <partie> [prefixe]
montage.json : { "<partie>": { "coupes": [[debut, fin, pause_apres], …] (secondes dans le brut), "texte": ["phrase 1", …] } }
Écrit public/vo-<prefixe>-<partie>.mp3 et src/data/<prefixe>-<partie>.vo.json. L'enregistrement brut reste hors du dépôt."""
import json, subprocess, sys, os, tempfile, wave, re, unicodedata, difflib
import numpy as np

def lire(p, sr):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def energie(x, sr):
    h = sr // 100; n = len(x) // h
    return 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-7)
def norm(s):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())

SEUIL, MAXI = -45.0, 0.62   # sous SEUIL dB = blanc ; un blanc plus long que MAXI est ramené à MAXI

def monter(brut, coupes, sr=48000):
    out = []
    for a, b, pause in coupes:
        x = brut[int(a * sr):int(b * sr)]
        v = energie(x, sr) > SEUIL
        on = np.flatnonzero(v)
        i0, i1 = max(0, on[0] - 7), min(len(v), on[-1] + 16)
        x, v = x[i0 * sr // 100:i1 * sr // 100].copy(), v[i0:i1]
        bouts, i = [], 0
        while i < len(v):                      # resserre les blancs trop longs à l'intérieur
            j = i
            while j < len(v) and v[j] == v[i]: j += 1
            if not v[i] and i > 0 and j < len(v) and (j - i) / 100 > MAXI:
                g = int(MAXI * 50)
                bouts += [(i, i + g), (j - g, j)]
            else: bouts.append((i, j))
            i = j
        f = int(0.008 * sr); morceaux = []
        for i, j in bouts:
            m = x[i * sr // 100:j * sr // 100]
            if morceaux and i != prec:         # raccord fondu de 8 ms
                r = np.linspace(0, 1, f); m = m.copy()
                m[:f] = m[:f] * r + morceaux[-1][-f:] * (1 - r); morceaux[-1] = morceaux[-1][:-f]
            morceaux.append(m); prec = j
        x = np.concatenate(morceaux); r = np.linspace(0, 1, f)
        x[:f] *= r; x[-f:] *= r[::-1]
        out += [x, np.zeros(int(pause * sr), np.float32)]
    return np.concatenate(out[:-1])

def caler(wav16, texte):
    from faster_whisper import WhisperModel
    m = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=4)
    seg, _ = m.transcribe(wav16, language="fr", beam_size=5, temperature=0, word_timestamps=True, condition_on_previous_text=False)
    W = []
    for s in seg:
        for z in s.words:
            w = z.word
            if W and not w.startswith(" "): W[-1][0] += w; W[-1][2] = z.end     # « l » + « 'envie »
            else: W.append([w.strip(), z.start, z.end])
    W = [w for w in W if norm(w[0])]
    db = energie(wav16, 16000); D = len(wav16) / 16000
    mots = [(k, re.sub(r"[.,?!…:;«»]", "", w)) for k, s in enumerate(texte) for w in s.split() if norm(w)]
    A, B = [norm(w) for _, w in mots], [norm(w[0]) for w in W]
    T = [None] * len(mots)
    for tag, i0, i1, j0, j1 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == "equal":
            for d in range(i1 - i0): T[i0 + d] = [W[j0 + d][1], W[j0 + d][2]]
        else:
            print("  écart :", " ".join(w for _, w in mots[i0:i1]) or "∅", "| entendu :", " ".join(w[0] for w in W[j0:j1]) or "∅", "| vers", round(W[min(j0, len(W) - 1)][1], 2))
            if i1 > i0 and j1 > j0:
                a, b = W[j0][1], W[j1 - 1][2]; n = i1 - i0
                for d in range(n): T[i0 + d] = [a + (b - a) * d / n, a + (b - a) * (d + 1) / n]
    for i, t in enumerate(T):
        if t is None: a = T[i - 1][1] if i else 0; T[i] = [a, a + 0.12]
    for i, t in enumerate(T):                  # le début d'un mot ne tombe jamais dans un blanc
        k = int(t[0] * 100)
        while k < int(t[1] * 100) - 5 and k < len(db) and db[k] < SEUIL: k += 1
        t[0] = k / 100
        if i and t[0] < T[i - 1][0] + 0.03: t[0] = T[i - 1][0] + 0.03
        t[1] = max(t[1], t[0] + 0.05)
    S = []
    for k, s in enumerate(texte):
        ws = [{"word": w, "start": round(T[i][0], 3), "end": round(min(T[i][1], T[i + 1][0] if i + 1 < len(T) else D), 3)} for i, (q, w) in enumerate(mots) if q == k]
        S.append({"text": s, "start": ws[0]["start"], "end": ws[-1]["end"], "words": ws})
    return {"duration": round(D, 3), "sentences": S}

if __name__ == "__main__":
    src, mj, parties = sys.argv[1], json.load(open(sys.argv[2], encoding="utf-8")), sys.argv[3].split(",")
    pre = sys.argv[4] if len(sys.argv) > 4 else "expl"
    brut = lire(src, 48000)
    for p in parties:
        x = monter(brut, mj[p]["coupes"]); t = os.path.join(tempfile.gettempdir(), f"voix-{p}.wav")
        with wave.open(t, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
        mp3 = f"public/vo-{pre}-{p}.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", t, "-af", "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3500:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=160,loudnorm=I=-16:TP=-1.5:LRA=8", "-ar", "48000", "-b:a", "192k", mp3], check=True)
        vo = caler(lire(mp3, 16000), mj[p]["texte"])
        json.dump(vo, open(f"src/data/{pre}-{p}.vo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(p, vo["duration"], "s,", len(vo["sentences"]), "phrases", flush=True)
