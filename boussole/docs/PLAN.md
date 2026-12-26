# Boussole : plan de réalisation

**Objectif :** livrer la V1 du `PRD.md`. **Exécution :** tâches faites à la suite dans une même session.

**Contraintes :** aucun framework, build ou appel réseau ; tout texte saisi est échappé avant affichage ; dates locales `AAAA-MM-JJ` ; pas d'`alert`/`confirm` ; clé `boussole-v1`.

**Fichiers :** `logique.js` (fonctions pures, testables sous Node), `app.js` (écrans et stockage), `style.css`, `index.html`, `sw.js`, `manifest.webmanifest`, `tests/`.

## Tâche 1 : la logique (`tests/logique.test.cjs` d'abord)
- `ajouter(date, {jours, mois})` : 2027-01-31 + 1 mois = 2027-02-28.
- `nouveauChoix(question, id, jour)` : contient toujours les options `rien` et `essai`.
- `etapes(choix, criteres)` : liste ordonnée des écrans ; sans boussole, pas d'écran « accord ».
- `analyser(choix, criteres, jour)` → `{ressort, contradictions, manques}`, des phrases, jamais un score.
- `aRevoir(choix, jour)`, `tendances(choix)` (rien avant 3 retours), `lire(objet)` (sauvegarde vérifiée ou `null`).

## Tâche 2 : les écrans
Accueil, boussole, questions, résultat, décision, fiche et retour, bilan, réglages. Le bouton « précédent » du téléphone revient d'une question.

## Tâche 3 : hors-ligne, icônes, vérification
Parcours complet dans un vrai navigateur, téléphone et ordinateur, jour et nuit, sans erreur console.

## Points à surveiller, chacun avec son test
1. App fermée au milieu d'un choix : on reprend à la même question.
2. Texte contenant `<` ou `"` : affiché tel quel.
3. Sauvegarde abîmée ou étrangère : refusée, sans rien effacer.
4. Boussole modifiée après une décision : l'ancien choix ne change pas.
5. Stockage refusé par le navigateur : l'app le dit au lieu de perdre les réponses en silence.
