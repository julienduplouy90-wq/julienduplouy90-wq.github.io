#!/usr/bin/env bash
# Assemble « la dépression expliquée » (voix de Julien) : parties 1 à 9, image copiée sans perte, son à -14 LUFS.
set -e
mkdir -p livraison; : > out/long/expl.txt; I=(); F=""; N=""; k=0
for n in 1 2 3 4 5 6 7 8 9; do f="out/long/Expl-$n.mp4"; [ -s "$f" ] || { echo "MANQUE $f"; exit 1; }
  echo "file 'Expl-$n.mp4'" >> out/long/expl.txt; I+=(-i "$f")
  d=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$f" | tr -d ',')
  F+="[$k:a]aresample=48000,apad,atrim=duration=$d,asetpts=PTS-STARTPTS[a$k];"; N+="[a$k]"; k=$((k+1)); done
ffmpeg -y -v error "${I[@]}" -vn -filter_complex "$F${N}concat=n=$k:v=0:a=1[a]" -map "[a]" -c:a pcm_s16le out/long/expl.wav
read -r LU PIC < <(ffmpeg -hide_banner -i out/long/expl.wav -af ebur128=peak=sample -f null - 2>&1 | awk '/I:/{i=$2}/Peak:/{p=$2}END{print i,p}')
G=$(python3 -c "print(round(min(-14-($LU),-1-($PIC)),2))"); echo "mesuré : $LU LUFS, pic $PIC, gain $G dB"
ffmpeg -y -v error -i out/long/expl.wav -af "volume=${G}dB" -c:a aac -b:a 256k out/long/expl.m4a
ffmpeg -y -v error -f concat -safe 0 -i out/long/expl.txt -i out/long/expl.m4a -map 0:v -map 1:a -c copy -movflags +faststart livraison/depression-expliquee.mp4
echo FINI
