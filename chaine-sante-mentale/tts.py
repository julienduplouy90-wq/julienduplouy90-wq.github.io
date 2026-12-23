"""Voix off gratuite via edge-tts (voix neuronales Microsoft Edge, sans clé API).

Usage : python tts.py --voice fr-FR-DeniseNeural --rate +8% --text-file vo.txt --out public/vo.mp3
Écrit aussi <out>.words.json (horodatage mot par mot fourni par le service).
"""
import argparse, asyncio, json, os, ssl

import edge_tts
import edge_tts.communicate as comm

# Dans le conteneur cloud, le trafic HTTPS passe par un proxy qui re-signe TLS :
# on fait confiance à son bundle s'il existe.
CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):
    comm.SSL_CTX = ssl.create_default_context(cafile=CA)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="fr-FR-DeniseNeural")
    ap.add_argument("--rate", default="+0%")
    ap.add_argument("--pitch", default="+0Hz")
    ap.add_argument("--text")
    ap.add_argument("--text-file")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    text = a.text or open(a.text_file, encoding="utf-8").read().strip()
    c = edge_tts.Communicate(text, a.voice, rate=a.rate, pitch=a.pitch,
                             proxy=os.environ.get("HTTPS_PROXY"), boundary="WordBoundary")
    words = []
    with open(a.out, "wb") as f:
        async for chunk in c.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 1e7
                words.append({"word": chunk["text"], "start": round(s, 3),
                              "end": round(s + chunk["duration"] / 1e7, 3)})
    with open(a.out + ".words.json", "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=1)
    print(f"{a.out}: {len(words)} mots")


asyncio.run(main())
