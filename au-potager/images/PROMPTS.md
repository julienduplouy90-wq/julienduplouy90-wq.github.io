# Prompts d'images — Au potager

À générer dans ChatGPT (Plus), **une image par message**, dans une même conversation pour garder un style cohérent.

## Mode d'emploi

1. Ouvre une nouvelle conversation ChatGPT et colle d'abord le **bloc de style** ci-dessous, seul. Attends qu'il réponde « Compris ».
2. Colle ensuite les prompts **un par un**.
3. Télécharge chaque image et renomme-la avec le **nom de fichier** indiqué.
4. Si une image ne va pas, réponds dans la conversation : « Refais-la, mais … » (plus de feuilles, moins saturé, etc.).
5. Envoie-moi les fichiers (pièce jointe ici, ou dépose-les dans `au-potager/images/source/`).

Commence par la **Série 1 (essai, 5 images)**. On valide le rendu ensemble avant de faire le reste.

---

## Bloc de style (à coller en premier)

```
Je vais te demander une série d'images pour une application de potager. Elles doivent toutes avoir exactement le même style :

- Rendu photoréaliste, comme une vraie photo prise au drone, à la verticale exacte (vue de dessus à 90°, aucune perspective).
- Lumière naturelle douce de fin de matinée, ombres courtes et légères vers le bas à droite.
- Couleurs naturelles, légèrement désaturées, jamais criardes. Pas de filtre, pas d'effet HDR.
- Pour les plantes : la plante seule, centrée, entière (rien de coupé sur les bords), sur fond transparent (PNG). Pas de pot, pas d'étiquette, pas de terre autour sauf mention contraire.
- Pour les textures : image carrée qui se répète sans couture visible (tileable), sans objet distinctif.
- Format carré 1024 x 1024.
- Jamais de texte, de logo, de filigrane, de main ou de personne.

Réponds seulement « Compris », puis j'enverrai les images une par une.
```

---

## Série 1 — Essai (5 images)

**1. `tomate-adulte.png`**
```
Un plant de tomate adulte vu exactement de dessus, tuteuré, feuillage dense vert franc, quelques grappes de tomates rouges et une ou deux encore vertes visibles entre les feuilles. Fond transparent.
```

**2. `laitue-adulte.png`**
```
Une laitue batavia adulte vue exactement de dessus, rosette bien ronde et serrée, feuilles vert tendre légèrement frisées sur les bords, cœur plus clair. Fond transparent.
```

**3. `courgette-adulte.png`**
```
Un pied de courgette adulte vu exactement de dessus, grandes feuilles larges vert foncé tachetées d'argent, deux fleurs jaunes ouvertes et une courgette verte visible sous les feuilles. Fond transparent.
```

**4. `texture-terre.png`**
```
Texture de terre de potager fraîchement travaillée, vue exactement de dessus : terre brune riche et grumeleuse, quelques petits cailloux et brins de paille épars. Texture carrée qui se répète sans couture.
```

**5. `bac-palette-vide.png`**
```
Un bac de culture rectangulaire fabriqué en planches de palette en bois brut légèrement grisé, vu exactement de dessus, rempli de terre brune, sans aucune plante. Le bac est vu en entier, proportions 2 pour 1, sur fond transparent.
```

---

## Série 2 — Les 30 légumes pour le plan (à faire après validation)

Pour chaque légume, **deux images** : jeune plant et plant adulte.

Gabarit à coller (remplace les crochets) :
```
[Légume] [stade] vu exactement de dessus, [description]. Fond transparent.
```

