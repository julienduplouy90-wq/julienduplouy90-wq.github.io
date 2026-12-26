# Avancement — La Vague

| Étape | État | Date |
|---|---|---|
| 1. Décrire | fait en conversation, repris dans `PRD.md` | 2026-12-25 |
| 2. Cadrer | `PRD.md` et `BACKLOG.md` écrits, relus et complétés par les réponses du porteur du projet ; validés par le porteur du projet, nom « Tiens la vague » | 2026-12-25 |
| 3 à 5 | plan de la phase 1 écrit (`PLAN-PHASE-1.md`), **à valider** ; essai jetable (phase 0) à tester sur téléphone | 2026-12-25 |
| 6 | pas commencé | |

## Essai jetable (phase 0)

- 2026-12-25, essai 1 : une mer qui monte et retombe sous le pouce. Retour du porteur du projet : pas convaincu.
- 2026-12-25, essai 2, idée du porteur du projet : **un surfeur**. Tant que le pouce appuie, il rame de plus en plus vite, prend la vague, et elle grossit ; il enchaîne virages, sauts et tubes. But : faire oublier l'envie. Ajout proposé : glisser le pouce le guide. À tester sur téléphone. Si cette version est retenue, la section 4 du `PRD.md` et les tâches 1 à 3 du plan sont à réécrire.
- Retour sur l'essai 2 : « franchement bien ». Demande : améliorer la qualité visuelle, le réalisme et l'envie de rester appuyé.
- 2026-12-25, essai 3 : le surfeur dans une **vraie vague en 3D** (three.js r128 embarqué, 603 Ko, WebGL2 nécessaire). Pour donner envie de tenir : cinq décors qui se suivent (aube, grand bleu, heure dorée, ciel en feu, nuit phosphorescente), le suivant étant annoncé ; un multiplicateur qui monte toutes les 20 s et retombe à ×1 si le pouce se lève ; des lumières à attraper ; un son facultatif ; une photo du meilleur moment à la fin. Garde-fous conservés : la vague s'arrête à 3 minutes, pas de série quotidienne, pas de reproche à la chute. Gestes contrôlés dans un navigateur de bureau ; **fluidité, écran allumé et son restent à tester sur un vrai téléphone**.
- Retour sur l'essai 3 : « mieux ». Bug : le surfeur passe parfois derrière la vague. Demandes : pas de femme comme personnage, et des figures à faire avec d'autres doigts pendant les 3 minutes.
- 2026-12-25, essai 4 : bug corrigé (l'orientation s'inversait quand la vague surplombe ; contrôle sur 270 relevés par format : plus aucun où il est caché, contre plus de 30 avec l'ancien calcul) ; surfeur homme, barbu, en short. **Règle des figures** : le pouce tient, un autre doigt posé fait sauter, et son geste choisit la figure (côté : 360 ; haut : salto arrière ; bas : salto avant ; gardé : grab ; deux autres doigts : Superman ; dans le tube : main dans la vague). Jusqu'à 4 figures par saut, points multipliés par leur nombre. Une figure ne fait jamais tomber : seul lâcher casse la vague. Les figures s'apprennent une par une, pendant la vague. Reste à tester sur un vrai téléphone.
- Retour sur l'essai 4 : jambes à l'envers quand le surfeur est allongé ; demande de plus de réalisme.
- 2026-12-26, essai 5 : jambes corrigées, et le mannequin en tubes est remplacé par un **vrai corps humain** (muscles, visage, mains, pieds, barbe, short et lycra), animé par un squelette. Source : données MakeHuman, **CC0 (domaine public), utilisables dans une app payante**, prises dans le paquet npm `ara3d-data` 1.4.0 (`assets/LICENSE.txt`) ; aucun code de ce paquet n'est utilisé. Fichier du corps : environ 1 Mo, textures comprises. À surveiller au test sur téléphone : temps de chargement et fluidité.
- Retour sur l'essai 5 : « pas mal, mais là on a créé un jeu, pas une appli anti-porno ». **Décidé :** le jeu devient le bouton d'urgence de l'appli ; l'accueil parle clairement du porno, et seul le défi partagé reste neutre (le PRD, sections 4 et 5, est à réécrire dans ce sens).
- 2026-12-26, essai 6 : le chemin complet. Avant : force de l'envie, urgence (si c'est urgent, on surfe tout de suite), ce qu'on ressent. Après : les mêmes questions, l'évolution, le déclencheur, puis une chose à faire loin du téléphone. « Mes envies » : heures à risque, plan, évolution, notes gardées sur l'appareil. « J'ai craqué » sans remise à zéro. Points retirés de l'écran. Dans la vague, le pouce fait avancer ou reculer le surfeur, qui entre dans le tube et en sort quand on veut.
- Netteté corrigée : une page bridée à 30 images par seconde était prise pour un téléphone lent, et l'image restait floue.
- Appui trouvé : dans une petite étude (31 étudiants), trois minutes de Tetris ont fait baisser la force de diverses envies d'environ 14 points de pourcentage. Notre jeu, lui, n'a pas été étudié, et ces résultats ne portent pas sur le porno en particulier : https://researchportal.plymouth.ac.uk/en/publications/playing-tetris-decreases-drug-and-other-cravings-in-real-world-se-2/
