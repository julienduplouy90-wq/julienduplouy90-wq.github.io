#!/usr/bin/env bash
# Rend les 6 Shorts-histoires post-partum (9:16) en --concurrency=1, 3 à la fois, puis son à -14 LUFS dans livraison/.
set -e
B=out/bundle-pp-shorts; C='C:\tmp\chs\chrome-headless-shell.exe'
rm -rf $B && npx remotion bundle src/index.ts --out-dir=$B --log=error >/dev/null
mkdir -p out/short livraison
r() { npx remotion render out/bundle-pp-shorts "$1" "out/short/$1.mp4" --concurrency=1 --gl=angle --browser-executable='C:\tmp\chs\chrome-headless-shell.exe' --codec=h264 --crf=17 --jpeg-quality=92 --audio-bitrate=256k --timeout=120000 --log=error > "out/short/$1.log" 2>&1 && echo "OK $1" || echo "ECHEC $1"; }
export -f r
printf '%s\n' Short-PpmessageA Short-PpmessageB Short-PpsourireA Short-PpsourireB Short-PpquestionA Short-PpquestionB | xargs -P 3 -I{} bash -c 'r {}'
for p in "PpmessageA message-a" "PpmessageB message-b" "PpsourireA sourire-a" "PpsourireB sourire-b" "PpquestionA question-a" "PpquestionB question-b"; do
  set -- $p
  ffmpeg -y -v error -i out/short/Short-$1.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -movflags +faststart livraison/short-pp-$2.mp4
done
echo FINI
