# Short — « La schizophrénie, ce n'est PAS une double personnalité »

Format : vertical 1080×1920, 40 s, **voix off féminine** + sous-titres dynamiques (le mot prononcé passe en rouge).
Code : `src/short/Schizophrenie.tsx` · composition `Short-Schizophrenie` · rendu `out/short-schizophrenie.mp4`.

## Couche motion (v2, `src/short/fx.tsx`)
- **Trait qui « tremble »** (filtre SVG re-tiré toutes les 3 images) + **ombre papier découpé** sur tout le dessin.
- **Entrées de plan** variées : coup de fouet latéral avec flou, zoom, chute avec rebond, « punch ». Aussi sur les coupes internes.
- **Titres lettre par lettre** (chaque lettre tombe avec rebond).
- **Sous-titres karaoké** : chaque mot apparaît quand il est dit, le mot en cours est rouge et souligné à la main ; mots clés en rouge et plus gros.
- **Éclats d'encre et étincelles** sur les moments forts ; lignes de vitesse pendant la plongée de l'iceberg.
- **Plume vivant** : il cligne des yeux, respire, a **toujours une bouche**.
- **Bruitages** faits maison (`sfx_gen.py`) : whip, swish, riser, subboom, stamp, whisper, glitch, deflate, brick, ding1-2-3 (gamme montante), creak, sparkle, type, pop2, pulse.

## Voix off
- Texte : `vo/schizophrenie.txt` (une phrase par ligne).
- Générée gratuitement avec `vo_build.py` (voix neuronale Microsoft Edge `fr-FR-VivienneMultilingualNeural`, +12 %), phrase par phrase, recollée avec des pauses de 0,22 s.
- `vo_build.py` écrit `src/data/schizophrenie.vo.json` (phrases + mots horodatés) : **les plans et les sous-titres se recalent tout seuls** si on modifie le texte ou la voix.
- Pour essayer une autre voix : `python vo_build.py vo/schizophrenie.txt public/vo-schizophrenie.mp3 --voice fr-FR-DeniseNeural` (ou `fr-FR-EloiseNeural`), puis relancer le rendu.
- Pour une voix ElevenLabs/Gemini plus tard : remplacer `public/vo-schizophrenie.mp3`, puis refaire l'horodatage avec `transcribe.py --text`.

## Pourquoi ce script doit performer
| Levier | Où |
|---|---|
| Accroche qui casse un cliché en < 1 s (« DOUBLE PERSONNALITÉ ? » + tampon FAUX) | 0:00–0:03 |
| Une idée par phrase, une image par idée, coupe toutes les 1 à 2,5 s | tout le long |
| Relance d'attention à mi-parcours (« une partie dont on ne parle presque jamais » + plongée sous l'iceberg) | 0:11 |
| Chiffres simples et visuels (1 sur 100, 15–25 ans) | 0:20 |
| Deuxième cliché démonté (dangerosité) → partage | 0:24 |
| Fin qui reboucle sur le début (même visage coupé en deux) + question directe → revisionnage et commentaires | 0:35 |
| Sous-titres incrustés (la majorité regarde sans le son) | tout le long |

## Script et plans
| Temps | Voix off | Image |
|---|---|---|
| 0:00 | La schizophrénie, ce n'est pas avoir deux personnalités. | Visage coupé en deux, tampon FAUX |
| 0:03 | C'est un cerveau qui a du mal à trier ce qui est réel. | Objets qui tombent dans les mauvais bacs « RÉEL / PAS RÉEL » |
| 0:06 | Ça peut être entendre des voix que personne d'autre n'entend. | Bulles de chuchotement ; plan large : l'ami n'entend rien |
| 0:09 | Ou être sûr de choses fausses, comme être surveillé. | « sûr à 100 % » puis des yeux partout |
| 0:11 | Mais il y a une partie dont on ne parle presque jamais. | Iceberg : plongée sous l'eau, « LA PARTIE CACHÉE » |
| 0:14 | Plus aucune énergie, plus aucune envie, et on se coupe des autres. | Batterie qui se vide · cœur qui se dégonfle · mur |
| 0:18 | Du mal à se concentrer, à retenir. | Les lettres s'envolent du livre |
| 0:20 | Ça touche près d'une personne sur cent, souvent entre quinze et vingt-cinq ans. | Grille de 100, un rond rouge · frise des âges |
| 0:24 | Et non, ça ne rend pas dangereux : … bien plus souvent victimes qu'agresseurs. | « DANGEREUX ? » barré · balance |
| 0:28 | Ça se soigne : traitement, thérapie, accompagnement. | Trois cases cochées sur les mots |
| 0:32 | Beaucoup étudient, travaillent, vivent leur vie. | Toque · ordinateur · Plume qui marche au soleil |
| 0:35 | Alors… toi aussi, tu pensais que c'était deux personnalités ? | Retour au visage coupé, « Et toi ? » |
| 0:38 | — | « Dis-le en commentaire » · 3114 · « Info, pas un diagnostic. » |

