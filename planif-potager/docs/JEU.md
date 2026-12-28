# Ma progression (les 6 idées choisies par l'utilisateur le 2026-12-27)

Demande de l'utilisateur : « Fait une gamification dans l'appli (fais-moi des propositions) », puis « va y pour tout » sur les six idées proposées.

## Ce qui est décidé

- On récompense ce qui est fait au jardin, jamais l'ouverture de l'app : pas de série de jours, pas de « revenez demain ».
- Rien de plus à remplir : tout vient des « C'est fait » et du carnet de récolte. Ce qui était déjà noté compte aussi.
- Ton d'adulte : pas de confettis ni de son.
- **Grades** : Graine, Jeune pousse (5 gestes), Jardinier (15), Bon jardinier (40), Expert (80), Maître du potager (150). Un geste : un semis ou une plantation cochés, ou une récolte (un légume, un jour).
- **Mister Potager évolue** : chapeau de paille, gants, arrosoir, cagette, puis arrosoir doré et ruban d'or (`icones/jeu-0.webp` à `jeu-5.webp`).
- **Défi du mois** : un seul, selon le mois, le climat et le niveau (`DEFIS` dans `jeu.js`). Il doit être possible jusqu'à la fin du mois dans ce climat ; « après le 15 », on ne peut pas le cocher avant. On ne demande de récolter un légume précis que s'il est au plan.
- **Collection** : une carte par légume, en couleurs dès la première récolte notée.
- **Trophées** : 12, avec l'avancée de chacun.
- **Objectif de l'année**, en kilos : l'app en propose un d'après le plan et le niveau, la personne choisit.
- Pas de classement entre voisins (possible plus tard, avec les comptes).

## Choix de réalisation

- `jeu.js`. Tous les potagers de l'appareil comptent ensemble ; une copie de potager ne compte pas deux fois.
- `S.jeu = { vise, defis, g }`, champ facultatif relu par `nettoyerJeu`, donc sans migration. `g` garde les gestes cochés d'un plan effacé. Il suit le compte et la sauvegarde avec le potager.
- Ce qu'on gagne est annoncé une fois, après le geste, quand aucune fenêtre n'est ouverte ; jamais au démarrage, ni quand beaucoup de données arrivent d'un coup.
- Tableau de bord : combien d'appareils ont ouvert la page, choisi un objectif, relevé un défi, atteint chaque grade. Une fois par appareil, sans rien sur la personne ni ses récoltes.
