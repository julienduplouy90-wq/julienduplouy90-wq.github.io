#!/usr/bin/env bash
# Rendu repris là où il s'est arrêté : bash rendu_morceaux.sh <dossier bundle> <navigateur> <3> <dossier de sortie> <Composition:images …>
# Chaque composition est rendue par morceaux muets de 450 images, plus le son en une fois ; tout morceau déjà fini est gardé.
B="$1"; C="$2"; N="$3"; O="$4"; shift 4; M="$O/morceaux"; mkdir -p "$M"
morceau() { id=$1; a=$2; b=$3; 
  if [ "$a" = son ]; then f="$M/$id.wav"; [ -s "$f" ] && exit 0
    npx remotion render "$B" "$id" "$M/tmp-$id.wav" --codec=wav --concurrency=1 --gl=angle --browser-executable="$C" --timeout=120000 --log=error >"$M/$id-son.log" 2>&1 && mv "$M/tmp-$id.wav" "$f" && echo "OK $id son" || echo "ECHEC $id son"; exit 0; fi
  f="$M/$id-$(printf %05d $a).mp4"; [ -s "$f" ] && exit 0
  npx remotion render "$B" "$id" "$M/tmp-$id-$a.mp4" --muted --frames=$a-$b --concurrency=1 --gl=angle --browser-executable="$C" --codec=h264 --crf=17 --jpeg-quality=92 --timeout=120000 --log=error >"$M/$id-$a.log" 2>&1 && mv "$M/tmp-$id-$a.mp4" "$f" && echo "OK $id $a $(date +%H:%M)" || echo "ECHEC $id $a"; }
export -f morceau; export B C M
for s in "$@"; do id=${s%%:*}; n=${s##*:}; echo "$id son 0"; for ((a=0;a<n;a+=450)); do e=$((a+449)); [ $e -ge $n ] && e=$((n-1)); echo "$id $a $e"; done; done | xargs -P "$N" -L1 bash -c 'morceau $0 $1 $2'
for s in "$@"; do id=${s%%:*}; n=${s##*:}; [ -s "$O/$id.mp4" ] && continue; k=$(ls "$M/$id"-[0-9]*.mp4 2>/dev/null | wc -l)
  [ "$k" -eq $(((n+449)/450)) ] && [ -s "$M/$id.wav" ] || { echo "INCOMPLET $id $k"; continue; }
  ls "$PWD/$M/$id"-[0-9]*.mp4 | sed "s/.*/file '&'/" > "$M/$id.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$M/$id.txt" -i "$M/$id.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k "$O/$id.mp4" && echo "ASSEMBLE $id"; done
