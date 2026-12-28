# Règles du projet Jardin (français pour persanophones)

Lire `docs/PRD.md` avant toute modification. Avancement dans `docs/AVANCEMENT.md`, idées repoussées dans `docs/BACKLOG.md`. Le code vient de `bagh/` : une correction de fond (jeux, révision, voix, hors-ligne) se reporte dans les deux dossiers.

- **Contenu** (`mots.js`) : le numéro d'un mot est la clé de sa progression, de ses sons et des voix enregistrées. Ne jamais réordonner ni supprimer, seulement corriger sur place ou ajouter à la fin, par massif de 10.
- **Persan** : tout ce que l'élève lit est en persan, au vouvoiement, avec ی et ک persans et la demi-espace. Le français est toujours isolé avec `fr()` ou `mixte()` pour garder le bon sens de lecture. Une correction donnée par une personne dont c'est la langue prime sur le contenu actuel.
- **Mot à mot** : un sens par mot français séparé par une espace ; le vérificateur compte.
- **Après un changement de texte français** : refaire les sons du mot avec `outils/sons.py` (mode d'emploi en tête du fichier), et changer `CACHE_SONS` dans `sw.js`.
- **Contrôle** : `node jardin-francais/outils/verifier.mjs` doit répondre OK.
- **Après un changement de fichier servi** : augmenter `V` dans `sw.js` et tous les `?v=` de `index.html`.
- **Données** : clé `jardin-fr` (localStorage) et base `jardin-fr` (IndexedDB, voix), distinctes de Bâgh. Tout nouveau format passe par `valide()`.
- **Aperçu** : `node jardin-francais/outils/apercu.mjs <dossier>` fabrique la version artifact (sans micro, sauvegarde ni hors-ligne).
- Dépôt public : aucun prénom ni détail personnel dans le code ou les docs.
