# Règles du projet Boussole

Lire `docs/PRD.md` avant toute modification : c'est la référence du périmètre. Avancement dans `docs/AVANCEMENT.md`, idées repoussées dans `docs/BACKLOG.md`.

## Périmètre
- Rien hors PRD : toute idée nouvelle, d'où qu'elle vienne, va dans le backlog.
- L'app ne donne jamais de note ni « le bon choix ». Elle met côte à côte ce que la personne a écrit.
- Aucune réponse ne quitte l'appareil : pas de réseau, de mesure d'audience ni d'IA. Ne jamais commiter une sauvegarde.

## Technique
- HTML, CSS et JavaScript sans build ni dépendance. Règles de réflexion dans `logique.js` (sans accès à la page), écrans et stockage dans `app.js`.
- Après chaque changement de fichier servi, augmenter `V` dans `sw.js` **et** les `?v=` de `index.html`.
- Les données enregistrées (`boussole-v1`) doivent rester lisibles : tout nouveau champ passe par `nouveauChoix()` et `lire()`.
- Tout texte saisi passe par `esc()` avant d'entrer dans la page.
- Ce qui compte et ce qu'on ne veut plus ne se disent pas pareil : « rapproche / éloigne » d'un côté, « protège / ramène » de l'autre.
- Voix du résumé : seulement celles marquées `localService`. Le texte lu vient de `resume()` dans `logique.js`.
- Pas d'`alert` ni de `confirm` : utiliser `demander()` et `dire()`.

## Vérifier
```bash
node --test boussole/tests/logique.test.cjs
node boussole/tests/parcours.cjs [dossier-de-captures]   # environ 15 s
```

## Mettre en ligne
Avec l'accord de l'utilisateur : `NODE_USE_ENV_PROXY=1 node boussole/deploy-hostinger.mjs`. Garder la même adresse (`hostinger.json`) : les réponses sont liées à l'adresse, en changer les ferait disparaître sauf restauration d'une sauvegarde.
