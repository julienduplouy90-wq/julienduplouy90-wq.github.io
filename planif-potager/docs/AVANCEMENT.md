# Avancement — Planif'Potager

| Étape | État | Date |
|---|---|---|
| 1. Décrire | fait (cahier des charges écrit à partir des échanges) | 2026-12-19 |
| 2. Cadrer | fait : `PRD.md` (V1, hors cadre, V2, stack) | 2026-12-19 |
| 3. Outils | GitHub + Hostinger, rien d'autre (pas de base de données) | 2026-12-19 |
| 4. Git et règles | fait : `CLAUDE.md`, pull request n°4 fusionnée dans `main` | 2026-12-19 |
| 5. Construire | V1 complète (5 fonctionnalités) | 2026-12-19 |
| 6. Mettre en ligne | en ligne sur https://vintage-teal-wasp-29.hostingersite.com/ (sous-domaine gratuit, noindex) | 2026-12-19 |

## Après la mise en ligne

- 2026-12-19 : vérification complète (ordinateur, iPhone, petit Android), aucun bug bloquant. 5 corrections d'ergonomie en ligne (PR n°6) : mode d'emploi au démarrage, calendrier des 12 mois sur téléphone, boutons tactiles plus grands, fondu sur la liste des légumes, photos dans le calendrier et l'alerte.
- 2026-12-19 : option « Sous serre » par planche, demandée par l'utilisateur (dates et rendements ajustés). Bouton Annuler, recherche de légume, potager d'exemple avec « Partir d'un potager vide », fiche complète sur téléphone.
- 2026-12-19 : V2 n°1, mode « Au jardin » : premier onglet, ouvert d'office sur téléphone. « Cette semaine » (quoi semer, planter, récolter ; un toucher dit s'il est encore temps) et carnet de récolte en deux touches (poids en gros boutons, kilos, économies, % de l'estimation). Données : `recoltes` optionnel dans la sauvegarde, gardé par « Tout effacer » et l'import.

## Reste à faire

- Faire tester l'app par 2 ou 3 personnes et noter leurs retours dans `docs/BACKLOG.md`.
- Corriger les bugs remontés (une pull request chacun), puis seulement partager plus largement.
- Plus tard, si l'usage le demande : V2 du PRD, une fonctionnalité à la fois. Nom de domaine : optionnel.

## Redéployer après un changement validé

`NODE_USE_ENV_PROXY=1 node planif-potager/deploy-hostinger.mjs` (le domaine est noté dans `hostinger.json`).
