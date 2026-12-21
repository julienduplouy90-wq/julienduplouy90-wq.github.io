#!/usr/bin/env bash
# Rend les chapitres de la vidéo longue : bash rendu_long.sh <dossier bundle> <navigateur> <compositions…>
# 3 rendus à la fois, chacun en --concurrency=1 (règle du projet : pas d'images cassées).
# --gl=angle : effets calculés par la carte graphique, 4 fois plus rapide, images identiques (mesuré le 21/12/2026).
B="$1"; C="$2"; shift 2; mkdir -p out/long
rendre() { npx remotion render "$B" "$1" "out/long/$1.mp4" --concurrency=1 --gl=angle --browser-executable="$C" --codec=h264 --crf=17 --jpeg-quality=92 --audio-bitrate=256k --timeout=120000 --log=error > "out/long/$1.log" 2>&1 && echo "OK $1 $(date +%H:%M:%S)" || echo "ECHEC $1"; }
export -f rendre; export B C
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'rendre {}'
