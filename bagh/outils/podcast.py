"""Fabrique le podcast de Bâgh (gratuit, hors ligne) : audio/podcast/e1.mp3… et podcast.js (titres, durées, texte minuté).
Textes dans episodes.py. Narration : Piper « siwis » (CC BY 4.0) ; persan : « ganji » et « reza_ibrahim » (CC0), et les sons des mots déjà faits dans audio/.
1. python podcast.py <dossier des voix> <dossier de travail> <part> <nombre de parts>   fabrique les répliques, notées par Whisper (reprend où il en était)
2. python podcast.py <dossier des voix> <dossier de travail> monter                      assemble les épisodes
Une réplique à refaire : effacer son .npy dans le dossier de travail (voir notes-*.txt), relancer 1 puis 2, et changer SONS_POD dans sw.js."""
import difflib, hashlib, json, os, re, subprocess, sys, unicodedata
import numpy as np
import sons
from episodes import EPISODES

SR, APP = 22050, sons.APP
ESSAIS, LENTEUR = int(os.environ.get("ESSAIS", 0)), float(os.environ.get("LENTEUR", 1.12))
VOIX = {"n": "siwis", "l": "ganji", "o": "reza_ibrahim"}
MOTS = json.loads(subprocess.check_output(["node", "-e", f"console.log(JSON.stringify(require({json.dumps(os.path.abspath(APP + '/mots.js'))}).MOTS))"]))
M = {m["id"]: m for m in MOTS}
RANGS = ["Premier", "Deuxième", "Troisième", "Quatrième", "Cinquième", "Sixième", "Septième"]
NOMBRES = "un deux trois quatre cinq six sept huit neuf dix onze douze treize".split()
sens = lambda m: re.sub(r"\s*\([^)]*\)", "", m["fr"]).strip()
phrase = lambda t: t[0].upper() + t[1:] + ("" if t[-1] in ".?!" else ".")

def plan():
    """Épisodes sous forme de suites : ("n", texte) ; ("l"/"o", fa, tr, fr) ; ("m"/"p", numéro) son existant ; ("pause", s) ; ("air", nom) ; ("titre", texte)."""
    vus, out = {m["id"]: 0 for m in MOTS}, []
    for k, e in enumerate(EPISODES, 1):
        neufs = [i for i in range(7 * k - 6, 7 * k + 1) if i in M]; s = []; n = lambda *t: s.extend(("n", x) for x in t)
        s += [("air", "debut")]; n("Salâm, et bienvenue dans le podcast du jardin.", f"Épisode {NOMBRES[k - 1]}. {phrase(e['titre'])}")
        n("Chaque fin de semaine, on retrouve ici tous les mots que tu as plantés." if k == 1 else f"Tu as déjà planté {min(7 * k, 90)} mots. Aujourd'hui, on les fait parler.")
        s += [("titre", "Les mots de la semaine"), ("air", "pont")]; n("On commence avec les mots de la semaine. Écoute, puis répète à voix haute dans le silence.")
        for r, i in enumerate(neufs):
            m = M[i]; n(f"{RANGS[r]} mot : {phrase(sens(m))}"); s += [("m", i), ("pause", 1.8), ("m", i), ("pause", 1.8)]
            n("Ce mot, ça veut dire quoi ?" if i == 15 else phrase(m["pfr"])); s += [("p", i), ("pause", 3)]
        s += [("titre", "La petite histoire"), ("air", "pont")]; n("Et maintenant, la petite histoire.")
        for x in e["histoire"]:
            if isinstance(x, str): n(x)
            else: s += [x, ("pause", .35), ("n", x[3]), ("pause", .5)]
        n(e["fin"]); s += [("titre", "L'histoire sans traduction"), ("air", "pont")]; n("On réécoute la scène, cette fois tout en persan. Laisse-toi porter.")
        s += [y for x in e["histoire"] if not isinstance(x, str) for y in (x, ("pause", .55))]
        s += [("titre", "À toi de parler"), ("air", "pont")]
        vieux = list(range(1, neufs[0])) or neufs; choix = sorted(sorted(vieux, key=lambda i: (vus[i], i))[:14])
        n("À toi de parler. Je te donne le mot en français, tu le dis en persan avant la réponse.")
        for i in choix: vus[i] += 1; n(f"Comment dit-on : {sens(M[i])} ?"); s += [("pause", 3), ("m", i), ("pause", 1)]
        s += [("titre", "Le petit secret"), ("air", "pont")]
        for x in e["secret"]: s += [("n", x)] if isinstance(x, str) else [x, ("pause", .5), ("n", phrase(x[3])), ("pause", .3)]
        n("C'est fini pour aujourd'hui. Ta mission du week-end : choisis une phrase de l'histoire, et dis-la à quelqu'un qui compte." if k < len(EPISODES) else "Quatre-vingt-dix mots, treize épisodes : ton jardin est en fleurs. Ta dernière mission : raconte cette histoire, en persan, à quelqu'un qui compte.")
        n("À la semaine prochaine." if k < len(EPISODES) else "Merci de m'avoir écoutée, et à bientôt au jardin."); s += [("l", "خداحافظ!", "khodâhâfez!", "Au revoir !"), ("air", "fin")]
        out.append((e["titre"], s))
    return out

