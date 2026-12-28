"""Fabrique les sons (gratuit, hors ligne) avec Piper et la voix française « siwis » (CC BY 4.0).
Plusieurs prises par texte, notées par une transcription automatique (Whisper) : la meilleure est gardée.
Usage : python sons.py <fr_FR-siwis-medium.onnx> <part> <nombre de parts> [numéros de mots à refaire...]
Dépendances : piper-tts, faster-whisper, numpy, et ffmpeg."""
import difflib, json, os, re, subprocess, sys, unicodedata, warnings
import numpy as np
warnings.filterwarnings("ignore")
from piper import PiperVoice, SynthesisConfig
from faster_whisper import WhisperModel
APP = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

# Mots que la voix dit mal tout seuls : écriture de secours. Le son livré du mot 62 est coupé dans « Oui, où ? »
DIT = {62: "Où ?", 63: "Quand ?", 74: "Main-tenant."}

def norm(t):
    return re.sub(r"[^a-z]", "", unicodedata.normalize("NFD", t.lower()))

def main():
    part, parts = int(sys.argv[2]), int(sys.argv[3]); seuls = set(map(int, sys.argv[4:]))
    mots = json.loads(subprocess.check_output(["node", "-e", f"console.log(JSON.stringify(require({json.dumps(APP + '/mots.js')}).MOTS))"]))
    v = PiperVoice.load(sys.argv[1]); asr = WhisperModel("small", compute_type="int8", cpu_threads=1)
    travail = [(f"{t}{m['id']}", m[k]) for m in mots if not seuls or m["id"] in seuls for t, k in (("m", "fr"), ("p", "pfr"))]
    for nom, texte in travail[part::parts]:
        sortie = f"{APP}/audio/{nom}.mp3"
        if os.path.exists(sortie) and not seuls: continue
        mieux = (-1,)
        for _ in range(int(os.environ.get("ESSAIS", 4))):
            dit = DIT[int(nom[1:])] if nom[0] == "m" and int(nom[1:]) in DIT else texte if texte[-1] in ".!?" else texte + "."
            a = np.concatenate([c.audio_float_array for c in v.synthesize(dit, SynthesisConfig(length_scale=float(os.environ.get("LENTEUR", 1.15)), noise_scale=.55, noise_w_scale=.5))]).astype(np.float32)
            a = np.concatenate([np.zeros(2600, np.float32), a / max(1e-3, np.abs(a).max()) * .85, np.zeros(3000, np.float32)])
            x = np.interp(np.arange(0, len(a), v.config.sample_rate / 16000), np.arange(len(a)), a).astype(np.float32)
            s, _ = asr.transcribe(x, language="fr", beam_size=1, without_timestamps=True, condition_on_previous_text=False, max_new_tokens=40, temperature=0)
            lu = " ".join(q.text for q in s); note = difflib.SequenceMatcher(None, norm(texte), norm(lu)).ratio()
            if note > mieux[0]: mieux = (note, a, lu)
            if note > .97: break
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(v.config.sample_rate), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-2", "-ar", "24000", "-b:a", "40k", sortie], input=mieux[1].tobytes(), check=True)
        print(f"{nom}\t{mieux[0]:.2f}\t{texte}\t{mieux[2].strip()}", flush=True)
main()
