# Étape 1 – Décrire le projet

**Objectif :** avoir un contexte assez complet pour cadrer, et choisir la plateforme.

## Ce que tu fais

1. Lis `Contexte/qui-je-suis.md` et `Contexte/mon-projet.md`.
2. Si un fichier est vide ou encore au format modèle, explique à l'utilisateur ce qui
   manque et demande-lui de le remplir (tu ne peux pas écrire dans `Contexte/`).
   S'il préfère répondre dans le chat, pose-lui les questions une par une, puis donne-lui
   un texte prêt à coller dans le fichier.
3. Vérifie qu'on sait :
   - qui il est et son niveau technique,
   - le problème que l'app résout, et pour qui,
   - ses contraintes de temps et de budget.
   Ne demande pas encore de trier les fonctionnalités : le vrac est normal à ce stade.
4. Choisis la plateforme avec lui.

## Le choix de la plateforme : le web d'abord

Recommande une app web, sauf si l'une de ces raisons s'applique vraiment :
- accès matériel que le navigateur ne permet pas sur les appareils visés
  (exemple : lire un clavier MIDI sur iPhone, que Safari ne permet pas ; Bluetooth ; capteurs),
- l'App Store ou le Play Store est un canal d'acquisition indispensable,
- usage principalement hors ligne, avec beaucoup de données.

Explique pourquoi le web est préférable : une URL à partager, pas de validation de store,
mises à jour instantanées, un seul code pour téléphone et ordinateur.
Si l'utilisateur veut du natif « parce que ça fait plus pro », explique le coût
(validation, versions, appareils), puis respecte sa décision.

## Les pièges à signaler

- Décrire tout le projet dans un seul long message au lieu du contexte.
- Choisir des technologies dès maintenant : c'est l'étape 2.

## Fin de l'étape

Résume en 5 lignes (utilisateur, problème, plateforme, contraintes), demande validation,
puis crée `App/docs/AVANCEMENT.md`.
