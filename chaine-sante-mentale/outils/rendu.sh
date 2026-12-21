#!/bin/bash
# Rendu d'un ou plusieurs Shorts, TOUJOURS en --concurrency=1 (sinon titre recopié en grille).
# Usage (depuis chaine-sante-mentale/) : bash outils/rendu.sh Negatifs Danger …   → out/short-<slug>.mp4
cd "$(dirname "$0")/.."
for N in "$@"; do
  n=$(echo $N | tr A-Z a-z)
  npx remotion render src/index.ts Short-$N out/raw-$n.mp4 --browser-executable=/opt/pw-browsers/chromium --concurrency=1 --log=error </dev/null || { echo "FAIL $n"; continue; }
  ffmpeg -nostdin -y -loglevel error -i out/raw-$n.mp4 -c:v copy -af "volume=-2dB,alimiter=limit=0.8:level=false" -c:a aac -b:a 192k out/short-$n.mp4 && rm out/raw-$n.mp4 && echo "OK $n"
done
