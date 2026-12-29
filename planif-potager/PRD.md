# Mister Potager (ex-Planif'Potager) — cahier des charges (PRD)

> Problème à résoudre : **voir d'un coup d'œil ce que mon potager va donner cette saison** (quoi planter où, quand semer, combien récolter), sans compte, sans réglage, sur téléphone comme sur ordinateur.

Test appliqué à chaque fonctionnalité : *« si je la retire, l'app résout-elle encore le problème ? »* Si oui, elle sort de la V1.

## V1 — 5 fonctionnalités, pas une de plus

| # | Fonctionnalité | État |
|---|---|---|
| 1 | **Plan visuel** : planches sur une grille de 25 cm, on peint les cultures (36 légumes en photo), dessinées à leur place réelle : une tomate couvre 75 × 50 cm, une courgette 1 m², une courge 1,5 m², un poireau ou une laitue se pose dans un seul carré de 25 cm ; associations de deux légumes, en rangs ou au pied d'un gros plant | fait |
| 2 | **Calendrier selon le climat** : semis, plantation, récolte, recalés sur 9 climats français (gel de printemps et d'automne, été chaud, hiver rude, abri conseillé) ; option « Sous serre » par planche (serre ou tunnel non chauffé : printemps ~1 mois plus tôt, automne ~1 mois plus tard, +20 % pour les légumes d'été, salades évitées en juillet-août) | fait |
| 3 | **Récoltes estimées** : kg, valeur en € et m² cultivés, total et mois par mois | fait |
| 4 | **Alertes de voisinage** : cultures ennemies côte à côte signalées, amis et ennemis dans la fiche | fait |
| 5 | **Données à soi** : enregistrement automatique dans le navigateur, sauvegarde et chargement d'un fichier, fonctionne hors-ligne (PWA) | fait |

Confort d'utilisation (sans nouvelle fonctionnalité) : mode d'emploi au démarrage, bouton Annuler, recherche de légume, potager d'exemple avec « Partir d'un potager vide », fiche complète sur téléphone, climat trouvé par département et altitude dès l'accueil, mois au choix dans le calendrier.

## Hors cadre — volontairement repoussé

Ne pas l'ajouter, même si c'est rapide à coder :

