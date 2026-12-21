#!/bin/bash
# Rendu d'un ou plusieurs Shorts, TOUJOURS en --concurrency=1 (sinon titre recopié en grille).
# Usage (depuis chaine-sante-mentale/) : bash outils/rendu.sh Negatifs Danger …   → out/short-<slug>.mp4
# Plusieurs Shorts : « npx remotion bundle src/index.ts --out-dir <dossier> » une fois, puis BUNDLE=<dossier> bash outils/rendu.sh …
cd "$(dirname "$0")/.."
B=""; [ -e /opt/pw-browsers/chromium ] && B="--browser-executable=/opt/pw-browsers/chromium"
mkdir -p out
for N in "$@"; do
  n=$(echo $N | tr A-Z a-z); case $N in *[a-z]A) n=${n%a}-a;; *[a-z]B) n=${n%b}-b;; esac   # QuestionA -> question-a
  npx remotion render ${BUNDLE:-src/index.ts} Short-$N out/raw-$n.mp4 $B --concurrency=1 --log=error </dev/null || { echo "FAIL $n"; continue; }
  ffmpeg -nostdin -y -loglevel error -i out/raw-$n.mp4 -c:v copy -af "volume=-2dB,alimiter=limit=0.8:level=false" -c:a aac -b:a 192k out/short-$n.mp4 && rm out/raw-$n.mp4 && echo "OK $n"
done
