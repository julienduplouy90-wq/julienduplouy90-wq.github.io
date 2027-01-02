# Règles du projet Bâgh

Lire `docs/PRD.md` avant toute modification. Avancement dans `docs/AVANCEMENT.md`, idées repoussées dans `docs/BACKLOG.md`.

- **Contenu** (`mots.js`) : le numéro d'un mot est la clé de sa progression, de ses sons et des voix enregistrées. Ne jamais réordonner ni supprimer, seulement corriger sur place ou ajouter à la fin, par massif de 10.
- **Persan** : parlé de Téhéran, avec ی et ک persans et la demi-espace. Transcription : â a e i o u, kh gh sh ch, `'`. Une correction donnée par une personne dont c'est la langue prime sur le contenu actuel.
- **Après un changement de texte persan ou de transcription** : refaire les sons du mot avec `outils/sons.py` (mode d'emploi en tête du fichier), et changer `SONS` dans `sw.js`.
- **Podcast** : 13 épisodes, le k-ième sort le week-end qui suit la plantation du mot 7k. Textes dans `outils/episodes.py` (histoires écrites seulement avec les mots déjà vus), son et `podcast.js` fabriqués par `outils/podcast.py` (mode d'emploi en tête) : ne pas modifier `podcast.js` à la main. Si des épisodes changent, changer `SONS_POD` dans `sw.js`. Changer un mot de `mots.js` oblige à refaire l'épisode où il apparaît.
- **Contrôle** : `node bagh/outils/verifier.mjs` doit répondre OK.
- **Après un changement de fichier servi** : augmenter `V` dans `sw.js` et tous les `?v=` de `index.html`.
- **Données** : clé `bagh` (localStorage) et base `bagh` (IndexedDB, voix). Tout nouveau format passe par `valide()` et garde les anciennes sauvegardes lisibles.
- **Aperçu** : `node bagh/outils/apercu.mjs <dossier>` fabrique la version artifact (sans micro, sauvegarde ni hors-ligne ; les 13 épisodes y sont).
- Dépôt public : aucun prénom ni détail personnel dans le code ou les docs.
