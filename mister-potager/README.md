# Site de présentation de Mister Potager

Une page sans build : `index.html`, `style.css`, `annee.js`, `visite.js`. L'application elle-même est dans `planif-potager/`.

- **Adresse de l'application** : trois liens et l'image de partage dans `index.html` (`hostingersite.com`), à remplacer ensemble quand le nom de domaine sera choisi.
- **En ligne** : sous `/presentation/`, à côté de l'application, par `planif-potager/deploy-hostinger.mjs` (les deux partent ensemble). `planif-potager/sw.js` laisse ce dossier de côté.
- **Images** : `img/jardin-01` à `jardin-12` (vue 3D « Mois par mois » du potager d'exemple, `-p` pour les téléphones), `img/plan*` (plan vu du dessus), `semaine`, `recoltes`, `depenses` (vrais écrans). Les textes et kilos de `annee.js` viennent du même potager : si on refait les images, relever aussi les textes.
- **Visite en 3D** (`visite.js`) : ouvre la vraie application en plein écran sur `../?demo3d` (ou `?demo3d=poules`), adresse dans `data-appli` de la balise `html`. Le mode démo (`planif-potager/demo3d.js`) montre un jardin d'exemple avec une mémoire à part : le potager du visiteur n'est jamais lu ni modifié, rien n'est envoyé. Pour l'essayer en local, servir `planif-potager/` avec une copie de ce dossier dans `presentation/`.
- **Films** : `img/visite.mp4` et `img/poules.mp4`, filmés image par image dans cette même vue 3D (avec leur première image en `.webp`). À refaire si le jardin de `demo3d.js` change.
- **Police des titres** : Bricolage Grotesque complète (celle de l'application ne contient que les lettres du logo).
- **Ne rien promettre** qui ne soit pas visible dans l'application, et n'afficher aucun prix sans accord.

## Avant l'ouverture au public

- [ ] Nom de domaine, puis remplacer l'adresse provisoire
- [ ] Mentions légales et confidentialité (identité de l'éditeur à fournir)
- [ ] Retirer `noindex`
- [ ] Relire « Gratuit pour le moment » si le paiement existe
