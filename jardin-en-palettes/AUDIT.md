# Audit du configurateur « Le Jardin en Palettes »

Audit du 2026-12-13 : relecture complète du code de `index.html` et tests dans un navigateur (ordinateur, iPhone 13, mode sombre, impression PDF, cas limites).
Objectif : une application que les gens recommandent à tout le monde.

## Ce qui est déjà bon

- Le principe différenciant est là : le calcul part du stock de planches réel, pas de bois neuf.
- Le moteur de calcul est séparé de l'interface (`design()`, `pack()`, `hardware()`), donc facile à faire évoluer.
- La composition de la palette Europe est juste : 4 planches de 1200 × 145, 4 de 1200 × 100 et 3 traverses de 800 × 145, en 22 mm.
- Le plan de découpe est visuel et lisible, avec repères colorés, chutes réutilisables et planches restées intactes.
- Il y a déjà des alertes utiles (basculement, renforts, refente).
- L'identité « carnet d'atelier » est forte et cohérente. Le mode sombre fonctionne.
- Pas de débordement horizontal sur mobile ; le verdict passe en tête sur petit écran.
- L'article sur la scie sabre est utile, structuré (FAQ, HowTo) et relie vers le configurateur.

## 1. Erreurs de calcul et de conception (à corriger en premier)

> **Corrigé le 2026-12-13 (lot 1)** : les 12 points ci-dessous sont traités dans `index.html`. Nouveau moteur : combinaison automatique des largeurs et hauteurs « sans refente » proposées, montants d'angle en L, montants intermédiaires et aboutage au-delà de la longueur des planches, option sans fond / terrasse avec pieds en dés, lattes calculées avec leur largeur réelle, bouts recoupés, planches inutilisables comptées sur le total, feutre géotextile, unités en cm. L'état du navigateur passe de la clé `jep-courant` à `jep-v2` ; les anciens projets enregistrés restent lisibles.

Une seule erreur dans un plan suffit pour que quelqu'un rate sa construction et ne recommande jamais l'outil.

1. **Le réglage par défaut impose une refente.** 50 cm de haut avec des planches de 14,5 cm donne 4 rangs (58 cm) : le dernier rang doit être refendu à 6,5 cm, soit **16 pièces à refendre** dès la première visite.
   → Proposer automatiquement les hauteurs « sans refente » (43,5 cm = 3 planches, 58 cm = 4 planches), avec un bouton « ajuster à 3 / 4 planches », et ouvrir l'outil sur une hauteur sans refente.
2. **Le dernier rang refendu gaspille une planche pleine largeur.** Une bande de 6,5 cm est prise dans une planche de 14,5 cm alors qu'une planche de 10 cm suffirait, ou qu'on pourrait mélanger les largeurs (145 + 100 + …) pour tomber juste.
   → Combiner les largeurs disponibles pour atteindre la hauteur avec le moins de refente possible.
3. **Les tasseaux de fond (D) entrent en collision avec les montants d'angle.** Leur longueur est la longueur intérieure (115,6 cm pour un bac de 120 cm), alors que les montants occupent déjà les coins, et qu'il y a aussi des montants centraux au-delà de 100 cm.
   → Tasseaux = longueur intérieure − 2 × épaisseur des montants, coupés en tronçons s'il y a des montants centraux.
4. **Le nombre de lattes de fond est calculé avec la largeur des planches de paroi (145 mm)**, alors que le plan de découpe peut leur attribuer des planches de 100 mm. Résultat : des jours de 5 cm au lieu de 1 cm.
   → Calculer les lattes avec la largeur réellement attribuée.
5. **Les montants sont de simples planches de 22 mm**, avec une largeur laissée libre. C'est faible pour visser les bouts dans le chant et tenir la poussée de la terre. Or la palette fournit 9 dés (blocs d'environ 145 × 100 × 78 mm) que l'outil ignore.
   → Ajouter les dés et les chevrons au stock, et les utiliser comme montants. Sinon, imposer une largeur minimale et des montants doublés.
6. **Au-delà de 120 cm de long, c'est une impasse.** À 200 cm, le verdict dit « il faut environ 1 991 cm de planches en plus », ce qui est faux : on n'a pas besoin de plus de bois, il faut **abouter les planches** à joints décalés sur les montants centraux. Ta page du poulailler le prévoit déjà.
   → Gérer l'aboutage automatiquement, puisque le curseur va jusqu'à 200 cm.
7. **Le fond à claire-voie est imposé.** Pour un bac posé sur la terre (le cas le plus courant au potager), on ne met **pas de fond**, pour laisser passer les vers et l'eau. Le fond ne sert que sur une terrasse ou pour un bac sur pieds.
   → Ajouter une option « posé sur la terre / sur terrasse / sur pieds ».
8. **Le « film à bulles » contre les parois n'est pas un bon conseil** pour un potager.
   → Proposer un feutre géotextile, ou une bâche épaisse sans PVC, avec une explication courte.
