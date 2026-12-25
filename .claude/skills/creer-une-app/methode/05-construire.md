# Étape 5 – Construire

**Objectif :** livrer les fonctionnalités V1 une par une, chacune validée sur un lien de preview.

## Le découpage

Avant de coder, découpe la V1 en petites phases (une fonctionnalité = une phase = une
pull request). Commence par la plus essentielle. Présente la liste et fais-la valider.
Note-la dans `App/docs/AVANCEMENT.md`.

## La boucle, pour chaque phase

1. **Plan :** présente ton plan (fichiers touchés, approche) en quelques lignes. Attends la validation.
2. **Branche :** crée une branche pour la phase.
3. **Code :** uniquement ce que la phase demande.
4. **Pull request :** ouvre-la avec `gh pr create`, avec une description simple :
   ce qui a changé, et quoi tester.
5. **Preview :** donne le lien de preview Netlify de la pull request, et liste 3 à 5 choses
   à tester (dont au moins un cas qui sort du parcours idéal : champ vide, mauvaise saisie,
   rechargement de la page, téléphone).
6. **Validation :** l'utilisateur teste. S'il demande une correction, corrige sur la même
   branche. S'il valide, fusionne la pull request.
7. Mets à jour l'avancement et passe à la phase suivante.

## Si l'utilisateur demande une fonctionnalité hors PRD

Ne la code pas. Ajoute-la à `App/docs/BACKLOG.md`, rappelle-lui qu'elle est hors cadre, et
propose de continuer la phase en cours. Ne la développe que s'il l'ajoute explicitement au PRD.

## Les pièges à signaler

- « Fais tout d'un coup » : refuse poliment, et explique pourquoi on avance par phases.
- Fusionner sans avoir ouvert la preview.
- Corriger à l'infini une phase qui part en vrille : mieux vaut fermer la pull request et
  recommencer la phase avec un meilleur plan.

## Fin de l'étape

Toutes les fonctionnalités V1 sont fusionnées. Propose un dernier tour de vérification :
secrets absents du code, erreurs gérées, affichage sur téléphone. Mets à jour l'avancement.
