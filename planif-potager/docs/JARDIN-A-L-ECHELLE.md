# Jardin à l'échelle — conception (validée le 2026-12-23)

## Pourquoi
Demande de l'utilisateur : « pouvoir construire véritablement son potager et pas juste les planches », puis « tout paramétrer,
la taille de mes allées, mettre les arbres de mon jardin, mes allées béton, ma maison, que tout soit à l'échelle pour avoir
le rendu le plus réaliste possible ».

## Approches étudiées
- **A. Plan dessiné vu du dessus (choisie par l'utilisateur)** : mesures exactes, léger, hors-ligne ; il faut mesurer son terrain.
- B. Photo aérienne en fond : fidèle, mais floue de près, parfois ancienne, sol caché par les arbres. Calque possible plus tard.
- C. 3D : spectaculaire, mais lourd et peu maniable à 260 px de large.

## Ce que l'on voit
L'onglet Plan a deux niveaux : **Jardin** (le terrain entier) et **Planche** (une planche en grand, l'écran actuel).

### Jardin
- Première ouverture : on demande longueur et largeur du terrain. Les planches existantes sont posées en rangées, 60 cm d'écart.
- Éléments : planche, serre, maison, cabanon, terrasse, allée, arbre, haie, clôture, compost, récupérateur d'eau.
- Réglages d'un élément choisi : mesures au clavier (pas de 10 cm ; planche : 25 cm), rotation par 15°, aspect, nom, dupliquer, supprimer.
  - Maison et cabanon : couleur du toit (tuile, ardoise, brun). Allée et terrasse : béton, gravier, dalles, bois, herbe tondue.
  - Arbre : diamètre du feuillage ; fruitier, feuillu, sapin.
- Maison en L ou allée coudée : on assemble plusieurs rectangles.
- Échelle graphique toujours visible, cotes de l'élément choisi, distance aux voisins les plus proches.

### Gestes
- Deux doigts : zoom et déplacement. Un doigt sur le vide : déplacer la vue. Boutons + / − / « tout voir » en plus.
- Toucher : choisir. Un élément ne bouge que s'il est déjà choisi (pas de déplacement accidentel). Souris : molette et glisser.
- Aimantation aux bords des voisins. « Annuler » couvre tout.

### Aides
- Passage de moins de 50 cm entre deux planches : signalé, sans bloquer.
- Planche posée dans une serre : passe seule en dates « sous serre » ; ressortie, elle repasse en plein air. L'interrupteur reste
  pour les planches hors d'une serre dessinée.
- Voisinage entre légumes : inchangé, à l'intérieur d'une planche.

## Données
Même clé `planif-potager-v2`. Ajouts : `terrain: { l, w }`, `objets: [{ id, type, x, y, l, w, rot, aspect, nom }]`, et `x, y, rot` sur
chaque planche ; tout en centimètres. Sauvegardes sans ces champs : lues, planches posées automatiquement. Bornes : terrain 2 à 100 m,
200 éléments. Rien n'est envoyé hors de l'appareil.

## Construction
Nouveau fichier `jardin.js` (rendu SVG et gestes), à servir et à mettre dans le cache hors-ligne. Pas de dépendance. Textures dessinées en SVG.
Fluidité à vérifier avec 40 éléments à 260 px dans WebKit ; si le zoom rame, les textures passent en images fixes.

## Hors cadre pour cette version
Terrain non rectangulaire, dénivelé, ombre selon le soleil, 3D, photo aérienne, voisinage entre planches.

## Étapes
1. Terrain, éléments, rendu à l'échelle, reprise des planches existantes.
2. Gestes, réglages, aimantation, annuler.
3. Passages, serre automatique, ouverture d'une planche.
4. Contrôles (260, 390, 1280 px ; ancienne sauvegarde ; hors-ligne), puis mise en ligne avec accord.

## Réussi si
L'utilisateur retrouve son jardin réel sur l'écran, avec des mesures exactes, et plante dedans sans rien perdre de son plan actuel.

## Décisions prises pendant la construction
- Demande de l'utilisateur : « que soit on sélectionne ce sur quoi on touche, soit on sélectionne un élément à rajouter », sans ajout immédiat. Toucher sélectionne seulement ; un ajout passe par un aperçu (« Poser ici » dans le jardin, « Planter » dans une planche). La gomme est remplacée par « Enlever » sur les plants sélectionnés ; un légume ne remplace plus un plant déjà en place.
- Dessin sur canvas et non en SVG : plus fluide au zoom (moins de 30 ms par image avec 44 éléments dans WebKit).
- Potager existant : les planches restent affichées comme avant, avec une invitation « Dessinez votre vrai jardin » ; rien n'est imposé.