| Légume | Fichier jeune plant | Fichier adulte | Description adulte à mettre dans le prompt |
|---|---|---|---|
| Tomate | `tomate-jeune.png` | (fait) | — |
| Laitue | `laitue-jeune.png` | (fait) | — |
| Courgette | `courgette-jeune.png` | (fait) | — |
| Radis | `radis-jeune.png` | `radis-adulte.png` | petite touffe de feuilles, haut de la racine rose-rouge visible au ras du sol, avec un peu de terre autour |
| Carotte | `carotte-jeune.png` | `carotte-adulte.png` | fanes fines et plumeuses, collet orange visible au ras du sol, avec un peu de terre autour |
| Haricot vert | `haricot-jeune.png` | `haricot-adulte.png` | touffe de haricot nain, feuilles en cœur, quelques gousses vertes |
| Petit pois | `petitpois-jeune.png` | `petitpois-adulte.png` | tiges vrillées, feuilles vert bleuté, gousses et quelques fleurs blanches |
| Poivron | `poivron-jeune.png` | `poivron-adulte.png` | plant buissonnant, feuilles brillantes, deux poivrons rouges et un vert |
| Aubergine | `aubergine-jeune.png` | `aubergine-adulte.png` | feuilles larges un peu duveteuses, une fleur mauve, une aubergine violette brillante |
| Concombre | `concombre-jeune.png` | `concombre-adulte.png` | feuilles rêches, fleurs jaunes, un concombre vert foncé visible |
| Potiron | `potiron-jeune.png` | `potiron-adulte.png` | très grand pied coureur, grandes feuilles, un potiron orange posé au sol |
| Poireau | `poireau-jeune.png` | `poireau-adulte.png` | éventail de feuilles plates bleu-vert dressées, vu d'en haut |
| Oignon | `oignon-jeune.png` | `oignon-adulte.png` | quelques tiges creuses dressées, haut du bulbe doré visible au ras du sol |
| Ail | `ail-jeune.png` | `ail-adulte.png` | feuilles plates fines vert-gris dressées |
| Échalote | `echalote-jeune.png` | `echalote-adulte.png` | petite touffe de tiges fines, bulbes cuivrés au ras du sol |
| Pomme de terre | `pommedeterre-jeune.png` | `pommedeterre-adulte.png` | buisson de feuillage vert mat, quelques fleurs blanches à cœur jaune |
| Betterave | `betterave-jeune.png` | `betterave-adulte.png` | feuilles vertes à nervures rouges, haut de la racine pourpre au ras du sol |
| Épinard | `epinard-jeune.png` | `epinard-adulte.png` | rosette de feuilles vert foncé lisses et charnues |
| Blette | `blette-jeune.png` | `blette-adulte.png` | grandes feuilles cloquées, côtes blanches larges |
| Chou | `chou-jeune.png` | `chou-adulte.png` | chou pommé vert, grandes feuilles extérieures bleutées ouvertes autour de la pomme |
| Brocoli | `brocoli-jeune.png` | `brocoli-adulte.png` | grandes feuilles bleu-vert, tête de brocoli vert foncé au centre |
| Chou-fleur | `choufleur-jeune.png` | `choufleur-adulte.png` | grandes feuilles autour d'une pomme blanche crème au centre |
| Fraisier | `fraisier-jeune.png` | `fraisier-adulte.png` | touffe de feuilles dentées, quelques fraises rouges et fleurs blanches |
| Basilic | `basilic-jeune.png` | `basilic-adulte.png` | petit buisson de feuilles vert vif brillantes |
| Persil | `persil-jeune.png` | `persil-adulte.png` | touffe dense de persil plat |
| Fenouil | `fenouil-jeune.png` | `fenouil-adulte.png` | bulbe blanc au centre, feuillage plumeux vert clair |
| Navet | `navet-jeune.png` | `navet-adulte.png` | rosette de feuilles, haut de la racine blanche et violette au ras du sol |
| Mâche | `mache-jeune.png` | `mache-adulte.png` | petite rosette de feuilles rondes vert foncé |
| Maïs | `mais-jeune.png` | `mais-adulte.png` | pied de maïs vu d'en haut, longues feuilles en étoile, panicule au centre |
| Melon | `melon-jeune.png` | `melon-adulte.png` | pied coureur, feuilles rondes, un melon brodé posé au sol |

Pour le **jeune plant**, description générique : `quelques premières vraies feuilles, plant de la taille d'une main, avec un petit cercle de terre autour`.

---

## Série 3 — Textures et éléments du plan

| Fichier | Prompt |
|---|---|
| `texture-paillage.png` | Texture de paillage de paille dorée sur un potager, vue exactement de dessus. Texture carrée qui se répète sans couture. |
| `texture-herbe.png` | Texture de pelouse naturelle un peu irrégulière, vue exactement de dessus. Texture carrée qui se répète sans couture. |
| `texture-gravier.png` | Texture d'allée en gravier clair concassé, vue exactement de dessus. Texture carrée qui se répète sans couture. |
| `texture-copeaux.png` | Texture d'allée en copeaux de bois, vue exactement de dessus. Texture carrée qui se répète sans couture. |
| `bordure-bois.png` | Une planche de bordure en bois brut grisé, vue exactement de dessus, isolée, horizontale, proportions 8 pour 1, fond transparent. |
| `serre-tunnel.png` | Une petite serre tunnel en plastique translucide vue exactement de dessus, isolée, proportions 2 pour 1, fond transparent. |
| `composteur-palette.png` | Un composteur carré en planches de palette vu exactement de dessus, rempli de déchets verts, fond transparent. |
| `recuperateur-eau.png` | Un récupérateur d'eau de pluie vert foncé rond vu exactement de dessus, fond transparent. |

---

## Série 4 — Photos des fiches légumes et des annonces (plus tard)

Ici le style change : **photo de face**, pas vue de dessus. Commence la série par ce message :

```
Nouveau style pour la suite : photo réaliste de face, comme prise au smartphone par un jardinier, lumière naturelle douce, fond flou de jardin, couleurs naturelles. Format 4:3 horizontal. Toujours sans texte, sans main ni personne.
```

Puis pour chaque légume : `Une récolte de [légume] fraîchement cueillis posée dans une cagette en bois sur une table de jardin.` → fichier `photo-[légume].png` (même nom court que dans la Série 2).
