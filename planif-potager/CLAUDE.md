# Règles du projet Mister Potager (ex-Planif'Potager)

Le nom public est « Mister Potager » depuis la version 76. Le dossier `planif-potager/` et les clés `planif-potager-*` du téléphone gardent l'ancien nom : les changer ferait perdre les potagers enregistrés.

Lire `PRD.md` avant toute modification : c'est la référence du périmètre. Avancement dans `docs/AVANCEMENT.md`, idées repoussées et retours dans `docs/BACKLOG.md`. Redéploiement : `NODE_USE_ENV_PROXY=1 node planif-potager/deploy-hostinger.mjs`.

## Périmètre

- La V1 compte 5 fonctionnalités. Ne rien ajouter de la section « Hors cadre » du PRD, ni de sa propre initiative.
- Une demande nouvelle : la classer d'abord (V1, V2 ou hors cadre) avec le test « si je la retire, l'app résout-elle encore le problème ? », puis mettre à jour `PRD.md` si l'utilisateur valide.
- Garder la stack la plus simple : pas de framework, pas de build, pas de dépendance npm, pas de base de données. Seule exception, choisie par l'utilisateur : Three.js pour la vue 3D, fichier rangé dans `vendor/` (pas d'npm), chargé à l'ouverture de la vue.

## Boucle de travail (une fonctionnalité ou un correctif à la fois)

1. **Plan** : proposer le changement en quelques lignes et attendre la validation de l'utilisateur. Une simple retouche visuelle demandée explicitement peut se faire sans plan.
2. **Code** : sur la branche de travail `claude/*`, jamais directement sur la branche en production. Petit commit en français.
3. **Aperçu** : vérifier soi-même (capture Playwright, ordinateur et mobile, zéro erreur console), mettre à jour l'artifact et dire à l'utilisateur précisément quoi regarder.
4. **Validation** : l'utilisateur accepte ou demande une correction. La fusion (pull request) et la mise en ligne ne se font qu'avec son accord.

## Technique

- Après chaque changement de fichier servi, incrémenter `V` dans `sw.js` **et** le `?v=` des fichiers CSS/JS dans `index.html` (sinon le téléphone garde l'ancien code : page neuve, boutons sans effet).
- À la mise en ligne, `alleger.mjs` enlève commentaires et espaces de la copie envoyée (jamais des fichiers du dossier). Les fichiers en ligne ne sont donc plus identiques octet pour octet : pour comparer, passer d'abord la version locale dans `allegerJs` / `allegerCss`.
- Les données sauvegardées doivent rester lisibles : toute évolution du format passe par une migration dans `charger()`.
- Photos : WebP carré 192 px dans `img/<id>.webp`, sujet détouré et entièrement dans le cadre (marge d'environ 15 %, l'image est affichée à 112 %), crédit ajouté dans `credits.js`.
- Pas d'`alert`, `confirm` ni téléchargement direct (bloqués dans l'aperçu artifact) : utiliser `demander()`, `info()` et le bouton « Copier ».
