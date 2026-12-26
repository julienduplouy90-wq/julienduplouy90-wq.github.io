# Site de présentation de Mister Potager

Une page sans build : `index.html`, `style.css`, `annee.js`. L'application elle-même est dans `planif-potager/`.

- **Adresse de l'application** : trois liens et l'image de partage dans `index.html` (`hostingersite.com`), à remplacer ensemble quand le nom de domaine sera choisi.
- **En ligne** : sous `/presentation/`, à côté de l'application, par `planif-potager/deploy-hostinger.mjs` (les deux partent ensemble). `planif-potager/sw.js` laisse ce dossier de côté.
- **Images** : `img/jardin-01` à `jardin-12` (vue 3D « Mois par mois » du potager d'exemple, `-p` pour les téléphones), `img/plan*` (plan vu du dessus), `semaine`, `recoltes`, `depenses` (vrais écrans). Les textes et kilos de `annee.js` viennent du même potager : si on refait les images, relever aussi les textes.
- **Police des titres** : Bricolage Grotesque complète (celle de l'application ne contient que les lettres du logo).
- **Ne rien promettre** qui ne soit pas visible dans l'application, et n'afficher aucun prix sans accord.

## Avant l'ouverture au public

- [ ] Nom de domaine, puis remplacer l'adresse provisoire
- [ ] Mentions légales et confidentialité (identité de l'éditeur à fournir)
- [ ] Retirer `noindex`
- [ ] Relire « Gratuit pour le moment » si le paiement existe
