# Images 3D de la démo école

Copier l'application dans `site/app/`, appliquer `jardin.diff` sur la copie, servir `site/` sur le port 8821, créer un dossier `f/`.
`node rendre.js A 0 17 tout` (automne et hiver), `node rendre.js B 18 28 tout` (printemps), `node rendre.js C 30 30 tout` (été, bacs vides), `node rendre.js B 18 18 ce1` et `B 25 25 ce1` (gros plans). Convertir ensuite en webp.

À l'automne, `jardin.diff` ralentit la croissance : l'application suppose des semis dès août, l'école ne sème qu'à la rentrée.
