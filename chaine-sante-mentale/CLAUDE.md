# Chaîne santé mentale — règles des vidéos

Films animés **sans voix** (2 min 30 à 4 min) sur la santé mentale, en français. Les histoires viennent de `scenes.md`, en suivant `script-rules.md`. Le rendu se fait avec Remotion (`src/`), à partir du style de référence `src/tests/Carnet.tsx`.

## Style « Carnet »
- **Fond** : papier `#F5F0E6`, lignes horizontales `#D8CFBF` tous les 74 px, marge rose `#E9A99A` à x = 140. Le papier ne bouge jamais.
- **Encre** : `#222`, trait de 7 px (5 px pour les détails, 10 px pour les éléments forts), bouts et angles arrondis. Aucun remplissage, tout est au trait.
- **Couleur d'accent** : rouge-orangé `#E4572E`, réservé à l'émotion (stress, cœur, mot clé). Au plus 1 ou 2 éléments rouges à l'écran en même temps. Un jaune `#F2C14E` est permis pour la lumière qui apaise (une lampe), au plus une fois par film.
- **Personnage, Plume** : tête ronde de 60 px de rayon, corps, bras et jambes en traits simples, yeux en deux points (ronds pleins de 8 px). Pas de bouche, sauf pour un bâillement (un petit « o »). L'émotion passe par les yeux, la posture, et les traits qui tremblent.
- **Police** : Caveat 700 (manuscrite), en noir ou en rouge. 64 à 80 px pour le texte principal, 40 px pour les petites lignes.

## Mouvement
- Tout ce qui apparaît **se dessine** (stroke-dashoffset), en 12 à 22 images, avec une courbe ease-out cubic. Rien ne surgit d'un coup, sauf les yeux qui s'ouvrent.
- Ce qui disparaît s'efface en 8 à 12 images de fondu.
- La caméra glisse latéralement sur une page plus large que l'écran (ease-in-out cubic, 15 à 25 images). Pour changer de lieu, on tourne la page.
- Il y a toujours un mouvement vivant : légère ondulation de la feuille (±1,5 px), respiration du personnage, flottement des « z ».
- Le stress se traduit par des traits qui tremblent (bruit de ±2 à 4 px qui change toutes les 2 images) et un rythme qui accélère. Le calme se traduit par des traits stables et des mouvements lents.

## Texte à l'écran
- Écrit à la main : chaque texte apparaît lettre par lettre en 15 à 25 images, puis reste au moins 2,5 s.
- Toujours au même endroit du cadre pour un même film : en haut au centre (y ≈ 160), sauf les calculs griffonnés dans la marge.
- Jamais plus de 10 mots à la fois.

## Son
- Musique : un morceau calme et instrumental de la YouTube Audio Library, à −14 dB sous les bruitages. Coupure franche au twist, reprise douce ensuite.
- Bruitages dans `public/sfx/` : `tick.wav` (horloge), `pop.wav` (yeux, apparition), `whoosh.wav` (passage), `heartbeat.wav` (stress), `chime.wav` (apaisement), `drone.wav` (nappe tendue), `page.wav` (page qui tourne). Un bruitage tombe sur l'image exacte de son action.

## Cadre
- 1920×1080, 30 fps. Marge de sécurité de 80 px : aucun texte ne touche les bords.
- Après chaque scène, vérifier des images clés : pas de texte coupé, pas d'éléments superposés, pas plus de 4 s sans mouvement.

## Règles santé mentale (toujours)
- Pas de diagnostic, pas de promesse de guérison, aucune représentation d'automutilation ou de suicide.
- Dans chaque description : les sources, et « Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112. »