nom = lambda x: x[0] + "-" + hashlib.sha1("|".join(x[:3]).encode()).hexdigest()[:12]
dires = lambda P: list({nom(x): x for _, s in P for x in s if x[0] in VOIX}.values())
lettres = lambda t: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", t.lower().replace("œ", "oe")))

def prises(voix, trav, part, parts):
    from piper import PiperVoice, SynthesisConfig; from faster_whisper import WhisperModel
    V = {k: PiperVoice.load(f"{voix}/{n}.onnx") for k, n in VOIX.items()}; asr = WhisperModel("small", compute_type="int8", cpu_threads=1)
    with open(f"{trav}/notes-{part}.txt", "a") as notes:
        for x in dires(plan())[part::parts]:
            f = f"{trav}/{nom(x)}.npy"
            if os.path.exists(f): continue
            v, fr, mieux = V[x[0]], x[0] == "n", (-1,)
            for _ in range(ESSAIS or (4 if fr else 7)):
                if fr: a = np.concatenate([c.audio_float_array for c in v.synthesize(x[1].replace("Salâm", "Salam"), SynthesisConfig(length_scale=1.06, noise_scale=.6, noise_w_scale=.7))])
                else:
                    a = v.phoneme_ids_to_audio(v.phonemes_to_ids(list(sons.phonemes(x[2]))), SynthesisConfig(length_scale=LENTEUR, noise_scale=.5, noise_w_scale=.333)); a = a[0] if isinstance(a, tuple) else a
                a = np.asarray(a, np.float32).ravel(); y = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
                q, _ = asr.transcribe(y, language="fr" if fr else "fa", beam_size=1, without_timestamps=True, condition_on_previous_text=False, max_new_tokens=120, temperature=0)
                lu = " ".join(z.text for z in q).strip(); g = lettres if fr else sons.norm; note = difflib.SequenceMatcher(None, g(x[1]), g(lu), autojunk=False).ratio()
                if note > mieux[0]: mieux = (note, a, lu)
                if note > (.96 if fr else .93): break
            np.save(f, mieux[1]); print(f"{mieux[0]:.2f}\t{nom(x)}\t{x[1]}\t{x[2] if not fr else ''}\t{mieux[2]}", file=notes, flush=True)

