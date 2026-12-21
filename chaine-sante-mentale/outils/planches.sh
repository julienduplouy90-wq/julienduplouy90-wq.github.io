#!/bin/bash
# Planche de contrôle 6×2 (une image par phrase à 75 % + le plan de fin) pour chaque slug.
# Usage : bash outils/planches.sh <dossier_sortie> negatifs danger …   → <dossier>/kb_<slug>.png
cd "$(dirname "$0")/.."
OUT=$1; shift; mkdir -p $OUT
for n in "$@"; do
  N="$(echo ${n:0:1} | tr a-z A-Z)${n:1}"
  T=$(python3 -c "
import json;v=json.load(open('src/data/$n.vo.json'));s=[x['start'] for x in v['sentences']]+[v['duration']]
print(' '.join(f'{s[i]+0.75*(s[i+1]-s[i]):.2f}' for i in range(len(s)-1)), f\"{v['duration']+2:.2f}\")")
  rm -rf $OUT/st_$n; mkdir -p $OUT/st_$n
  COMP=Short-$N node outils/stills.mjs $OUT/st_$n $T </dev/null >/dev/null 2>&1 || echo "FAIL $n (relancer stills.mjs à la main pour voir l'erreur)"
  ls $OUT/st_$n/*.png | sort -V | head -12 > $OUT/l.txt
  ARGS=""; for f in $(cat $OUT/l.txt); do ARGS="$ARGS -i $f"; done
  L=""; for r in 0 1; do for c in 0 1 2 3 4 5; do L="$L${L:+|}$((c*540))_$((r*960))"; done; done
  IN=""; for j in $(seq 0 11); do IN="$IN[$j:v]scale=540:960[s$j];"; done
  ffmpeg -nostdin -y -loglevel error $ARGS -filter_complex "${IN}$(for j in $(seq 0 11); do printf "[s$j]"; done)xstack=inputs=12:layout=$L,scale=iw/2:-1" $OUT/kb_$n.png && echo "planche $OUT/kb_$n.png"
done
