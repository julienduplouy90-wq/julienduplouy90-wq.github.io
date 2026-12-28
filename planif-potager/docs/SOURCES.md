# D'où viennent les chiffres

Consultées le 2026-12-23.

**Écartements** (`place`, `dens` dans `data.js`)
- Les Formations du Jardinier Bio, *Distances et profondeurs de semis* : https://www.un-jardin-bio.com/wp-content/uploads/2014/09/distances-profondeurs-semis.pdf
- Calendrier des semis 2022 (Belgique), colonne « distance de plantation » : https://natpro.be/wp-content/uploads/2024/08/CET-CalendrierDesSemis-2022-Web.pdf
- Pro-Mix, fiche-conseil potager : https://www.promixgardening.com/sites/promix/files/2024-04/pmx-fiche-conseil-pour-plantation-au-potager.pdf

**Rendements** (`rdt`)
- Les Formations du Jardinier Bio, *Surfaces de cultures pour 30 familles* (rendement moyen à l'are, culture extensive) : https://www.un-jardin-bio.com/wp-content/uploads/filebase/doc-pdf-espace-privilege/maraichage/surfaces-cultures-30familles.pdf
- Ferme de Sainte Marthe, *Le rendement des légumes* (fourchettes hautes) : https://www.fermedesaintemarthe.com/blogs/techniques-de-culture-au-potager/le-rendement-des-legumes

Quand les sources divergent, la valeur retenue est prudente. Arrondis : la grille fait 25 cm.

**Sans source trouvée, valeurs de connaissance générale** : aneth, fraisier, rendement du basilic, du maïs et du persil,
bonus de rendement sous serre (+40 %), prix au kilo, bons et mauvais voisins.
« Et après ? » (`apres.js`) : durée entre la première récolte et la place libre, légumes qui profitent de l'azote laissé par les pois, fèves et haricots. Les dates, elles, viennent de `DATES`.
Courge : 1,5 m² convient aux variétés peu coureuses ; un potiron coureur demande jusqu'à 4 m².

**Dates par climat** (`DATES` dans `data.js`, `ZONES` et `calSeg` dans `app.js`), revues le 2026-12-25 (version 80)

Gelées : calculées à partir des relevés quotidiens de Météo-France (Licence Ouverte), températures minimales 1996-2025, stations ayant au moins 15 années complètes,
regroupées par climat et par altitude : https://www.data.gouv.fr/datasets/donnees-climatologiques-de-base-quotidiennes

| Climat | Stations | Dernière gelée, année moyenne | 9 années sur 10 : station moyenne | 9 années sur 10 : une station froide sur dix | Première gelée, année moyenne | Première gelée, 1 année sur 10 |
|---|---|---|---|---|---|---|
| Méditerranéen | 194 | 11 mars | 2 avril | 19 avril | 24 nov. | 8 nov. |
| Littoral atlantique | 131 | 28 mars | 16 avril | 4 mai | 18 nov. | 25 oct. |
| Sud-Ouest | 198 | 31 mars | 18 avril | 4 mai | 10 nov. | 21 oct. |
| Vallée du Rhône | 163 | 7 avril | 19 avril | 4 mai | 7 nov. | 19 oct. |
| Océanique | 279 | 11 avril | 28 avril | 14 mai | 14 nov. | 22 oct. |
| Bassin parisien et Centre | 326 | 14 avril | 29 avril | 10 mai | 4 nov. | 19 oct. |
| Semi-continental | 307 | 16 avril | 2 mai | 16 mai | 1er nov. | 16 oct. |
| 500 à 1000 m | 327 | 17 avril | 6 mai | 28 mai | 30 oct. | 13 oct. |
| Plus de 1000 m | 152 | 7 mai | 28 mai | 9 juin | 15 oct. | 27 sept. |

Tableau calculé avec l'ancien découpage des départements ; ensuite l'Aveyron, l'Ain, la Loire et la Saône-et-Loire, dont les gelées durent plus tard
que dans leur zone, sont passés dans « Bassin parisien et Centre ».
Règle : un légume qui craint le gel ne sort qu'à la quinzaine qui suit la colonne « une station froide sur dix » (à quatre jours près dans la moitié sud).

Contrôle sur les mêmes relevés : part des années (toutes stations) où il gèle encore après le premier jour de plantation conseillé, avant puis après la version 80.
Méditerranée 20 % puis 6 % ; Atlantique 17 puis 5 ; Sud-Ouest 18 puis 5 ; Rhône 6 puis 2 ; Océanique 12 puis 2 ; Bassin parisien 11 puis 2 ;
Semi-continental 8 puis 5 ; 500 à 1000 m 13 puis 2 ; 1000 à 1500 m 8 puis 2. Le risque n'est donc jamais nul : l'app renvoie à la météo.

Calendriers comparés, légume par légume :
- Écolothèque de Montpellier et Académie de Montpellier, *Calendrier des cultures potagères* (régions méditerranéennes, 2025) : https://www.ecolotheque.montpellier3m.fr/sites/default/files/documents/Calendrier%20des%20cultures%20potag%C3%A8res.pdf
- CIVAM et DRAAF Auvergne-Rhône-Alpes, *Calendrier des semis, plantations et récoltes* : https://draaf.auvergne-rhone-alpes.agriculture.gouv.fr/IMG/pdf/FICHE_TECH_CALENDRIER_SEMIS_PLANTATIONS_RECOLTES-2_cle091634.pdf
- Cycle en Terre, *Calendrier des semis 2022* (Belgique) : https://natpro.be/wp-content/uploads/2024/08/CET-CalendrierDesSemis-2022-Web.pdf
- Calendrier-des-semis.fr, quatre zones à la quinzaine (site commercial, sert seulement à repérer les écarts) : https://calendrier-des-semis.fr/semis/calendrier-des-semis

Moins sûr : montagne et haute montagne (déduites des gelées et des températures, sans calendrier local trouvé), et culture sous serre ou tunnel
(écart d'environ un mois, connaissance générale). Les délais entre semis et récolte dépendent beaucoup de la variété.

**Légumes sur treillis** (`GRIMPANTS` dans `data.js`), consultées le 2026-12-23
- Concombre, 50 cm entre plants sur treillis au lieu de 80 cm au sol : https://www.letribunaldunet.fr/jardinage/concombres-treillis-culture-verticale-potager-espace.html
- Concombre palissé sous tunnel, environ 5,6 kg/m² (essai professionnel, donc plutôt haut pour un jardin) : https://www.grab.fr/wp-content/uploads/2020/12/4-CONCOMBRE-ABRIS-CR-VARIETES-PG-AB-GRAB-2020.pdf
- Courges et melons palissés, 45 à 60 cm entre plants : https://sunset.com/garden/fruits-veggies/vertical-veggies

**Fruitiers et petits fruits** (`ESPECES` dans `jardin.js`)
- Distances de plantation des fruitiers (ProSpecieRara) : https://www.prospecierara.ch/fileadmin/user_upload/prospecierara.ch/Pflanzen/Obst/Distances_plantations_arbres.pdf
- Arbustes à petits fruits (Bruxelles Environnement) : https://document.environnement.brussels/opac_css/elecfile/IF%20Potager%2007%20Arbustes%20petits%20fruits%20FR

Lues à travers les résumés de recherche, pas document par document. Sans source trouvée, valeurs de connaissance générale :
rendement de la courge, du melon et du haricot à rames sur treillis, écartement du haricot à rames, largeur adulte du figuier,
du noyer, du noisetier, de l'amandier, de l'olivier et du kaki, taille des groseilliers, myrtilliers et de la vigne, mois de récolte des fruits.
Tailles d'arbres : demi-tige adulte, modifiables par l'utilisateur.
Largeur d'un arbre selon son âge (v63, `ANS_ADULTE` dans `jardin.js`) : la RHS donne 10 à 20 ans pour la taille adulte d'un figuier
(https://www.rhs.org.uk/plants/7199/ficus-carica-f/details) et d'un petit pommier (https://www.rhs.org.uk/plants/101805/malus-domestica-slack-ma-girdle-(cider)/details),
20 à 50 ans pour un grand pommier (https://www.rhs.org.uk/plants/202338/malus-domestica-2/details), lu à travers les résumés de recherche. La durée retenue
pour chaque espèce dans ces fourchettes, et la courbe entre la plantation et l'âge adulte, sont un choix de l'app sans source précise : l'app dit « estimée », et le réglage à la main l'emporte.
Arbustes, fraisier et rhubarbe hors planche : tailles, floraisons et récoltes de connaissance générale, sans source.

## Variétés (v33)

Les noms et les courtes descriptions de `varietes.js` viennent de connaissances générales, sans source vérifiée une par une. Elles n'entrent dans aucun calcul.

## Poids moyens par pièce et par botte (v33)

`PIECE` et `BOTTE` dans `voix.js` : ordres de grandeur issus de connaissances générales, sans source. L'appli les annonce comme estimés et l'utilisateur peut les corriger avant de valider.

## Besoin de soleil (v35)

`PLEIN_SOLEIL` et `OMBRE_LEGERE` dans `sol.js`. Trois niveaux : plein soleil nécessaire, demi-journée suffisante, supporte 3 à 4 heures.

- Légumes-fruits (tomate, melon, poivron, aubergine, courges) : 8 à 10 h de préférence, déconseillés sous 6 h ; racines et choux-fleurs : environ 4 h ; feuilles (laitue, chicorée, roquette, épinard, blette) : dès 3 h : https://ucanr.edu/site/uc-master-gardeners-placer-county/article/growing-vegetables-less-6-hours-sun
- Haricot, betterave, pois, radis, fraisier, basilic, persil : 4 à 6 h suffisent ; aucun légume n'est productif à l'ombre complète : https://yardandgarden.extension.iastate.edu/how-to/growing-edible-plants-shady-areas
- Mâche à l'ombre : https://www.bosch-diy.com/fr/fr/all-about-diy/fruits-et-legumes-a-planter-a-l-ombre (lu à travers le résumé de recherche).
- Sans source précise : concombre et maïs classés plein soleil ; pomme de terre, oignon, ail, échalote, poireau, fève, panais, navet, céleri, aneth et capucine classés « demi-journée », pour ne pas alerter à tort.
- « Soleil le matin » et « Soleil l'après-midi » sont traités de la même façon : une demi-journée.

## Protections (voiles, tunnel nantais, filet anti-insectes)

Règles dans `protege.js` (`REGLES_PROTEC`).

- Filet : quels légumes et contre quoi : [CTIFL / GRAB, fiche filets](https://www.grab.fr/wp-content/uploads/2016/04/4-fiche-filets-ctifl-.pdf). Mouche mineuse du poireau (vols d'avril à juin puis de fin août à début novembre) : [DRAAF Grand Est](https://draaf.grand-est.agriculture.gouv.fr/IMG/pdf/maraichage_ravageur_mouche_mineuse.pdf). Mouche de la carotte (mi-avril à fin mai, puis fin août et septembre) : [DRAAF Centre-Val de Loire](https://draaf.centre-val-de-loire.agriculture.gouv.fr/IMG/pdf/Je_protege_mon_jardin_N_5_cle012f88.pdf). Mailles : [FREDON](https://fredon.fr/cvl/sites/default/files/2025-03/Les%20filets%20anti-insectes.pdf).
- Voiles (17 et 30 g/m², retrait quand il fait plus de 10 °C le jour et 5 °C la nuit) : [Jardiner Malin, voile d'hivernage](https://www.jardiner-malin.fr/fiche/voile-hivernage.html). Semis sous tunnel et fraisiers : [Jardiner Malin, serre tunnel](https://www.jardiner-malin.fr/fiche/serre-tunnel-semis-plantation-protection-hiver.html). Avance des semis et pollinisation des melons : [GrowVeg](https://www.growveg.co.uk/guides/how-to-set-up-a-low-tunnel-for-cool-season-crops/).
- Usage courant, sans source précise trouvée : avril à octobre pour les ravageurs des choux, mois exacts des voiles et du tunnel, décalage selon le climat, durée de protection après la plantation des légumes d'été.

## Plus petite surface et associations (v52)

- Un carré de 25 cm est la plus petite surface plantable. `par` = densité au m² divisée par 16, arrondie, au moins 1 : 2 poireaux, 4 carottes, 1 laitue. Le nombre de plants peut donc s'écarter un peu de la densité exacte. Laitue : 25 cm en tous sens (les sources vont de 22 à 30 cm). Maïs, blette, chicorée et fraisier ne tiennent pas dans 25 cm : 1 plant pour 25 × 50 cm.
- Carotte et poireau en rangs alternés, basilic entre les tomates, laitue près des choux : [Good Food Brussels, bon voisinage](https://goodfood.brussels/sites/default/files/inline-files/Fiche_1B_Bon_voisinage_Associations.pdf), [Parc naturel de Chevreuse, associations de plantes](https://www.parc-naturel-chevreuse.fr/sites/default/files/media/fiche_-_les_associations_de_plantes_idf.pdf), [Jardiner Malin](https://www.jardiner-malin.fr/fiche/association-legumes-potager.html) (lus à travers le résumé de recherche). Ces effets viennent surtout de l'observation des jardiniers.
- Choix de l'app, sans source : 1 petit légume au pied d'un chou, 2 au pied d'une tomate, 4 au pied d'une courgette ; un légume placé au pied d'un gros compte pour la moitié de son rendement.

## Poulailler

Repères dans `poules.js`, pour quelques poules de jardin.

- Parc de 10 m² par poule, 100 à 150 g de nourriture par poule et par jour, déclaration des volailles en mairie : [commune de Laxou, « Les poules »](https://laxou.fr/UserFiles/File/bien-etre-animal/les-poules.pdf). Les vendeurs de poulaillers annoncent souvent moins (1 à 5 m²) ; on garde la valeur confortable.
- Abri d'au moins 2 m² au sol jusqu'à 6 poules, 4 poules par m² au plus ensuite, perchoirs à 50 cm du sol, un nid pour 5 poules au moins, environ 2 dl d'eau par poule et par jour, 5 poules au moins avec un coq : [OSAV (Suisse), détention de poules à titre de loisir](https://www.blv.admin.ch/dam/fr/sd-web/S9x2vGNUOzaN/fachinformation-10.4-hobbyhaltung-huehnern-fr.pdf). Règles suisses, prises comme repères de bien-être.
- Perchoirs : 14 cm par poule au minimum (OSAV), 25 à 30 cm selon le [guide bruxellois « Poules en ville »](https://goodfood.brussels/sites/default/files/inline-files/poules-en-ville_par-Odette-Bienfait_compressed.pdf) ; 20 cm retenus.
- Seuils de 5 et 20 m² pour l'abri, règlements de lotissement, déclaration grippe aviaire : [Ville de Strasbourg, poulaillers](https://www.strasbourg.eu/poulaillers).
- Choix de l'app : 3 poules par m² d'abri au-delà de 6, un pondoir pour 4 poules, 0,25 L d'eau, 200 œufs par an (180 à 220 selon les sites grand public), 2 poules au minimum.

## Rotation et potager composé

Règles dans `ranger.js`, quantités dans `suite.js`.

- Jamais la même famille deux années de suite au même endroit ; 4 ans d'attente en général, 6 ans pour les choux et les pois et haricots : [Bruxelles Environnement, « La rotation des cultures »](https://document.environnement.brussels/opac_css/elecfile/IF%20Potager%2002%20Rotation%20cultures%20FR).
- Légumes gourmands, sobres et frugaux, une légumineuse tous les deux ans environ, rotation sur 4 ans : [Lamballe Terre & Mer](https://www.lamballe-terre-mer.bzh/app/uploads/2025/05/200529-envir-pi-9-rotation-cultures.pdf). 3 à 4 ans au minimum : [Ville de Mutzig](https://www.villedemutzig.fr/wp-content/uploads/2026/06/La-rotation-des-cultures-au-potager.pdf).
- Choix de l'app : on regarde les 4 dernières années pour toutes les familles (les 6 ans des choux et des légumineuses ne sont pas vérifiés), carré par carré ; le fraisier ne bouge pas ; basilic et capucine ne comptent pas.
- Quantités par personne (`PAR_PERSONNE`) : usage courant, sans source précise ; elles sont resserrées ou élargies selon la place.

## Eau

Règles dans `eau.js`.

- Soif des légumes, en litres par m² et par jour (peu 1 à 2, moyen 2 à 4, fort 4 à 6) et liste des légumes de chaque groupe : [Bruxelles Environnement, présentation sur l'eau en maraîchage](https://environnement.brussels/media/15627/download).
- Jeune arbuste ou rosier : 15 L par semaine ; un paillis de 7 à 10 cm divise l'évaporation par deux : [Jardiner Malin, arroser en été](https://www.jardiner-malin.fr/fiche/arrosage-ete-plantes.html).
- Jeune arbre : 50 à 100 L par arrosage, un par semaine la première année : [Ville de Montpellier](https://montpellier.fr/sites/default/files/2024-12/Arrosage-de-la-jeune-plantation.pdf) (lu à travers le résumé de recherche) ; 50 L retenus.
- Réserve de 3 semaines et coefficient de 0,8 pour un toit en pente : [Région Bretagne, fiche 11](https://www.bretagne.bzh/app/uploads/sites/7/2021/10/FichePratique_11_REP_BD.pdf) (lu à travers le résumé de recherche).
- Choix de l'app, sans source précise : milieu de la fourchette, ou le haut sous serre et dans les climats à été chaud ; chou, brocoli et roquette rangés avec le chou-fleur et le radis ; mâche et capucine peu exigeantes ; les légumes absents de la liste, les petits fruits et la vigne comptés comme moyens ; arbres et haies installés non comptés.
- Taille des plants mois par mois (`pousse` dans `app.js`) : dessin indicatif, de la plantation à la première récolte du calendrier.

## Façons de cultiver

Règles dans `suite.js` (`TECHNIQUES`). Pages lues à travers le résumé de recherche.

- Lasagne de 30 à 70 cm d'épaisseur : [Husqvarna](https://www.husqvarna.com/fr/apprendre-et-decouvrir/potagers-en-lasagnes/) ; 40 cm retenus. Convient aux plants repiqués, mal aux semis en place : [Truffaut](https://www.truffaut.com/cultiver-potager-permaculture.html).
- Sans bêcher : couper l'herbe et couvrir de carton brun non plastifié : [consoGlobe](https://www.consoglobe.com/no-dig-cultiver-potager-sans-retourner-la-terre-cg). Intérêt du paillage : [DRAAF Auvergne-Rhône-Alpes](https://draaf.auvergne-rhone-alpes.agriculture.gouv.fr/IMG/pdf/FICHE_TECH_PAILLAGE_AU_POTAGER-1_cle082e1d.pdf).
- Choix de l'app, sans source précise : ordre et épaisseur de chaque couche ; pas d'effet sur les kilos ni les dates.

## Quantités à semer (v48)

Règles dans `quantites.js` (`DOSES`). Pages lues en entier.

- Rangs, poquets, éclaircissage : [Les Formations du Jardinier Bio, distances et profondeurs de semis](https://www.un-jardin-bio.com/wp-content/uploads/2014/09/distances-profondeurs-semis.pdf). Poquets de 3 pour la poirée, 2 ou 3 pour le maïs, 3 ou 4 pour la laitue.
- Graines par gramme et doses pour 100 m² : [Semaille](https://www.semaille.com/fr/reussir-ses-semis/1702-densite-de-semis-rendement.html).
- Les deux sources divergent (épinard, betterave) : valeur basse ou intermédiaire retenue, pour ne pas gaspiller.
- Choix de l'app, sans source : 20 % de graines en plus pour les semis une par une (haricot, pois, fève, radis), 2 graines par godet, poquets de 3 pour courgette, concombre, courge, chicorée et capucine, dose de l'aneth, rang de la roquette.

## Démarrage en cours d'année (v49)

Calcul maison, à partir des dates déjà sourcées plus haut : le délai entre plantation et première récolte est celui d'une saison normale, compté depuis le mois de démarrage. Légumes cueillis au fil des semaines (tomate, salade, haricot…) : la quantité baisse avec la durée de récolte restante. Choux, racines, poireaux… : récolte entière, plus tard. C'est une estimation, sans source propre.

## Météo du potager (v57)

Règles dans `meteo.js`. Seuils tirés de résumés de recherche, pages non lues en entier.

- Prévisions : [MET Norway](https://api.met.no/doc/TermsOfService), licence [CC BY 4.0](https://api.met.no/doc/License) : source citée, passage par notre serveur, réponse gardée jusqu'à son expiration. Communes : [API Découpage administratif](https://geo.api.gouv.fr/decoupage-administratif/communes).
- Trois familles face au gel (sensibles dès la première gelée ; demi-rustiques vers -2 à -4 °C ; rustiques vers -6 °C) : [Purdue Extension](https://extension.purdue.edu/county/marion/_docs/coldtemperaturetoleranceflowersvegetables.pdf). Pomme de terre rangée avec les sensibles (feuillage), les sources divergent : [HPJ](https://hpj.com/?p=66530).
- Choix de l'app, sans source précise : alerte dès 1 °C pour les légumes d'été (il peut geler au sol quand l'air est encore positif), mâche, poireau, ail et fraisier à -12 °C, échalote à -10 °C, 2 °C gagnés sous serre ou sous voile, forte chaleur à 33 °C, serre à ouvrir à 25 °C, robinet à -2 °C.
- Arrosage : besoins de `eau.js`, du bas de la fourchette à 18 °C au haut à 32 °C, moins la pluie prévue (1 mm = 1 L par m²), sauf sous serre.

## Terrain vu du ciel (v64)

- Adresses, photo (BD ORTHO) et parcelles et bâtiments (Parcellaire Express, cadastre) : Géoplateforme de l'IGN, `data.geopf.fr`, gratuit et sans clé, licence ouverte 2.0 (source citée dans l'app).
- Reconnaissance du terrain (`reperer.js`, depuis la v123) : hauteurs du LiDAR HD de l'IGN (`IGNF_LIDAR-HD_MNH`, tous les 50 cm), sinon différence entre le modèle de surface et le modèle de terrain (`ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES`), photo en couleurs et en infrarouge (`ORTHOIMAGERY.ORTHOPHOTOS` et `.IRC`), bâtiments du cadastre et de la BD TOPO, routes de la BD TOPO. Même service, gratuit et sans clé, même licence. Le calcul se fait sur l'appareil : rien d'autre que l'endroit demandé ne part. Vérifié sur 27 jardins : les bâtiments du cadastre font en médiane 72 % de la surface du toit vu du ciel (débords et ajouts manquent), ceux retrouvés 99 %. Arbres, haies, allées et clôtures sont une proposition, à corriger d'un toucher.
- Limites : 50 recherches d'adresse, 40 photos et 30 demandes de contours par seconde et par adresse IP (https://cartes.gouv.fr/cgu/). Le contour du cadastre n'est pas un bornage ; toits décalés d'environ un mètre par rapport à la photo sur trois exemples regardés.
- Planches de maraîchage (« Tout le terrain ») : largeur de 75 cm, repère le plus courant en maraîchage bio-intensif ; longueurs de 10 à 30 m et passe-pieds de 25 à 45 cm selon les fermes ; l'app garde 50 cm, son passage minimum. [Le jardinier-maraîcher, planches permanentes](https://lejardiniermaraicher.com/agriculture/maraichage-bio-intensif-quest-ce-que-la-culture-en-planches-permanentes/), [Triple Performance, maraîchage bio-intensif](https://wiki.tripleperformance.fr/wiki/Mara%C3%AEchage_bio-intensif). L'allée de 3 m entre les blocs est un choix de l'app.

## Film d'attente de la vue 3D (v102)

- `img/pousse/` (animation « Votre jardin pousse », `pousse.js`) : images de synthèse faites pour l'app avec Blender (Cycles), pas des photos. Terre « farm_soil » et lumière « sunny_rose_garden » de [Poly Haven](https://polyhaven.com/license), CC0 ; dessin des feuilles tiré de `matieres/feuilles.webp` (voir plus haut). Recette : `docs/pousse.py`.
- `img/pousse-merle.mp3` et `img/pousse-feuilles.mp3` : vrais enregistrements de [Freesound](https://freesound.org), tous CC0 (libres de droits, sans mention obligatoire), coupés à 2,9 s et adoucis. Le premier : merle [725332](https://freesound.org/s/725332/) (Sacha.Julien), terre remuée [696531](https://freesound.org/s/696531/) (dhallcomposer), feuillage [523776](https://freesound.org/s/523776/) (Sonoticai). Le second : « Plant Growing » [648958](https://freesound.org/s/648958/) (IENBA).

## Matières, feuilles et ciels de la vue 3D (v120)

Dossier `matieres/`, tout est CC0 (libre de droits, sans mention obligatoire). Préparation : `docs/matieres/` (taille, raccords, clarté égale, feuilles détourées et rangées sur une seule planche).

- [Poly Haven](https://polyhaven.com/license). Matières : farm_soil, brown_planks_09, clay_roof_tiles_03, roof_slates_03, precast_stone_paving, stone_pavers, concrete_floor_01, gravel_floor, dirt_floor, wood_chips, bark_brown_02. Ciels et horizons : spaichingen_hill (beau), sunflowers (nuages), lythwood_field (gris). Feuilles : nettle_plant, shrub_01, weed_plant_02, dandelion_01, celandine_01, tree_small_02, fern_02, searsia_lucida.
- [ambientCG](https://docs.ambientcg.com/license/) : Grass005 (herbe).
- Les feuilles sont de vraies feuilles photographiées, choisies pour leur ressemblance avec chaque légume et recolorées : ce ne sont pas des photos du légume lui-même.

## Page de simulation (`simulation/`)

- Photos aériennes, hauteurs (LiDAR HD), parcelles et bâtiments : IGN, Géoplateforme (mention « Photo aérienne : IGN » dans le film). Le relief autour du jardin est la photo soulevée par ces hauteurs ; les grands arbres qui passeraient devant la caméra sont rabaissés.
- Communes : geo.api.gouv.fr.
- Météo moyenne par département, `simulation/climat.js` : calculée par nous (`simulation/climat.py`) à partir des données climatologiques mensuelles de Météo-France, licence ouverte 2.0, 1991-2020, postes à moins de 500 m. Le 05 reprend le 04, faute de poste. Ce sont des moyennes, pas la météo d'une année.
- Sons du film, `simulation/sons/` (refaits le 2026-12-27 : on entend ce qu'on voit) : vrais enregistrements de [Freesound](https://freesound.org), tous CC0 (libres de droits, sans mention obligatoire), licence vérifiée page par page le 2026-12-27. Recette, avec l'instant exact pris dans chaque enregistrement : `docs/film-sons.py`. jardin (oiseaux de printemps au bord d'un village) [852010](https://freesound.org/s/852010/) (Garuda1982), vent (l'air aux oreilles, pour la chute) [611197](https://freesound.org/s/611197/) (klankbeeld), pluie (sur l'herbe et les feuilles) [584268](https://freesound.org/s/584268/) (SamsterBirdies), grillons [321124](https://freesound.org/s/321124/) (hargissssound), marche (les Halles de Tours) [734089](https://freesound.org/s/734089/) (nomadas), arbre (feuillage) [637547](https://freesound.org/s/637547/) (kyles), patates (versées sur une table) [656727](https://freesound.org/s/656727/) (dhallcomposer), saisie (sur un téléphone) [410427](https://freesound.org/s/410427/) (jamestcampbell), ruban (mètre qu'on tire) [248042](https://freesound.org/s/248042/) (sophiehall3535), porte (d'une maison) [156001](https://freesound.org/s/156001/) (DSISStudios), cisaille et coupe (ciseaux) [390169](https://freesound.org/s/390169/) (megashroom) et [625652](https://freesound.org/s/625652/) (el_boss), gravier [505831](https://freesound.org/s/505831/) (jedg), portillon [322192](https://freesound.org/s/322192/) (reg7783), croque (une pomme) [774782](https://freesound.org/s/774782/) (yuliana_yurukova), vitre (porte vitrée qui coulisse, pour la serre) [505829](https://freesound.org/s/505829/) (jedg), eau [411438](https://freesound.org/s/411438/) (edschaefer) et [451761](https://freesound.org/s/451761/) (florianreichelt), pelle [568846](https://freesound.org/s/568846/) (ernstBWP) et [558413](https://freesound.org/s/558413/) (guyburns) et [707536](https://freesound.org/s/707536/) (LiezelDippenaar), poule [607245](https://freesound.org/s/607245/) (D4XX), neige (des pas) [432285](https://freesound.org/s/432285/) (Nimlos), graines [501064](https://freesound.org/s/501064/) (CelesteVidal), casse (céleri cassé net) [264480](https://freesound.org/s/264480/) (aglinder), merle [725332](https://freesound.org/s/725332/) (Sacha.Julien), coucou [688844](https://freesound.org/s/688844/) (Elanor1995), bourdon [512663](https://freesound.org/s/512663/) (Robak1974), corneille [256485](https://freesound.org/s/256485/) (Dave_Girtsman), pieces (posées sur une table) [419469](https://freesound.org/s/419469/) (14G_Panska_Vagnerova_Adela), toc (on frappe à une porte) [553297](https://freesound.org/s/553297/) (sukondi). Les grands moments, plusieurs enregistrements joués ensemble : craque (la terre et le bois avant la maison) [869103](https://freesound.org/s/869103/) (ozymandias37) + [712918](https://freesound.org/s/712918/) (greyfeather) + [139952](https://freesound.org/s/139952/) (ecfike) + [655368](https://freesound.org/s/655368/) (21100495) + [840628](https://freesound.org/s/840628/) (loganzsound), maison (le choc) [840628](https://freesound.org/s/840628/) (loganzsound) + [869103](https://freesound.org/s/869103/) (ozymandias37) + [522098](https://freesound.org/s/522098/) (magnuswaker) + [139952](https://freesound.org/s/139952/) (ecfike) + [691986](https://freesound.org/s/691986/) (Sadiquecat) + [655368](https://freesound.org/s/655368/) (21100495), jaillit (feuillage) [637547](https://freesound.org/s/637547/) (kyles), arret [584891](https://freesound.org/s/584891/) (KrystianPawlowski) + [669719](https://freesound.org/s/669719/) (vestibule-door), pique (avion de chasse et vent) [721250](https://freesound.org/s/721250/) (Roshambo40) + [182837](https://freesound.org/s/182837/) (LanDub) + [611197](https://freesound.org/s/611197/) (klankbeeld) + [338089](https://freesound.org/s/338089/) (jzielke011), atterrit (le choc sur la parcelle) [584891](https://freesound.org/s/584891/) (KrystianPawlowski) + [457531](https://freesound.org/s/457531/) (Breviceps) + [338089](https://freesound.org/s/338089/) (jzielke011) + [396813](https://freesound.org/s/396813/) (Jedo) + [494071](https://freesound.org/s/494071/) (Kinoton).
- Ouverture « on parle à son jardin » (2026-12-28), même recette, licences CC0 vérifiées le 2026-12-28 : pose (la serre : une échelle de métal sur du bois, un choc sourd, une grande vitre qu'on secoue) [372877](https://freesound.org/s/372877/) (Hakren) + [584891](https://freesound.org/s/584891/) (KrystianPawlowski) + [104347](https://freesound.org/s/104347/) (RutgerMuller), tronc (un arbre qui se pose dans la terre) [504626](https://freesound.org/s/504626/) (leonelmail) + [457531](https://freesound.org/s/457531/) (Breviceps) + [637547](https://freesound.org/s/637547/) (kyles), planches (le poulailler) [577455](https://freesound.org/s/577455/) (Manim8) + [596484](https://freesound.org/s/596484/) (EugeneEverett) + [584891](https://freesound.org/s/584891/) (KrystianPawlowski), affole (des poules qui caquettent) [232495](https://freesound.org/s/232495/) (tom_woysky), plouf (la mare) [666549](https://freesound.org/s/666549/) (giwake) + [378262](https://freesound.org/s/378262/) (13GPanska_Kubinova_Karolina).
- Voix de cette ouverture, `simulation/sons/voix.mp3` : voix de synthèse, faite sur place avec l'outil libre [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (voix M5, licence OpenRAIL-M : l'usage est permis, à condition de dire que la voix est faite par une machine). Recette : `docs/film-voix.py`. La vidéo l'écrit à la fin (« Voix de synthèse ») ; le choix « sans la voix » permet à l'utilisateur de poser la sienne.
- Son de « Votre jardin pousse » (recalé pour la v123) : aux deux fonds ci-dessus s'ajoutent, calés sur l'animation, la terre, le craquement, les feuilles, la note et le pop de `docs/pousse-sons/` (CC0 : terre [675977](https://freesound.org/s/675977/) (craigsmit), craque [565633](https://freesound.org/s/565633/) (jc.sg), feuilles [770112](https://freesound.org/s/770112/) (Vrymaa), note [691805](https://freesound.org/s/691805/) (hollandm), pop [849841](https://freesound.org/s/849841/) (JeffPearson)). Recette : `docs/pousse-son.py`.
- Écart entre deux pieds de vigne : 1,2 à 1,5 m sur treille ou cordon ([Jardiner Malin](https://www.jardiner-malin.fr/fiche/vigne.html)), 1,30 m proposé. Kiwi : environ 3 m ([Love The Garden](https://lovethegarden.com/fr-fr/guides-de-culture/conseils-pour-planter-un-arbre-kiwi)), 3 à 6 m sur le rang en verger (Chambre d'agriculture de la Gironde, fiche kiwi 2024) ; 3 à 4 m conseillés, 3,50 m proposé. Consultés le 2026-12-27.
