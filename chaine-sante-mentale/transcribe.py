"""Transcribe a French voiceover with whisperX and save word-level timings as JSON.

Usage: .venv/bin/python transcribe.py <audio> <out.json> [model] [--text script.txt]

With --text, the known script is force-aligned on the audio instead of trusting
the transcription (useful when the voice is synthetic or the wording must match).
"""
import json
import sys

import whisperx

args = sys.argv[1:]
text_path = None
if "--text" in args:
    i = args.index("--text")
    text_path = args[i + 1]
    del args[i : i + 2]
audio_path, out_path = args[0], args[1]
model_name = args[2] if len(args) > 2 else "small"

audio = whisperx.load_audio(audio_path)
model = whisperx.load_model(model_name, "cpu", compute_type="int8", language="fr")
result = model.transcribe(audio, batch_size=8, language="fr")
if text_path:
    with open(text_path, encoding="utf-8") as f:
        text = " ".join(f.read().split())
    # One segment spanning the transcribed speech, holding the exact script text.
    start = result["segments"][0]["start"] if result["segments"] else 0.0
    end = result["segments"][-1]["end"] if result["segments"] else len(audio) / 16000
    result["segments"] = [{"start": start, "end": end, "text": text}]
align_model, meta = whisperx.load_align_model(language_code="fr", device="cpu")
aligned = whisperx.align(result["segments"], align_model, meta, audio, "cpu")

words = []
for w in aligned["word_segments"]:
    if "start" in w and "end" in w:
        words.append({"word": w["word"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)})

with open(out_path, "w", encoding="utf-8") as f:
    json.dump(words, f, ensure_ascii=False, indent=1)
print(f"{len(words)} mots -> {out_path}")
