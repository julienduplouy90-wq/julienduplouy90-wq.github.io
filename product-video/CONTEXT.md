# Atelier vidéo produit

Chaque vidéo est une page HTML avec une fonction `seek(t)`, rendue image par image en MP4.
Le mode d'emploi complet est dans le skill `video-produit` ; la méthode de construction dans `explainer-high-energy`.

| Dossier | Contenu |
|---|---|
| `references/` | Règles d'écriture, d'image et de son. Une fiche par marque, sur le modèle `marque-modele.md` |
| `kit/` | `render.mjs` (rendu), `depart.html` (page de départ), `sons/` (6 bruitages réels, CC0) |
| `output/<video>/` | `script.md`, la page, les médias, les MP4. **Ignoré par git** : le dépôt est public et la session cloud est effacée, donc tout se livre dans la conversation |

## Étapes

1. Lire `output/<video>/script.md` (le document de réalisation approuvé).
2. Voix off, s'il y en a une : une seule prise continue ; chaque mot écrit apparaît quand il est dit.
3. Construire la page à partir de `kit/depart.html`. Chaque moment à l'écran est calé sur un mot dit ou un temps de la musique.
4. Planche d'images fixes, une par scène ; corriger ce qui est coupé ou illisible.
5. Brouillon rapide, puis **s'arrêter et montrer**.
6. Après accord : rendu final à 60 images/s, copie légère, son vers -16 LUFS.
7. Ranger dans `kit/` ou `references/` ce qui resservira (jamais le contenu privé d'un produit).

## Commandes

```bash
cd product-video/output/<video>
node ../../kit/render.mjs demo.html planche.png --stills 0.5,1.2,3   # planche
node ../../kit/render.mjs demo.html brouillon.mp4 30 1 4             # brouillon
node ../../kit/render.mjs demo.html final.mp4 60 8 4                 # final, flou de mouvement
ffmpeg -i final.mp4 -vf scale=720:-2 -crf 26 -c:a copy final-web.mp4 # copie légère
ffmpeg -nostats -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12   # mesure du son
```

## Vérifier avant de montrer un brouillon

- Seulement les couleurs et polices de la marque.
- Aucun chiffre, avis ou témoignage inventé ; les exemples sont signalés comme exemples.
- Du mouvement dès la première image, jamais plus de 2 secondes figées.
- Pas de changement de scène au milieu d'une phrase ; les textes suivent la voix.
- Textes importants dans la zone sûre (voir `references/regles.md`).
- Son mesuré sur le MP4 exporté.
