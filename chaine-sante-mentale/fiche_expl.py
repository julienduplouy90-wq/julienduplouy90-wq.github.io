"""Écrit shorts/video-longue-depression-expliquee.md : les heures des chapitres viennent des vraies durées des mp4 rendus.
python fiche_expl.py"""
import subprocess
D = lambda n: float(subprocess.check_output(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=duration","-of","csv=p=0",f"out/long/Expl-{n}.mp4"]).decode().strip().strip(","))
N = ["Pourquoi une simple assiette ?","Tristesse ou dépression ?","L'expérience du bouton : ce qui arrive à l'envie","Ce qui arrive au corps","Ce qui arrive aux pensées","Le cercle vicieux","Pourquoi ça arrive","Ce qui aide vraiment","Demander de l'aide, ou en proposer"]
f = lambda x: f"{int(x)//60}:{int(x)%60:02d}"
t, L = 0, []
for i, n in enumerate(N, 1): L.append(f"{f(t)} {n}"); t += D(i)
CH = "\n".join(L)
open("shorts/video-longue-depression-expliquee.md","w",encoding="utf-8",newline="\n").write(f'''# Vidéo longue « La dépression expliquée » (voix de Julien)

Durée {f(t)}, 1920×1080, 30 i/s. Script : `voix-julien/depression-explication/script.md`. Code : `src/expl/`.
Fichiers rendus (hors dépôt) : `depression-expliquee.mp4`, `miniature-depression-expliquee.png`.

## Titre

Dépression : pourquoi tout devient si difficile (ce n'est pas la volonté)

Autres idées : « La dépression n'est pas un manque de volonté » ; « Dépression : ce qui change dans l'envie, le corps et les pensées ».

## Description

```
Pourquoi une personne en dépression peut-elle aller travailler, et ne pas réussir à laver une assiette ? On pense souvent à un manque de volonté. Des chercheurs ont testé cette idée, et leurs résultats racontent autre chose.

Dans cette vidéo : ce que la dépression change dans l'envie, le corps et les pensées, pourquoi elle s'entretient, d'où elle vient, et ce qui aide à en sortir.

⏱️ CHAPITRES
{CH}

🆘 BESOIN D'AIDE ?
Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112.
Mon soutien psy (jusqu'à 12 séances par an) : https://www.info.gouv.fr/actualite/mon-soutien-psy-12-seances-remboursees-par-an

📚 SOURCES
• Signes, durée et traitements : HAS, 2017, https://www.has-sante.fr/upload/docs/application/pdf/2017-10/depression_adulte_recommandations_version_mel.pdf
• Expérience du bouton : Treadway et coll., 2012, https://pmc.ncbi.nlm.nih.gov/articles/PMC3730492
• Insomnie et risque de dépression : méta-analyse, 2016, https://bmcpsychiatry.biomedcentral.com/articles/10.1186/s12888-016-1075-3
• Attention et mémoire : https://pubmed.ncbi.nlm.nih.gov/24168753/
• Souvenirs moins précis : Sumner et coll., 2010, https://pmc.ncbi.nlm.nih.gov/articles/PMC2878838
• Part génétique : Sullivan et coll., 2000, https://pubmed.ncbi.nlm.nih.gov/11007705/
• Sérotonine : Moncrieff et coll., 2022, https://pubmed.ncbi.nlm.nih.gov/35854107/ (et sa critique : https://pmc.ncbi.nlm.nih.gov/articles/PMC10618084)
• Activation comportementale : Cochrane, 2020, https://cochrane.org/CD013305_behavioural-activation-therapy-depression-adults
• Antidépresseurs : Cipriani et coll., 2018, https://pubmed.ncbi.nlm.nih.gov/29477251/
• Activité physique : Noetel et coll., 2024, https://pmc.ncbi.nlm.nih.gov/articles/PMC10870815/
• Risque de nouvel épisode : https://pmc.ncbi.nlm.nih.gov/articles/PMC6237833
• Chiffres en France : Santé publique France, Baromètre 2024, https://www.santepubliquefrance.fr/presse/2025/resultats-du-barometre-2024-et-campagne-a-qui-ressemble-sante-publique-france-s-engage-pour-la-sante-mentale

ℹ️ Cette vidéo informe, elle ne pose pas de diagnostic et ne remplace pas l'avis d'un professionnel de santé.

#depression #santementale #psychologie
```

## Tags

dépression, comprendre la dépression, symptômes dépression, dépression ou tristesse, manque de volonté, fatigue dépression, perte de plaisir, anhédonie, activation comportementale, antidépresseurs, sérotonine, santé mentale, psychologie, 3114, Mon soutien psy, le cerveau expliqué

## Commentaire épinglé

```
Dans la dépression, qu'est-ce qui est le plus difficile à faire comprendre aux autres ? Dis-le en commentaire, si tu en as envie. Et si c'est dur en ce moment : 3114, gratuit, 24h/24. En cas d'urgence : 15 ou 112.
```

## Prompt : programmer la vidéo (Claude dans Chrome)

Avant : importer `depression-expliquee.mp4` dans YouTube Studio (il reste en brouillon) et avoir la miniature sur le PC.

```
Tu as accès à mon navigateur Chrome. Ouvre YouTube Studio (studio.youtube.com) sur ma chaîne « Le cerveau expliqué », onglet Contenu → Vidéos.

1. Trouve le brouillon « depression-expliquee » (environ 15 min 08). S'il n'y est pas ou s'il y en a deux, dis-le-moi et arrête-toi.
2. Regarde ce qui est déjà programmé le jeudi 24 décembre 2026. Si une autre vidéo sort entre 16 h 30 et 18 h 15, dis-le-moi et attends ma réponse.
3. Remplis le brouillon avec les textes de cette page, mot pour mot (sections Titre [première ligne], Description, Tags) :
https://raw.githubusercontent.com/julienduplouy90-wq/julienduplouy90-wq.github.io/claude/brave-bell-xbmxl6/chaine-sante-mentale/shorts/video-longue-depression-expliquee.md
4. Miniature : « miniature-depression-expliquee.png », dans Téléchargements. Si tu ne peux pas l'importer, demande-moi de le faire.
5. Audience : « Non, elle n'est pas conçue pour les enfants ». Catégorie : Éducation. Langue : français. Contenu modifié ou synthétique : Non (vraie voix, dessins animés). Pas de promotion rémunérée.
6. Visibilité : Programmer, jeudi 24 décembre 2026 à 17:30, heure de Paris. Vérifie que la vidéo apparaît « Programmé » à cette date.

Ne publie rien tout de suite en public, et ne modifie ni ne supprime aucune autre vidéo. À la fin, dis-moi le statut, la date et l'heure affichés.
```
''')
print("ok", f(t)); print(CH)