- ~~comptes utilisateurs, synchronisation entre appareils~~ : décidé par l'utilisateur le 2026-12-25 (voir ci-dessous) ; toujours pas de base de données en ligne ;
- météo en temps réel, notifications et rappels ;
- journal des récoltes réelles, photos de son propre jardin ;
- partage social, commentaires, marketplace de graines ;
- ajout de variétés précises (on reste au niveau « tomate », « carotte », « pommier » ; la variété exacte se note dans le nom de l'élément) ;
- application native iOS ou Android.

Décisions de l'utilisateur du 2026-12-25 : l'app deviendra payante pour tous (paiement annuel sur le web, satisfait ou remboursé 30 jours, sans essai gratuit), et reste ouverte et gratuite tant que le paiement n'existe pas. Ajoutés : une question à l'ouverture (« Votre potager, c'est pour… ») avec e-mail facultatif (obligatoire depuis le 2026-12-26, voir plus bas), et un compte facultatif par e-mail (code à usage unique) pour retrouver ses potagers sur un autre appareil. L'app marche toujours sans compte. Paiement : plan dans `docs/PAIEMENT.md`, rien n'est construit ; aucun prix n'est affiché avant l'accord de l'utilisateur.

Décision de l'utilisateur du 2026-12-26 (v106) : répondre à la question d'ouverture et donner son e-mail deviennent obligatoires pour utiliser l'appli. La case « nouvelles et conseils » est obligatoire aussi : une seule liste, sans tri. Sans réseau ou serveur en panne, l'appli s'ouvre et redemande à la visite suivante.

Décision de l'utilisateur du 2026-12-28 (v132) : le compte devient obligatoire pour utiliser l'appli (e-mail, puis code à taper), aussi pour ceux qui étaient déjà entrés sans compte ; leur potager est gardé. Sans réseau, serveur en panne ou code qui ne part pas, l'appli s'ouvre et redemande à la visite suivante. Remplace le « compte facultatif » du 2026-12-25. Le même jour (v133), à sa demande, l'ordre s'inverse : on s'inscrit, on entre tout de suite, puis on tape le code pour valider ; un rappel reste affiché jusque-là.

Décision de l'utilisateur du 2026-12-29 (v134) : on peut partir de son adresse, écrite sur la page de présentation. Le visiteur voit son terrain vu du ciel et le dessine d'abord ; les deux questions et l'e-mail viennent juste après. « Commencer sans adresse » garde l'ordre d'avant. L'adresse n'est jamais enregistrée.

Décision de l'utilisateur du 2026-12-29 (v136) : avec son adresse, le visiteur trouve aussitôt un potager d'exemple planté dans son jardin (12 m², moins si la place manque, légumes courants, selon son climat et le mois). Un bandeau le dit : « Le garder » ou « L'enlever ».

Décision de l'utilisateur du 2026-12-29 (v137) : ce que l'appli reconnaît doit être logique (terrasse collée à la maison, allée d'un point à un autre) et le potager proposé va sur une zone libre et bien ensoleillée, hors de l'ombre de la maison. Précision du même jour (v138) : les sols proches de la maison touchent ses murs, une allée droite visible dans la pelouse est gardée même si elle s'arrête au milieu, et mieux vaut des formes trop uniformes que bizarres. Règle confirmée (v139) : une terrasse ou une allée proche d'un bâtiment, maison ou abri, le touche toujours, sans vide.

Décision de l'utilisateur du 2026-12-27 (v126) : une deuxième question à l'entrée, le niveau du jardinier (débutant, intermédiaire, avancé).

Décision de l'utilisateur du 2026-12-27 (v127) : « Ma progression », un jeu sobre qui récompense ce qui est fait au jardin, jamais le temps passé dans l'app (`docs/JEU.md`).

Exception décidée par l'utilisateur (2026-12-23) : une liste d'attente pour une future version complète (`complete.js`, `attente.php`), afin de mesurer l'intérêt. Le même jour, l'utilisateur a demandé de développer cette version complète, une fonction à la fois (ordre dans `docs/AVANCEMENT.md`), en aperçu réservé (`?complete=1`). Le paiement reste hors cadre tant que l'intérêt n'est pas mesuré.

## V2 — une fois la V1 en ligne et utilisée

À reprendre **une par une**, seulement si l'usage le demande :

1. **Mode « Au jardin »** (choisi par l'utilisateur le 2026-12-19, **fait**) : écran ouvert en un geste au potager, téléphone en main.
   - « Cette semaine » : quoi semer, planter, récolter maintenant dans son climat, même sans plan dessiné ; un toucher sur un légume dit s'il est encore temps. Semis au chaud et en place séparés. « C'est fait » coche un semis ou une plantation (sans rappel ni notification).
   - Carnet de récolte en deux touches (légume, puis quantité) : kilos de la saison et économies cumulées, face aux récoltes estimées ; date modifiable, historique complet par année.
2. Rotation sur plusieurs années : **fait** (v42).
3. Impression du plan : **fait** (v42).
4. Cultures personnalisées (nom, photo, dates, rendement).
- **Jardin à l'échelle** (choisi par l'utilisateur le 2026-12-23) : plan du terrain vu du dessus, maison, allées, arbres, serre et planches à leurs vraies mesures. Conception : `docs/JARDIN-A-L-ECHELLE.md`. Construit (v27). Complété (v29) par les bacs ronds, les petits fruits, la vigne, les fruitiers et les légumes sur treillis. Vigne et kiwi (v121, demande du 2026-12-27) : l'écart entre les pieds se règle dès la pose, les pieds sont montrés à leur place sur le plan et en 3D.
- **Reconnaissance vue du ciel** (demandée par l'utilisateur le 2026-12-27, v123, « notre gros atout ») : à partir d'une adresse, l'app propose maison, abris, arbres, haies, allées, terrasses, piscine, clôtures et portails à leurs vraies mesures. Toujours une proposition montrée sur la photo, à corriger d'un toucher avant de la poser. Données publiques de l'IGN, calcul sur l'appareil, aucune IA payante. À améliorer « grandement » (demande du 2026-12-29, v135) : l'app s'appuie aussi sur la carte du sol de l'IGN et reconnaît les serres et les mares ; l'utilisateur juge les résultats sur des planches avant/après.
- **Sol et exposition** (demandé par l'utilisateur le 2026-12-23, v34) : par planche ou bac, type de sol, couches d'une lasagne, apports datés, ensoleillement. Aide-mémoire, sans effet sur les dates ni les kilos ; l'exposition déclenche une alerte quand un légume manquera de soleil (v35).
- **Page de simulation** (demandée par l'utilisateur le 2026-12-26) : page à part, hors de l'appli, pour ses vidéos courtes. Une adresse au hasard, la photo qui prend du relief, ce que l'app reconnaît, le potager créé automatiquement, l'année en 3D avec les kilos et les euros.
- **Vue 3D** (demandée par l'utilisateur le 2026-12-26, v84) : le plan en volumes, qu'on fait tourner d'un doigt et qu'on zoome ou déplace à deux doigts (v124), pour se projeter et pour ses vidéos. Toucher un élément dit ce que c'est ou ce qui y est planté (v92). On n'y modifie rien, tout se change sur le plan (la v87 permettait d'y déplacer, tourner ou supprimer un élément ; retiré en v92 à la demande de l'utilisateur, le 2026-12-26). Le vent, la pluie, la neige, le gel ou la chaleur du moment dans la commune s'y voient, et les poules y vivent (v94, demandé le 2026-12-26). Seule bibliothèque du projet (Three.js, dans `vendor/`), choisie par l'utilisateur. « Figer » arrête le mouvement et passe en pleine netteté (v95). « Mois par mois » montre le jardin à chaque période de l'année, aux dates du calendrier (v96). Matières, feuilles et ciel sont de vraies photos, et l'image figée s'affine jusqu'à un rendu photo (v120).
- **Mes dépenses** (demandé par l'utilisateur le 2026-12-26, v97) : ce que coûte le potager chaque année, avec l'amortissement de ce qui dure, face à la valeur des récoltes. Conception et limites : `docs/DEPENSES.md`.
- **Et après ?** (accepté par l'utilisateur le 2026-12-26, v119) : un deuxième légume prend la place du premier la même année. Propositions selon le climat, la serre, la famille, les voisins et la place ; compté dans le calendrier, les graines, les récoltes, l'eau, le dossier et la vue mois par mois. Une seule suite par légume et par planche ; pas de « et avant ? ». Moteur et écran : `apres.js`.
- **Historique du jardin** (demandé par l'utilisateur le 2026-12-23, v35) : tout ce qui change s'écrit tout seul, avec sa date, sur l'appareil. Annuler l'efface aussi ; pas de saisie à la main (les notes servent à ça).
- **Bacs et planches** (v36, demandé le 2026-12-23) : une planche est à même le sol ; un bac a des bords, rectangulaire ou rond, et une profondeur. On passe de l'un à l'autre en un clic, « au sol », « bac » ou « bac surélevé » (v41).
- **Options Plus** (demandées par l'utilisateur le 2026-12-23, v42), sans paiement pour l'instant : plan de l'année suivante (`ranger.js`, `suite.js`), « Fais-moi mon potager » d'après les convives, la place et les goûts (`suite.js`), dossier PDF fabriqué sur l'appareil (`dossier.js`). Rien n'est changé dans le plan avant l'accord.
- **Points cardinaux** (demandé par l'utilisateur le 2026-12-23, v43) : on indique où est le nord du terrain ; une petite boussole discrète l'indique et tourne avec le plan (v45 : plus de lettres au bord). Repère seulement, sans calcul d'ensoleillement.
- **Quantités à semer et à planter** (demandé le 2026-12-23, v48) : déduites du plan, avec distances et graines par trou.
- **Plusieurs potagers** (demandé le 2026-12-23, v44) : créer, renommer, supprimer, passer de l'un à l'autre ; chacun son plan, son carnet, ses notes. Sur l'appareil seulement.
- **Démarrage du potager** (demandé le 2026-12-23, v49) : un mois de démarrage par potager ; dates, quantités, récoltes et proposition en tiennent compte la première année.
- **Fais-moi mon potager, questions en plus** (demandé le 2026-12-23, v44) : formes et tailles de bacs mélangées, façon de cultiver, treillis, aménagements.
- **Eau** (demandé le 2026-12-23, v43) : récupérateur rond ou carré, capacité en litres, stock conseillé selon tout ce qui est au jardin.
- **Proposition sur jardin carré, mois par mois** (demandé le 2026-12-23, v43), avec taille des planches au choix. « Préparer l'année suivante » retiré de l'écran le même jour, à revoir.
- **Tourner le plan** (v41) : à deux doigts, ou bouton ↻ sur ordinateur ; seule la vue tourne.
- **Protections** (v36) : voile d'hivernage, voile de forçage, tunnel nantais, filet anti-insectes sur une planche, avec des conseils selon le légume, la saison et le climat. Données dans `protege.js`, sources dans `docs/SOURCES.md`.
- **Historique précis** (v36) : quantité, variété, planche et nombre de pièces récoltées.
- **Placement logique** (v36) : un élément ajouté est proposé à l'endroit le plus sensé (bacs près des bacs, arbres au large, haie en bordure), puis se déplace à la main.
- **Poulailler** (v40, demandé par l'utilisateur) : un parc et son abri sur le plan, avec le nombre de poules, la taille conseillée et des conseils. Données dans `poules.js`.
- **Récoltes réalisées** (v39) : dans l'onglet Récoltes, à côté des récoltes à venir, avec le détail par variété.
- **Mètre et surfaces** (v36) : deux points pour une distance, trois ou plus pour une surface ; surfaces du jardin par type d'élément. Les mesures ne sont pas gardées.
- **Préparer le plan à la voix** (demandé par l'utilisateur le 2026-12-23, v34) : enlever, remplacer, vider, prévoir. Ne coche rien comme fait.
- **Variétés** (demandé par l'utilisateur le 2026-12-23, v33) : facultatives, pour tous les légumes. Elles ne changent ni les dates, ni la place, ni les kilos, qui restent ceux du légume.
- **Notes** (demandé par l'utilisateur le 2026-12-23, v32) : datées, ou attachées à un élément du plan. Texte seul, sans photo.
- **Dire ce que j'ai fait** (demandé par l'utilisateur le 2026-12-23, v31) : récoltes, plantations et semis dictés au clavier du téléphone. Sur ordinateur, un mode d'emploi de la dictée du système (Windows + H, menu Édition sur Mac) ; le bouton « Parler » de la v37 a été retiré à la demande de l'utilisateur (v38). Pas de bouton micro dans l'app sur téléphone : la reconnaissance vocale du navigateur est signalée en panne dans les apps de l'écran d'accueil iPhone. Suite possible : ajouter les éléments du jardin à la voix. Depuis la v33 : calculs dits à l'oral, poids estimés signalés comme tels, et création de planches ou bacs (pas des autres éléments).

## Stack

| Besoin | Choix | Pourquoi |
|---|---|---|
| Code | HTML, CSS, JavaScript sans build ni dépendance | rien à installer, rien à casser |
| Données | `localStorage` du navigateur (clé `planif-potager-v2`) ; avec un compte facultatif, une copie en ligne : un fichier par compte sur l'hébergement Hostinger, hors de `public_html` (`compte.php`) | 0 € de plus, pas de base de données ni de nouveau service |
| Sauvegarde du code | Git + GitHub (ce dépôt) | points de sauvegarde, retour arrière |
| Aperçu avant validation | artifact Claude de l'app, mis à jour à chaque étape | équivalent du lien de preview |
| Mise en ligne | Hostinger (hébergement déjà payé) ; GitHub Pages en secours | 0 € de plus ; Netlify non nécessaire |
| Photos | WebP 192 px dans `img/`, sources libres créditées dans `credits.js` | légères, légales |
