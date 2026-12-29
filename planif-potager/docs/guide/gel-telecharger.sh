#!/bin/bash
# une ligne par poste et par an : poste;nom;alti;an;jours;derniere gelee (jour de l'annee, avant le 1er aout);premiere gelee (apres)
d=$1; B=https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/QUOT
[ -s o_$d.csv ] && exit 0
for f in previous-1950-2024 latest-2025-2026; do curl -sf --retry 4 --retry-delay 3 -m 400 $B/Q_${d}_${f}_RR-T-Vent.csv.gz -o t_$d.gz || { echo "ECHEC $d $f" >> echecs; exit 1; }; gunzip -c t_$d.gz || echo "GZ $d" >> echecs; rm t_$d.gz; done | mawk -F';' '
$1=="NUM_POSTE"{for(i=1;i<=NF;i++)c[$i]=i;next}
{a=substr($c["AAAAMMJJ"],1,4)+0;if(a<1996||a>2025)next;t=$c["TN"];if(t=="")next;gsub(" ","",$1);q=$c["QTN"];if(q=="2")next;m=substr($c["AAAAMMJJ"],5,2)+0;j=substr($c["AAAAMMJJ"],7,2)+0;k=$1";"a;n[k]++;nm[$1]=$2;al[$1]=$c["ALTI"];if(t+0<=0){x=m*100+j;if(m<8){if(x>D[k])D[k]=x}else if(!(k in P)||x<P[k])P[k]=x}}
END{for(k in n){split(k,z,";");print z[1]";"nm[z[1]]";"al[z[1]]";"z[2]";"n[k]";"D[k]+0";"P[k]+0}}' > p_$d.csv && mv p_$d.csv o_$d.csv
