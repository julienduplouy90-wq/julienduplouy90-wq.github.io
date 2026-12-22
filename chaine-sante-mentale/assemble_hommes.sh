#!/usr/bin/env bash
# Assemble la vidéo longue « la dépression des hommes » (22/12/2026) : image copiée sans perte, son à -14 LUFS, pics sous -1 dB.
set -e
L=(Hommes-0-Accroche Hommes-1-Acte1 Hommes-2-Acte2 Hommes-3-Acte3 Hommes-4-Acte4 Hommes-5-Fin)
mkdir -p livraison
: > out/long/liste-h.txt; I=(); F=""; N=""; k=0
for c in "${L[@]}"; do
  echo "file '$c.mp4'" >> out/long/liste-h.txt; I+=(-i "out/long/$c.mp4")
  d=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "out/long/$c.mp4" | tr -d '\r,')
  F+="[$k:a]aresample=48000,apad,atrim=duration=$d,asetpts=PTS-STARTPTS[a$k];"; N+="[a$k]"; k=$((k+1))
done
ffmpeg -y -v error "${I[@]}" -vn -filter_complex "$F${N}concat=n=$k:v=0:a=1[a]" -map "[a]" -c:a pcm_s16le out/long/son-h.wav
read -r LU PIC < <(ffmpeg -hide_banner -i out/long/son-h.wav -af ebur128=peak=sample -f null - 2>&1 | tr -d '\r' | awk '/I:/{i=$2}/Peak:/{p=$2}END{print i,p}')
G=$(python -c "print(round(min(-14-($LU),-1-($PIC)),2))"); echo "mesuré : $LU LUFS, pic $PIC, gain $G dB"
ffmpeg -y -v error -i out/long/son-h.wav -af "volume=${G}dB" -c:a aac -b:a 256k out/long/son-h.m4a
ffmpeg -y -v error -f concat -safe 0 -i out/long/liste-h.txt -i out/long/son-h.m4a -map 0:v -map 1:a -c copy -movflags +faststart livraison/video-longue-hommes.mp4
echo FINI
