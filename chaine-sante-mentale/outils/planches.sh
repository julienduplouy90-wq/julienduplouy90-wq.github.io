#!/bin/bash
# Planche de contrôle (6 par ligne) : une image par phrase à 75 % + la fin, quel que soit le nombre de phrases.
# Short « viral » (slug en -a / -b) : la 1re image et la dernière sont ajoutées, elles doivent être identiques.
# Usage : bash outils/planches.sh <dossier_sortie> negatifs danger …   → <dossier>/kb_<slug>.png
cd "$(dirname "$0")/.."
export PYTHONUTF8=1; PY=python3; python3 -c 1 >/dev/null 2>&1 || PY=python
OUT=$1; shift; mkdir -p $OUT
for n in "$@"; do
  N="$(echo ${n:0:1} | tr a-z A-Z)${n:1}"; case $n in *-a) N=${N%-a}A;; *-b) N=${N%-b}B;; esac
  T=$($PY -c "
import json;v=json.load(open('src/data/$n.vo.json'));s=[x['start'] for x in v['sentences']]+[v['duration']]
viral='$n'[-2:] in ('-a','-b');m=[f'{s[i]+0.75*(s[i+1]-s[i]):.2f}' for i in range(len(s)-1)]
end=(round((v['duration']+0.3)*30)-1)/30 if viral else v['duration']+2
print(*((['0'] if viral else [])+m+[f'{end:.3f}']))")
  rm -rf $OUT/st_$n; mkdir -p $OUT/st_$n
  COMP=Short-$N node outils/stills.mjs $OUT/st_$n $T </dev/null >/dev/null 2>&1 || echo "FAIL $n (relancer stills.mjs à la main pour voir l'erreur)"
  ls $OUT/st_$n/*.png | sort -V > $OUT/l.txt; K=$(wc -l < $OUT/l.txt)
  ARGS=""; for f in $(cat $OUT/l.txt); do ARGS="$ARGS -i $f"; done
  L=""; for j in $(seq 0 $((K-1))); do L="$L${L:+|}$((j%6*540))_$((j/6*960))"; done
  IN=""; for j in $(seq 0 $((K-1))); do IN="$IN[$j:v]scale=540:960[s$j];"; done
  ffmpeg -nostdin -y -loglevel error $ARGS -filter_complex "${IN}$(for j in $(seq 0 $((K-1))); do printf "[s$j]"; done)xstack=inputs=$K:layout=$L:fill=white,scale=iw/2:-1" $OUT/kb_$n.png && echo "planche $OUT/kb_$n.png"
done
