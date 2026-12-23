"""Écrit shorts/video-longue-hommes.md : les heures des chapitres viennent des vraies durées des mp4 rendus.
python fiche_hommes.py"""
import json, subprocess
D = lambda c: float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"out/long/{c}.mp4"]))
C = ["Hommes-0-Accroche","Hommes-1-Acte1","Hommes-2-Acte2","Hommes-3-Acte3","Hommes-4-Acte4","Hommes-5-Fin"]
deb, t = {}, 0
for c in C: deb[c] = t; t += D(c)
S = lambda s, i: json.load(open(f"src/data/hommes-{s}.vo.json",encoding="utf-8"))["sentences"][i]["start"] + 2.5
f = lambda x: f"{int(x)//60}:{int(x)%60:02d}"
chap = [(0,"Il a crié pour un verre de lait"),(deb[C[1]],"Acte 1 : « Il est juste à cran »"),
 (deb[C[2]],"Acte 2 : alarme et frein dans le cerveau"),(deb[C[2]]+S("acte2",6),"Le signe n°4"),
 (deb[C[2]]+S("acte2",13),"Pourquoi on ne voit pas la dépression des hommes"),
 (deb[C[3]],"Acte 3 : « Le silence de Lou »"),(deb[C[3]]+S("acte3",10),"Le jour où il a dit « non »"),
 (deb[C[4]],"Acte 4 : « Un an après »"),(deb[C[5]],"Si tu t'es reconnu")]
assert all(b[0]-a[0] >= 10 for a,b in zip(chap,chap[1:])), "YouTube exige 10 s par chapitre"
CH = "\n".join(f"{f(x)} {n}" for x,n in chap)
open("shorts/video-longue-hommes.md","w",encoding="utf-8",newline="\n").write(f'''# Vidéo longue « La dépression des hommes : l'histoire de Tom »

Durée {f(t)}, 1920×1080, 30 i/s. Script : `shorts/script-video-longue-hommes.md`. Code : `src/hommes/`.
Fichiers rendus (hors dépôt) : `livraison/video-longue-hommes.mp4`, `livraison/miniature-hommes.png`, `livraison/short-hommes-*.mp4`.

## Titre (3 propositions)

1. **Il n'était pas méchant. Il était en dépression.** (recommandé, il va avec la miniature « Papa méchant ? »)
2. La dépression des hommes ne ressemble pas à de la tristesse
3. 4 signes de dépression que les hommes cachent (le dernier surprend)

## Description

```
Tom a crié. Fort. Pour un verre de lait renversé. Sa fille a dit « pardon, papa ». Tom n'était pas méchant. Il était en dépression, et personne ne l'a vu, pas même lui.

Chez beaucoup d'hommes, la dépression ne ressemble pas à de la tristesse : colère, fuite, alcool, douleurs. L'histoire de Tom, 38 ans, les 4 signes qu'on rate, et le mot qui a tout changé.

⏱️ CHAPITRES
{CH}

🆘 BESOIN D'AIDE ?
Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112.

📚 SOURCES
• Martin et coll., « The experience of symptoms of depression in men vs women », JAMA Psychiatry, 2013 : https://pubmed.ncbi.nlm.nih.gov/23986338/
• Santé publique France, Baromètres santé 2021 et 2024 : https://www.santepubliquefrance.fr
• Santé publique France, Conduites suicidaires en France, bilan 2024 : https://www.santepubliquefrance.fr/sante-mentale/suicides-et-tentatives-de-suicide/bulletin-national/conduites-suicidaires-en-france-bilan-2024
• CISSS du Bas-Saint-Laurent, Les indicateurs de dépression chez les hommes : https://www.cisss-bsl.gouv.qc.ca/sites/default/files/fichier/8-les-indicateurs-de-depression-chez-les-hommes.pdf
• Assurance Maladie, symptômes de la dépression : https://www.ameli.fr/assure/sante/themes/depression-troubles-depressifs/symptomes-diagnostic-evolution
• Assurance Maladie, Mon soutien psy : https://www.ameli.fr/assure/remboursements/rembourse/remboursement-seance-psychologue-mon-soutien-psy
• Inserm, dossier Dépression : https://www.inserm.fr/dossier/depression/

ℹ️ Tom est un personnage fictif. Cette vidéo informe, elle ne pose pas de diagnostic et ne remplace pas l'avis d'un professionnel de santé. Voix de synthèse, musique originale.

#depression #santementale #hommes
```

## Tags

dépression, dépression masculine, dépression homme, signes de dépression, colère et dépression, santé mentale, santé mentale des hommes, burn out, alcool et dépression, père en dépression, 3114, Mon soutien psy, psychologie, le cerveau expliqué

## Réglages YouTube

- Public : non destiné aux enfants. Catégorie : Éducation. Langue : français.
- Contenu modifié ou synthétique : oui (voix de synthèse). Pas de promotion rémunérée.
- Écran de fin (dernières 20 s) : la vidéo « Plume : un an de dépression » (https://youtu.be/BQ4MvzGNQ_Q) + bouton S'abonner.

## 3 Shorts

| Fichier | Titre | Description |
|---|---|---|
| `short-hommes-lait.mp4` | Il a crié pour un verre de lait #depression | Il n'était pas méchant. L'histoire complète sur la chaîne. 3114, gratuit, 24h/24. |
| `short-hommes-signe.mp4` | Le signe de dépression que les hommes cachent | Colère, fuite, alcool… et le corps. Info, pas un diagnostic. 3114, gratuit, 24h/24. |
| `short-hommes-silence.mp4` | « Si je parle, tu vas te fâcher » #santementale | Ce n'est pas un cri qui l'a réveillé. 3114, gratuit, 24h/24. |

Dans chaque Short : lier la vidéo longue avec « Vidéo associée ».
''')
print("ok", f(t))
