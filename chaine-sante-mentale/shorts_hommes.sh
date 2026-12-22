#!/usr/bin/env bash
# 3 Shorts verticaux tirés des chapitres rendus : extrait 16:9 recadré (1440×1080 au centre → 1080×810) posé sur un fond papier titré, son à -14 LUFS.
set -e
mk() { # nom chapitre debut fin fond
  local d=$(python -c "print(round($4-$3,2))")
  ffmpeg -y -v error -ss $3 -t $d -i out/long/$2.mp4 -loop 1 -i out/long/fond-$5.png -filter_complex \
   "[0:v]crop=1440:1080:240:0,scale=1080:810[v];[1:v][v]overlay=0:600:shortest=1,fade=t=in:d=0.3,fade=t=out:st=$(python -c "print($d-0.5)"):d=0.5,format=yuv420p[o];[0:a]afade=t=in:d=0.2,afade=t=out:st=$(python -c "print($d-0.6)"):d=0.6,loudnorm=I=-14:TP=-1.5[a]" \
   -map "[o]" -map "[a]" -r 30 -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -movflags +faststart livraison/short-hommes-$1.mp4
  echo "OK $1 $d s"
}
mk lait Hommes-0-Accroche 0 44.4 Lait
mk signe Hommes-2-Acte2 31.4 62.6 Signe
mk silence Hommes-3-Acte3 11.9 42.6 Silence