9. **Les planches abîmées sont trop arrondies.** Avec 12 planches et 10 % d'abîmées, il en retire 2 (arrondi par groupe). Sur de petites quantités, l'écart dépasse le réglage.
   → Arrondir sur le total, ou laisser saisir le nombre de planches inutilisables.
10. **Les bouts de planches de récup ne sont pas pris en compte.** Les extrémités de planches de palette sont souvent fendues ou trouées par les clous, et le calcul utilise 1 200 mm pleins.
    → Option « recouper les bouts » (par exemple 1 cm de chaque côté), activée par défaut.
11. **Le stock vide donne un message incohérent** : « ta plus longue planche utilisable 0 cm ».
    → Afficher un message d'accueil du type « Ajoute tes palettes pour commencer ».
12. **Les unités sont mélangées.** En mode « pouces », les curseurs restent en centimètres et le stock en millimètres.
    → Une seule unité de saisie et d'affichage, ou des libellés d'unité partout.

## 2. Parcours et ergonomie

1. **Le premier écran demande trop.** Dimensions, options, stock et projets s'affichent d'un bloc.
   → Un parcours en 3 étapes : 1) ce que j'ai, 2) ce que je veux, 3) mon plan. Avec des préréglages en un clic : « petit bac balcon 80 × 40 », « bac potager 120 × 60 », « carré 100 × 100 ».
2. **Le texte de la page d'accueil change avec ton stock.** « Ce bac est calculé avec 3 palettes Europe » reste affiché même si tu as modifié ton stock, parce que le dessin utilise ton projet en cours.
   → Dessin d'accueil fixe, ou texte dynamique.
3. **Les termes ne sont pas expliqués** (« trait de scie », « jour », « refendre », « équerrage ») et il n'y a aucune aide contextuelle.
   → Petites bulles « ? » avec une phrase et un croquis.
4. **Le montage pas à pas n'a aucune illustration** (texte seul). « Pose 4 pièces A côte à côte » est ambigu : elles sont empilées les unes au-dessus des autres.
   → Un petit schéma par étape, et le mode atelier (voir partie 3).
5. **Le schéma des dimensions est tronqué** : « profondeur » est coupé sur ordinateur et sur mobile.
6. **L'en-tête prend trop de place sur mobile** : environ 110 px fixes sur un écran de 390 px.
   → En-tête compact sur téléphone.
7. **Le libellé du curseur ne dit pas l'unité** (« Longueur » seul).
   → « Longueur (cm) ».
8. **La quincaillerie n'a pas de lien d'achat** et les prix sont figés.
   → Liens (affiliation ensuite) et date de mise à jour des prix.

## 3. Fonctions à ajouter, celles qui font recommander

