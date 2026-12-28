# Film du haut de la page de présentation

Une année au potager, 15 secondes, 450 images dessinées une par une par la vraie vue 3D (`mister-potager/img/annee*.mp4`).

1. Copier l'application dans `site/app/`, appliquer `jardin.diff` sur la copie de `demo3d.js` (jardin du film, mode « film »), servir `site/` sur le port 8821.
2. Dans un dossier de travail avec ces fichiers : `node tourner.js ord` puis `node tourner.js tel` (30 à 40 minutes sans carte graphique).
3. `python3 monter.py ord`, `python3 monter.py tel` (raccord de la boucle), puis `ffmpeg -framerate 30 -i m_tel/%04d.jpg -c:v libx264 -preset slow -crf 32 -g 45 -pix_fmt yuv420p -movflags +faststart annee-tel.mp4` (de même pour `ord`, avec `-crf 35`).

`trajet.js` règle la caméra et la vitesse du temps : la même formule est dans `mister-potager/annee.js`. Les kilos sortent dans `f_tel.json`, à recopier dans `annee.js` si le jardin change.
