#!/usr/bin/env bash
# Assemble les 7 chapitres : image copiée sans perte, son recalé sur chaque chapitre et ramené à -14 LUFS.
set -e
L=(Long-0-Accroche Long-1-Acte1 Long-2-Callyope Long-3-Acte2 Long-4-Acte3 Long-5-Acte4 Long-6-Fin)
mkdir -p livraison; : > out/long/liste.txt; I=(); F=""; N=""; k=0
for c in "${L[@]}"; do
  echo "file '$c.mp4'" >> out/long/liste.txt; I+=(-i "out/long/$c.mp4")
  d=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "out/long/$c.mp4" | tr -d '\r,')
  F+="[$k:a]aresample=48000,apad,atrim=duration=$d,asetpts=PTS-STARTPTS[a$k];"; N+="[a$k]"; k=$((k+1))
done
ffmpeg -y -v error "${I[@]}" -filter_complex "$F${N}concat=n=$k:v=0:a=1[a]" -map "[a]" -c:a pcm_s16le out/long/son.wav
M=$(ffmpeg -hide_banner -i out/long/son.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | tr -d '\r' | sed -n '/{/,/}/p')
v() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
echo "mesuré : $(v input_i) LUFS, pic $(v input_tp)"
ffmpeg -y -v error -f concat -safe 0 -i out/long/liste.txt -i out/long/son.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true" \
  -ar 48000 -c:a aac -b:a 256k -movflags +faststart livraison/video-longue-depression.mp4
