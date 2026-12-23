# Avancement — Planif'Potager

| Étape | État | Date |
|---|---|---|
| 1. Décrire | fait (cahier des charges écrit à partir des échanges) | 2026-12-19 |
| 2. Cadrer | fait : `PRD.md` (V1, hors cadre, V2, stack) | 2026-12-19 |
| 3. Outils | GitHub + Hostinger, rien d'autre (pas de base de données) | 2026-12-19 |
| 4. Git et règles | fait : `CLAUDE.md`, pull request n°4 fusionnée dans `main` | 2026-12-19 |
| 5. Construire | V1 complète (5 fonctionnalités) | 2026-12-19 |
| 6. Mettre en ligne | en ligne sur https://vintage-teal-wasp-29.hostingersite.com/ (sous-domaine gratuit, noindex) | 2026-12-19 |

## Après la mise en ligne

- 2026-12-19 : vérification complète (ordinateur, iPhone, petit Android), aucun bug bloquant. 5 corrections d'ergonomie en ligne (PR n°6) : mode d'emploi au démarrage, calendrier des 12 mois sur téléphone, boutons tactiles plus grands, fondu sur la liste des légumes, photos dans le calendrier et l'alerte.
- 2026-12-19 : option « Sous serre » par planche, demandée par l'utilisateur (dates et rendements ajustés). Bouton Annuler, recherche de légume, potager d'exemple avec « Partir d'un potager vide », fiche complète sur téléphone.
- 2026-12-19 : V2 n°1, mode « Au jardin » : premier onglet, ouvert d'office sur téléphone. « Cette semaine » (quoi semer, planter, récolter ; un toucher dit s'il est encore temps) et carnet de récolte en deux touches (poids en gros boutons, kilos, économies, % de l'estimation). Données : `recoltes` optionnel dans la sauvegarde, gardé par « Tout effacer » et l'import.
- 2026-12-23 : grande révision (v20), mise en ligne validée par l'utilisateur. Doigt : glisser de haut en bas fait défiler le plan sans planter. Accueil par département. Semis au chaud et en place séparés, tâches à cocher. Carnet par année, date modifiable. Hors-ligne complet dès la première visite (photos, police locale). Icône d'écran d'accueil. Sauvegardes vérifiées à la lecture. Liste de légumes moins haute sur téléphone.
- 2026-12-23 : retour utilisateur « pas responsive sur Safari » (v21). Contrôle dans WebKit, 7 tailles d'écran : en-tête cassé sous 350 px, boutons coupés, téléphone couché et tablette mal exploités, corrigés. Mise en ligne validée ; l'utilisateur a précisé : champs département et altitude superposés à l'accueil, désormais l'un sous l'autre. Captures : iPhone avec affichage agrandi (~150 %, environ 260 points de large), jamais testé avant ; toutes les vues adaptées à cette largeur, barre des légumes et bandeau réduits sur le plan. Toujours tester aussi à 260 × 565.
- 2026-12-23 : retour utilisateur « fiche difficile à comprendre » (v22) : fiche refaite en phrases (Quand, Quelle place, À planter à côté, À ne pas mettre à côté), ouverte en haut et non plus en bas. Mise en ligne validée.
- 2026-12-23 (v23), demandes de l'utilisateur : fiche sur un seul écran (année en frise, voisins sur deux colonnes, bascule plein air / serre) ; plan à la vraie taille des légumes, calculée depuis la densité `dens` (fonctions `emprise`, `forme`, `plants` ; le format enregistré ne change pas). Les gros plants posés case par case dans d'anciens plans sont signalés « à l'étroit ». Mise en ligne validée.
- 2026-12-23 (v24), demandes de l'utilisateur : « que chaque culture soit parfaitement adaptée ». Grille passée de 50 à 25 cm (`grille: 25` dans les données, conversion des anciens plans par `affiner()`), place réelle de chaque légume (`place`), densités et rendements revus d'après des sources publiées (`docs/SOURCES.md`), récolte des légumes d'été moins optimiste au Sud. Nouveau logo (jeune pousse). Mise en ligne validée.
- 2026-12-23 (v25), « je ne comprends pas les chiffres au-dessus du graphique » : titre « Kilos à récolter chaque mois », unité sous chaque chiffre, phrase du pic corrigée quand plusieurs mois se valent. Mise en ligne validée.
- 2026-12-23 (v26), demande de l'utilisateur : échelle des kilos à gauche du graphique, à la place des chiffres au-dessus des barres. Mise en ligne validée.
- 2026-12-23 (v27), demandes de l'utilisateur : jardin entier à l'échelle (`jardin.js`, données `terrain`, `objets`, et `x`, `y`, `rot` sur les planches), et sélection puis aperçu avant tout ajout, dans le jardin comme dans les planches. Mise en ligne validée (PR n°18).
- 2026-12-23 (v28), « le logo, je préférais la tomate » : logo tomate à la place de la pousse. « Même à un doigt ça zoome » : doigts comptés d'après l'écran (`touches`), un relâchement non signalé par l'iPhone ne déclenche plus le zoom. Mise en ligne validée.
- 2026-12-23 (v29), demandes de l'utilisateur : téléphone couché (une ligne d'onglets, outils à gauche, plan à droite) ; bacs ronds plantables (`rond` sur une planche) ; petits fruits, vigne, fruitiers par espèce avec taille adulte et période de récolte (`ESPECES` dans `jardin.js`) ; concombre, courge, melon et haricot sur treillis (`GRIMPANTS` dans `data.js`). Fruits non comptés dans les récoltes. Mise en ligne validée.
- 2026-12-23 (v30), demande de l'utilisateur : banc en bois, pierre, métal ou autre (150 × 50 cm, modifiable). Mise en ligne validée.
- 2026-12-23 (v31), demandes de l'utilisateur : « je ne peux pas descendre plus bas » → la carte défile jusqu'en bas malgré le panneau, avance quand on tient un élément près du bord, le panneau s'efface pendant le geste, la poignée s'écarte des petits éléments. « Dire ce que j'ai fait » (`voix.js`) : récoltes, plantations et semis dictés avec le micro du clavier, validés avant d'être notés, compris sur l'appareil. Nouveaux éléments : arbustes, fraisier, rhubarbe, robinet, prise électrique, mare ou bassin. Mise en ligne validée.
- 2026-12-23 (v32), demande de l'utilisateur : notes datées dans « Au jardin » (`notes`), et note attachée à un élément du plan (champ `note`), signalée par un papier jaune. Mise en ligne validée.
- 2026-12-23 (v33), demandes de l'utilisateur : 282 variétés réparties sur tous les légumes, plus la sienne à écrire (`varietes.js`, identifiant `tomate~Noire de Crimée`, champ `v` au carnet), choisies à la plantation, sur un plant en place, à la récolte ou à la voix. Correction : dans une planche tournée, les plants étaient dessinés tête en bas ; ils restent droits à l'écran. Voix : « planche numéro un », « n° 1 » et « la première planche » compris. La voix comprend des centaines de tournures (gestes, contenants, fractions, additions, « 3 courgettes de 50 g » = 150 g, poids estimé quand seules des pièces sont dites, correction « non, 3 kilos ») et crée une planche (« nouvelle planche de 2 m sur 1,80 m à côté de la maison »), posée au plus près de l'élément cité, sinon au milieu. « Annuler » et « Refaire » sur la carte (50 étapes, tant que l'appli reste ouverte). Mise en ligne validée.
- 2026-12-23 (v34), retour de l'utilisateur : deux planches pouvaient porter le même numéro après une suppression, et la voix visait la première. Une nouvelle planche prend le plus grand numéro + 1 ; les doublons déjà enregistrés sont renumérotés à l'ouverture. Aussi, à sa demande : la voix enlève, remplace, vide et prévoit (sans cocher « fait »), avec un bouton « Dire » sur la carte et dans une planche ; sol, couches de lasagne, apports datés et exposition par planche (`sol.js`) ; puits ; robinet et prise plus petits ; liste des éléments dépliable (« Tout voir », les arbustes n'étaient pas trouvés). Mise en ligne validée.
- 2026-12-23 (v35), demandes de l'utilisateur : alerte quand un légume manque de soleil selon l'exposition de sa planche (carte, planche, fenêtre « Sol », aperçu et voix) ; affichage environ 15 % plus petit sur très petit écran (iPhone en affichage agrandi) ; historique automatique du jardin (`journal.js`, carte « Historique » d'« Au jardin », gardé sur l'appareil et dans la sauvegarde) ; suppression à la voix d'une planche ou d'un élément entier (« j'ai supprimé la mare »). Mise en ligne validée par l'utilisateur.

- **Version 36** : bacs de culture distincts des planches au sol (rectangulaires ou ronds, avec profondeur) ; protections posées sur les planches (voile d'hivernage, voile de forçage, tunnel nantais, filet anti-insectes) et conseils selon le légume, la saison et le climat ; historique précis (quantité, variété, planche, nombre de pièces) ; placement logique des éléments ajoutés ; mètre (distances et surfaces) et tableau des surfaces du jardin. Mise en ligne validée le 2026-12-23.
- **Version 37** : bouton « Parler » dans « Dire » sur ordinateur (Chrome, Edge, Safari) ; ailleurs, le raccourci de dictée du système est indiqué. Mise en ligne validée le 2026-12-23.
- **Version 38** : bouton « Parler » retiré à la demande de l'utilisateur, remplacé par un mode d'emploi de la dictée selon l'ordinateur. Mise en ligne validée le 2026-12-23.
- **Version 39** : onglet Récoltes en deux vues, « À venir » et « Déjà récolté » (par mois, par légume et par variété, avec les dates) ; toutes les variétés proposées en notant une récolte. Mise en ligne validée le 2026-12-23.
- **Version 40** : poulailler sur le plan (nombre de poules, coq, taille de parc conseillée, abri, perchoirs, pondoirs, eau, nourriture, œufs, règles à connaître). Mise en ligne validée le 23 décembre 2026.
- **Version 41** : « Au sol », « Bac » ou « Bac surélevé » en un clic sur la planche, et pour toutes les autres d'un coup. Le plan tourne avec deux doigts (bouton ↻ sur ordinateur), la petite boussole le remet droit. Mise en ligne validée le 2026-12-23.
- **Version 42** : trois nouveautés, sans mention de prix dans l'appli : plan de l'année suivante avec rotation, « Fais-moi mon potager », dossier PDF à imprimer. Mise en ligne validée le 2026-12-23.
- **Version 43** : direction du nord réglable ; N, E, S, O affichés au bord du terrain, sur le plan et dans le dossier imprimé. Mise en ligne à valider.

## Reste à faire

- Faire tester l'app par 2 ou 3 personnes et noter leurs retours dans `docs/BACKLOG.md`.
- Corriger les bugs remontés (une pull request chacun), puis seulement partager plus largement.
- Plus tard, si l'usage le demande : V2 du PRD, une fonctionnalité à la fois. Nom de domaine : optionnel.

## Redéployer après un changement validé

`NODE_USE_ENV_PROXY=1 node planif-potager/deploy-hostinger.mjs` (le domaine est noté dans `hostinger.json`).
