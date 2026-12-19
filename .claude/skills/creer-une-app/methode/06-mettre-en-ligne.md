# Étape 6 – Mettre en ligne

**Objectif :** une app en ligne, sur une belle adresse si l'utilisateur le souhaite,
testée par de vraies personnes.

## Ce qui est déjà fait

Grâce à l'étape 4, chaque pull request fusionnée sur `main` est publiée automatiquement par
Netlify. Explique-le : « accepter une pull request, c'est mettre en ligne ».
Donne l'adresse actuelle (en `.netlify.app`).

## Le nom de domaine (optionnel)

Demande s'il en veut un. Si oui :
1. Il l'achète (chez un registrar ou directement dans Netlify). Préviens-le de décocher
   les options payantes inutiles.
2. Relie le domaine au site Netlify (via les outils Netlify si possible, sinon guide-le dans
   les réglages DNS).
3. Vérifie que le HTTPS est actif (automatique sur Netlify, peut prendre quelques minutes).

## Le lancement progressif

- D'abord 2 ou 3 personnes. Prépare-lui un court message à leur envoyer avec le lien.
- Leurs retours vont dans `App/docs/BACKLOG.md` (bugs en priorité).
- Corrige les bugs (une pull request chacun), puis il peut partager plus largement.

## Et après

Présente le BACKLOG et la V2 du PRD. Pour chaque nouvelle fonctionnalité :
on l'ajoute d'abord au PRD, puis on reprend la boucle de l'étape 5.

## Les pièges à signaler

- Annoncer l'app à tout le monde le premier jour.
- Croire que c'est fini : la mise en ligne est le début des vrais retours.

## Fin du parcours

Félicite-le, récapitule (lien de l'app, lien du dépôt, prochaines étapes), mets à jour l'avancement.
