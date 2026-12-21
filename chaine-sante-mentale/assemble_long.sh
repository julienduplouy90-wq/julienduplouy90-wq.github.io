#!/usr/bin/env bash
# Assemble la vidéo longue sans le chapitre Callyope (demande de Julien, 21/12/2026) : image copiée sans perte, son à -14 LUFS.
# Acte 1 coupé à l'image 4872 (162,4 s), avant « Je te montre pourquoi dans une minute », qui annonçait la pub.
set -e
L=(Long-0-Accroche Long-1-Acte1 Long-3-Acte2 Long-4-Acte3 Long-5-Acte4 Long-6-Fin)
mkdir -p livraison
ffmpeg -y -v error -i out/long/Long-1-Acte1.mp4 -map 0:v -c copy -frames:v 4872 out/long/acte1-coupe.mp4
: > out/long/liste.txt; I=(); F=""; N=""; k=0
for c in "${L[@]}"; do
  v="$c.mp4"; fin=""
  [ "$c" = Long-1-Acte1 ] && v=acte1-coupe.mp4 && fin=",afade=t=out:st=161.85:d=0.5"
  echo "file '$v'" >> out/long/liste.txt; I+=(-i "out/long/$c.mp4")
  d=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "out/long/$v" | tr -d '\r,')
  F+="[$k:a]aresample=48000,apad,atrim=duration=$d,asetpts=PTS-STARTPTS$fin[a$k];"; N+="[a$k]"; k=$((k+1))
done
ffmpeg -y -v error "${I[@]}" -vn -filter_complex "$F${N}concat=n=$k:v=0:a=1[a]" -map "[a]" -c:a pcm_s16le out/long/son.wav
read -r LU PIC < <(ffmpeg -hide_banner -i out/long/son.wav -af ebur128=peak=sample -f null - 2>&1 | tr -d '\r' | awk '/I:/{i=$2}/Peak:/{p=$2}END{print i,p}')
G=$(python -c "print(round(min(-14-($LU),-1-($PIC)),2))"); echo "mesuré : $LU LUFS, pic $PIC, gain $G dB"
ffmpeg -y -v error -i out/long/son.wav -af "volume=${G}dB" -c:a aac -b:a 256k out/long/son.m4a
ffmpeg -y -v error -f concat -safe 0 -i out/long/liste.txt -i out/long/son.m4a -map 0:v -map 1:a -c copy -movflags +faststart livraison/video-longue-depression.mp4
echo FINI