> **Fait le 2026-12-13 (lot 2)** : partage par lien (le projet complet est encodé dans l'adresse, `?p=…`, plus bouton WhatsApp ; le projet précédent du destinataire est rangé dans « Mes projets »), fiche d'atelier imprimable (en-tête, vues, pièces et étapes à cocher, plan de découpe en couleur), mode inverse « Que puis-je construire avec ce stock ? » (plus grand bac possible sans refente et nombre de bacs identiques par modèle), 5 préréglages, parcours en 3 étapes, barre de résultat fixe sur mobile, aide sur les réglages, dessin d'accueil fixe, en-tête compact et champs du stock libellés sur mobile.

> **Fait le 2026-12-13 (lot 3)** : section « Remplir le bac » (volume utile, remplissage en lasagnes pour un bac sans fond d'au moins 25 cm, ou drainage puis terreau et compost pour un bac à fond ; nombre de sacs de 40 L, économie sur le terreau, poids rempli et alerte au-delà d'environ 350 kg/m² pour un balcon), tableau « Que planter dedans ? » (7 cultures, nombre de pieds ou de rangs, profondeur minimale contrôlée pour un bac à fond), compteur d'économies par rapport au bois neuf (environ 20 €/m² de pin traité, prix indicatif) repris dans les messages de partage, guide interactif des marquages de palettes (HT, KD, DB, EPAL, MB, sans tampon, palette de couleur, taches).

Classées par effet sur le bouche-à-oreille.

1. **Le partage par lien.** Aujourd'hui, un projet ne vit que dans ton navigateur. Avec un lien « Voici mon bac, calculé avec mes palettes », chaque utilisateur devient un recommandeur.
   → Encoder le projet dans l'URL, plus un bouton « Partager » (lien, WhatsApp, copier).
2. **Le mode inverse : « J'ai X palettes, que puis-je construire ? »** C'est la fonction que personne n'a. Elle liste les modèles réalisables avec ton stock, du plus grand au plus petit.
3. **La fiche d'atelier imprimable en PDF.** Aujourd'hui, l'impression sort l'en-tête, tous les champs de saisie et perd les couleurs des repères (constaté en test).
   → Une feuille A4 propre : vue cotée, liste des pièces, plan de découpe en couleur, étapes, case à cocher par pièce coupée.
4. **Le mode atelier sur téléphone.** Écran plein, gros boutons, une étape à la fois, pièces à cocher au fur et à mesure, écran qui reste allumé.
5. **La terre et les plantations.** Volume de terre et de compost, poids du bac rempli, remplissage en lasagnes pour économiser la terre, et ce que l'on peut planter (nombre de pieds de tomates, salades, etc.) selon la surface.
6. **Le compteur d'économies.** « Ce bac t'a coûté 7,50 € de vis au lieu d'environ 90 € en bois neuf. » Facile à partager.
7. **La vue 3D que l'on fait tourner**, avec une vue éclatée pour le montage.
8. **D'autres modèles** : composteur à 3 bacs, carré potager, bac surélevé sur pieds (jardiner sans se baisser, un vrai public), banc, jardinière verticale. Puis la serre et le poulailler, déjà dessinés.
9. **Le guide des marquages de palettes** (HT, MB, EPAL, palettes de couleur), avec photos, intégré dans l'outil au moment de saisir le stock.
10. **Une galerie « Ils l'ont construit »** : photo envoyée avec les dimensions. C'est de la preuve sociale et du contenu gratuit.
11. **Le lien vers ta vidéo YouTube** sur chaque modèle.
12. **Un bouton « Signaler une erreur dans ce plan »**, pour gagner la confiance et améliorer l'outil.

## 4. Mobile, impression, accessibilité et technique

1. **Pas de feuille de style d'impression** (voir partie 3, point 3).
2. **Les couleurs utilisent `light-dark()`**, que seuls les navigateurs récents comprennent (Safari 17.5 et plus, Chrome 123 et plus). Sur un téléphone plus ancien, toutes les couleurs de la page sautent.
   → Prévoir des couleurs de secours.
3. **Les polices sont chargées depuis Google Fonts**, ce qui transmet l'adresse IP des visiteurs à Google. Des juridictions européennes ont déjà sanctionné cette pratique au titre du RGPD.
   → Héberger les polices sur le site.
4. **Pas d'application installable ni de mode hors ligne.** Au fond du jardin, le réseau est souvent faible.
   → Rendre l'outil installable (PWA) et utilisable hors connexion.
5. **Les repères de couleur reposent sur la couleur seule** dans le plan de découpe ; les étiquettes A1, A2… aident, mais elles disparaissent quand la pièce est courte.
   → Garder un libellé lisible même sur les petites pièces (infobulle ou légende).
6. **Le tableau de stock est difficile à saisir sur mobile** (7 colonnes).
   → Saisie par cartes, avec des boutons + / − pour les quantités.
7. **Il n'y a aucune mesure d'audience.**
   → Mesure d'audience respectueuse et sans cookie (Plausible, Umami ou équivalent), pour savoir ce qui est utilisé.

## 5. Avant la mise en ligne publique (obligatoire)

1. **Mentions légales et politique de confidentialité** : obligatoires en France (LCEN), absentes aujourd'hui.
2. **La newsletter est factice** : elle affiche « Merci » sans rien enregistrer.
   → La relier à un vrai outil d'e-mails, avec consentement explicite.
3. **Référencement** : tout est sur une seule page avec des ancres `#`. Google ne voit qu'une page, et l'article n'a pas sa propre adresse.
   → De vraies pages : `/configurateur/`, `/blog/demonter-palette-scie-sabre/`, etc. Plus un sitemap, une image de partage (`og:image` manque alors que la carte « grande image » est annoncée) et un favicon.
4. **Photos de l'article** : 3 emplacements vides à remplir avec tes propres photos.
5. **Le prototype est marqué « index, follow »**.
   → Passer en `noindex` tant que le site est provisoire.

> **Fait le 2026-12-13 (lot 4)** : vraies pages (`/configurateur/`, `/blog/`, article, mentions légales, confidentialité, 404), polices hébergées sur le site, couleurs de secours pour `light-dark()`, lettre d'information réelle à double validation (PHP sur Hostinger, sans service tiers), mesure d'audience sans cookie ni IP, favicon, icônes, image de partage, application installable et hors ligne, `noindex` partout tant que le site est provisoire. Restent : SIRET et e-mail dans les mentions légales, photos de l'article, puis l'ouverture publique (voir `README.md`).

## Ordre de travail proposé

1. **Lot 1, fiabilité** : partie 1 en entier (points 1 à 12). Sans plans justes, rien d'autre ne compte.
2. **Lot 2, recommandation** : partage par lien, fiche PDF propre, mode inverse, préréglages et parcours en 3 étapes.
3. **Lot 3, potager** : option sans fond, terre et plantations, compteur d'économies, guide des marquages.
4. **Lot 4, mise en ligne** : partie 5, polices hébergées sur le site, couleurs de secours, mesure d'audience, noindex puis indexation.
5. **Lot 5, waouh** : 3D, mode atelier, nouveaux modèles, galerie, vidéos.

État au 13 décembre 2026 : lots 1 à 4 faits et en ligne en provisoire. Lot 5 : vue 3D avec montage animé, mode atelier, section Plans (composteur calculé, poulailler et serre repris), suivi des arrivées depuis YouTube. Restent la galerie et les vidéos, qui attendent les photos et les tournages.
