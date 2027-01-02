"""Fabrique les sons de Bâgh (gratuit, hors ligne) avec Piper et les voix persanes CC0 « ganji » et « reza_ibrahim ».
Pour chaque texte : plusieurs prises, notées par une transcription automatique (Whisper), la meilleure est gardée.
Usage : python sons.py <dossier des voix .onnx> <part> <nombre de parts> [ids...]
Un son faible se refait avec, par exemple : ESSAIS=12 LENTEUR=1.25 python sons.py voix 0 1 63 64
Dépendances : piper-tts, faster-whisper, numpy, et ffmpeg."""
import json, os, re, subprocess, sys, warnings, difflib
import numpy as np
warnings.filterwarnings("ignore")
from piper import PiperVoice, SynthesisConfig
from faster_whisper import WhisperModel

APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DOUBLES = {"sh": "ʃ", "ch": "tʃ", "kh": "x", "gh": "q1", "zh": "ʒ"}
VOY = {"a": "a", "â": "ɑ", "e": "e", "i": "i", "o": "o", "u": "uː"}
AUTRES = {"j": "dʒ", "y": "j", "g": "ɡ", "'": "ʔ"}
# Accent hors règle (la règle : dernière syllabe, ou préfixe mi-/ne-/na-/be- des verbes) : rang de la voyelle accentuée
ACCENT = {"azizam": 1, "delam": 0, "mersi": 0, "negarân": 2, "berenj": 1, "bekheyr": 1, "bale": 0, "khubam": 0, "khubi": 0, "junam": 0, "âre": 0,
          "dustet": 0, "baladam": 1, "lotfan": 0, "yavâshtar": 2, "khoshgeli": 1, "khoshhâlam": 1, "khoshbakhtam": 1, "esmet": 0, "dastet": 0,
          "bokhor": 0, "goshnate": 0, "sardete": 0, "hastam": 0, "khuban": 0, "khâbidam": 1, "dastetun": 0, "mâdarbozorgame": 2, "mâdarbozorget": 2, "dâdâshete": 1, "dâdâshame": 1, "mâmânam": 1, "mâmânet": 1, "baladi": 1}

def mot(w):
    pos = [i for i, c in enumerate(w) if c in VOY]
    if not pos: return w
    if w in ACCENT: st = pos[ACCENT[w]]
    elif len(pos) > 1 and re.match(r"(nemi|mi|na|be)[^aâeiou]", w): st = pos[0]
    else: st = pos[-1]
    out, i = "", 0
    while i < len(w):
        if w[i:i+2] in DOUBLES: out += DOUBLES[w[i:i+2]]; i += 2; continue
        c = w[i]
        if c in VOY: out += ("ˈ" if i == st else "") + ("eː" if c == "e" and i == len(w) - 1 else VOY[c])
        else: out += AUTRES.get(c, c)
        i += 1
    return out

def phonemes(t):
    t = re.sub(r"[a-zâ']+", lambda m: mot(m[0]), t.lower().replace("-", ""))
    return t if t[-1] in ".?!" else t + "."

def norm(t):
    t = re.sub(r"[\u200c\s\u064b-\u0652]", "", t)
    t = re.sub(r"[^\u0600-\u06ff]|[؟،؛]", "", t)
    for a, b in ("آا", "طت", "صس", "ثس", "ضز", "ذز", "ظز", "غق", "حه", "يی", "كک"): t = t.replace(a, b)
    return t

def main():
    voix, part, parts = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); seuls = set(map(int, sys.argv[4:]))
    mots = json.loads(subprocess.check_output(["node", "-e", f"console.log(JSON.stringify(require({json.dumps(os.path.abspath(APP + '/mots.js'))}).MOTS))"]))
    V = [PiperVoice.load(f"{voix}/{n}.onnx") for n in ("ganji", "reza_ibrahim")]
    asr = WhisperModel("small", compute_type="int8", cpu_threads=1)
    travail = [(f"{t}{m['id']}", m[a], m[b]) for m in mots if not seuls or m["id"] in seuls for t, a, b in (("m", "fa", "tr"), ("p", "pfa", "ptr"))]
    for nom, fa, tr in travail[part::parts]:
        sortie = f"{APP}/audio/{nom}.mp3"
        if os.path.exists(sortie) and not seuls: continue
        mieux = (-1,)
        for essai in range(int(os.environ.get("ESSAIS", 4))):
            v = V[essai % 2]
            a = v.phoneme_ids_to_audio(v.phonemes_to_ids(list(phonemes(tr))), SynthesisConfig(length_scale=float(os.environ.get("LENTEUR", 1.12)), noise_scale=.5, noise_w_scale=.333))
            a = np.asarray(a[0] if isinstance(a, tuple) else a, np.float32).ravel()
            a = np.concatenate([np.zeros(2600, np.float32), a / max(1e-3, np.abs(a).max()) * .85, np.zeros(3000, np.float32)])
            x = np.interp(np.arange(0, len(a), 22050 / 16000), np.arange(len(a)), a).astype(np.float32)
            s, _ = asr.transcribe(x, language="fa", beam_size=1, without_timestamps=True, condition_on_previous_text=False, max_new_tokens=40, temperature=0)
            lu = " ".join(q.text for q in s)
            note = difflib.SequenceMatcher(None, norm(fa), norm(lu)).ratio()
            if note > mieux[0]: mieux = (note, a, lu, essai)
            if note > .93: break
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "22050", "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-2", "-ar", "24000", "-b:a", "40k", sortie], input=mieux[1].tobytes(), check=True)
        print(f"{nom}\t{mieux[0]:.2f}\t{fa}\t{mieux[2].strip()}", flush=True)

if __name__ == "__main__": main()