## Faits et sources (à mettre en description)
- Pas de « double personnalité » : c'est une confusion fréquente avec le trouble dissociatif de l'identité — Inserm, dossier « Schizophrénie ».
- Symptômes positifs (hallucinations, idées délirantes), négatifs (perte d'énergie et d'envie, retrait social) et cognitifs (attention, mémoire) — Inserm ; HAS.
- Environ 0,7 à 1 % de la population ; début le plus souvent entre 15 et 25 ans — Inserm.
- Les personnes concernées sont plus souvent victimes qu'auteures de violences — Psycom ; Inserm.
- Prise en charge : traitement, psychothérapie, réhabilitation psychosociale ; le rétablissement est possible — HAS ; Psycom.

**À vérifier par un professionnel de santé avant publication.**

## Titre (≤ 50 caractères) — 3 options
1. La schizophrénie, ce n'est PAS ça 🧠
2. Non, ce n'est pas une double personnalité
3. Ce que personne ne dit sur la schizophrénie

## Description YouTube
```
La schizophrénie, ce n'est pas une double personnalité. Voici ce que c'est vraiment, en 40 secondes.

👉 Tu vis avec une schizophrénie, une dépression ou une bipolarité ? Callyope cherche des personnes de 18 à 65 ans pour tester son application de suivi en psychiatrie (20 min en visio, du 4 au 9 janvier). Infos et réservation dans le commentaire épinglé.

Sources :
- Inserm, dossier Schizophrénie
- Haute Autorité de Santé (HAS)
- Psycom, Schizophrénies

Cette vidéo informe, elle ne pose pas de diagnostic. Si tu te poses des questions, parles-en à un médecin.

Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112.

Collaboration rémunérée avec Callyope.

#schizophrénie #santémentale #psychologie #shorts
```

## Commentaire épinglé (groupe schizophrénie → carte-cadeau mentionnée)
```
📣 Callyope développe une application pour améliorer le suivi en psychiatrie. Tu vis avec une schizophrénie (ou une dépression), tu as entre 18 et 65 ans et tu parles français ? Du 4 au 9 janvier, tu peux participer à un test de 20 minutes en visio : tu lis un court document, tu découvres l'application et tu expliques ce qui te paraît clair ou difficile à utiliser. Une carte-cadeau de 50 € est offerte pour ta participation. C'est volontaire et tu peux arrêter à tout moment.
Réserve ton créneau avec ton adresse e-mail : https://calendar.app.google/SMAUHAhoxotivHD4A
(Collaboration rémunérée avec Callyope)
```

## Avant de publier
- Cocher **« Contient une promotion payée »** dans YouTube Studio (collaboration rémunérée avec Callyope).
- Contenu modifié/synthétique : la voix est une **voix de synthèse** réaliste → répondre **Oui** à la question « contenu modifié ou synthétique » pour être en règle.
- Les liens ne sont pas cliquables dans les descriptions et commentaires de Shorts : mets aussi le lien de réservation dans les liens de ta chaîne (À propos), et dis « lien sur ma chaîne » si besoin. Un lien court à ton nom (ex. une redirection sur ton domaine) est plus simple à recopier.
- Musique : la piste provisoire (`MUSIC_SCHIZO`, volume 0,1) est à remplacer par un morceau calme de la bibliothèque audio YouTube.