def corde(f, d, force=1):
    """Une corde pincée (Karplus-Strong), proche d'un setâr."""
    n, p = int(d * SR), SR / f; N = int(p); g = np.random.default_rng(int(f * 10)); b = g.uniform(-1, 1, N); b = np.convolve(b, np.ones(5) / 5, "same"); b -= np.roll(b, N // 7); y = np.zeros(n); y[:N] = b; fr = p - N
    for i in range(N + 2, n): y[i] += .9965 * ((1 - fr) * .5 * (y[i - N] + y[i - N - 1]) + fr * .5 * (y[i - N - 1] + y[i - N - 2]))
    return y / np.abs(y).max() * force * np.minimum(1, np.arange(n)[::-1] / 2000)
def air(quoi):
    D = {"re": 293.66, "mib": 311.13, "fa#": 369.99, "sol": 392.0, "la": 440.0, "sib": 466.16, "RE": 587.33, "re-": 146.83, "la-": 220.0}
    N = {"debut": [(0, "re-"), (0, "re"), (.42, "mib"), (.63, "fa#"), (.84, "sol"), (1.26, "la"), (1.68, "sib"), (1.89, "la"), (2.1, "sol"), (2.31, "fa#"), (2.52, "la-"), (2.52, "sol"), (2.94, "fa#"), (3.15, "mib"), (3.36, "re"), (3.36, "re-")],
         "pont": [(0, "la-"), (0, "la"), (.2, "sol"), (.4, "fa#")], "fin": [(0, "la"), (.25, "sol"), (.5, "fa#"), (.85, "mib"), (1.2, "re"), (1.2, "re-"), (1.9, "RE")]}[quoi]
    L = max(t for t, _ in N) + {"debut": 2.2, "pont": 1.3, "fin": 3}[quoi]; y = np.zeros(int(L * SR))
    for t, c in N: i = int(t * SR); z = corde(D[c], min(2.6, L - t), .8 if c.endswith("-") else .6); y[i:i + len(z)] += z[:len(y) - i]
    r = np.random.default_rng(1).normal(size=int(.9 * SR)) * np.exp(-np.arange(int(.9 * SR)) / (.22 * SR)); w = np.fft.irfft(np.fft.rfft(y, len(y) + len(r)) * np.fft.rfft(r, len(y) + len(r)))[:len(y)]
    y = y / np.abs(y).max() + .22 * w / np.abs(w).max(); y *= np.minimum(1, np.arange(len(y))[::-1] / (.5 * SR)); return y / np.abs(y).max() * .3

def propre(a):
    """Retire les silences du bord et met toutes les voix au même niveau."""
    fort = np.where(np.abs(a) > .012 * np.abs(a).max())[0]; a = a[max(0, fort[0] - 500):fort[-1] + 1500].astype(float)
    e = np.array([np.sqrt((a[i:i + 1024] ** 2).mean()) for i in range(0, max(1, len(a) - 1024), 512)]); a *= .11 / e[e > .2 * e.max()].mean(); b = min(300, len(a) // 4); a[:b] *= np.linspace(0, 1, b); a[-b:] *= np.linspace(1, 0, b); return np.tanh(a * 1.05)
def monter(trav):
    os.makedirs(f"{APP}/audio/podcast", exist_ok=True); airs = {k: air(k) for k in ("debut", "pont", "fin")}; gardes, eps = {}, []
    def son(x):
        c = nom(x) if x[0] in VOIX else f"{x[0]}{x[1]}"
        if c not in gardes: gardes[c] = propre(np.load(f"{trav}/{c}.npy") if x[0] in VOIX else np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{APP}/audio/{c}.mp3", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"]), np.float32))
        return gardes[c]
    for k, (titre, s) in enumerate(plan(), 1):
        morceaux, t, lignes = [], 0., []
        def pose(a):
            nonlocal t; morceaux.append(a); t += len(a) / SR
        for x in s:
            if x[0] == "pause": pose(np.zeros(int(x[1] * SR))); continue
            if x[0] == "titre": pose(np.zeros(int(.5 * SR))); lignes.append([round(t, 1), x[1]]); continue
            if x[0] == "air": pose(airs[x[1]]); continue
            if x[0] == "n": lignes.append([round(t, 1), "", x[1]])
            elif x[0] in "mp": m = M[x[1]]; lignes.append([round(t, 1), *((m["fa"], m["tr"]) if x[0] == "m" else (m["pfa"], m["ptr"])), 1])
            else: lignes.append([round(t, 1), x[1], x[2], 1])
            pose(son(x)); pose(np.zeros(int(.3 * SR)))
        y = np.concatenate(morceaux).astype(np.float32)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-2:LRA=11", "-ar", "24000", "-b:a", "40k", "-metadata", f"title=Bâgh, épisode {k} : {titre}", f"{APP}/audio/podcast/e{k}.mp3"], input=y.tobytes(), check=True)
        eps.append({"n": k, "titre": titre, "duree": round(t), "lignes": lignes}); print(k, titre, f"{t / 60:.1f} min", flush=True)
    with open(f"{APP}/podcast.js", "w") as f:
        f.write("/* Fabriqué par outils/podcast.py : ne pas modifier à la main. Lignes : [s, titre] ; [s, \"\", français] ; [s, persan, transcription, 1] */\nconst EPISODES = [\n" + ",\n".join(json.dumps(e, ensure_ascii=False, separators=(",", ":")) for e in eps) + "\n];\nif (typeof module !== \"undefined\") module.exports = { EPISODES };\n")

if __name__ == "__main__":
    voix, trav = sys.argv[1:3]; os.makedirs(trav, exist_ok=True)
    monter(trav) if sys.argv[3] == "monter" else prises(voix, trav, int(sys.argv[3]), int(sys.argv[4]))
