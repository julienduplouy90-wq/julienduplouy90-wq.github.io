"""Fabrique la voix de « on parle à son jardin » : python docs/film-voix.py <dossier des sons>   (demande supertonic, numpy, ffmpeg)
Outil libre Supertonic 3 (voix M5), qui tourne sur place : rien n'est envoyé nulle part. La phrase est dite d'une traite, puis chaque morceau est rangé toutes les 3 s : docs/film-sons.py les reprend, et le film les pose juste avant chaque chute."""
import subprocess, sys
import numpy as np
from supertonic import TTS
t = TTS(auto_download=True); np.random.seed(3)
w, _ = t.synthesize("Mets une serre, trois pommiers, un poulailler, avec quatre poules, et une mare !", voice_style=t.get_voice_style(voice_name="M5"), lang="fr", total_steps=16, speed=1.0)
w = w.squeeze(); R = t.sample_rate; M = np.zeros(int(16 * R), np.float32)
for k, (a, b) in enumerate([(0.53, 1.42), (1.53, 2.36), (2.6, 3.38), (3.45, 4.56), (4.73, 5.5)]):
    v = w[int((a - 0.02) * R):int(b * R)].copy(); f = int(0.05 * R); v[-f:] *= np.linspace(1, 0, f); o = int((1 + 3 * k - 0.02) * R); M[o:o + len(v)] = v
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", "192k", f"{sys.argv[1]}/voix.mp3"], input=M.astype(np.float32).tobytes(), check=True)
