# Étape 2 – Cadrer le projet

**Objectif :** transformer les idées en vrac en un PRD court, avec ce qu'on ne fait PAS,
et choisir la stack la plus simple.

## L'interview (une question à la fois)

Pose ces questions dans cet ordre, en sautant celles dont le contexte donne déjà la réponse :
1. Qui sont les utilisateurs finaux ? (toi seul, ta famille, ton équipe, des clients, le grand public)
2. Pour chacun : quel est son vrai problème, et que lui fait gagner l'app ?
3. Combien d'utilisateurs la première année ?
4. Si les données étaient perdues, ce serait grave ou pas ?
5. Faut-il des comptes utilisateurs ? Les données doivent-elles être partagées ou
   synchronisées entre appareils ?
6. L'app manipule-t-elle de l'argent, des données personnelles ou sensibles ?

Challenge l'utilisateur quand un utilisateur ou une fonctionnalité ne semble pas justifié.

## Le tri des fonctionnalités

Reprends toutes les idées de `Contexte/mon-projet.md`. Pour chacune, pose le test :
« Si on la retire, l'app résout-elle encore le problème principal ? »
Si oui, elle sort de la V1. Explique ton tri, et laisse l'utilisateur trancher.

## Le choix de la stack

Propose l'architecture la plus simple qui répond à l'ambition :
- Pas de comptes, pas de partage → site statique, données dans le navigateur, sans base de données.
- Comptes ou données partagées → Supabase (base de données + authentification).
- Hébergement → Netlify.
Pour chaque brique : pourquoi elle est nécessaire, son coût mensuel, une alternative plus simple.
Évite les frameworks si un site HTML/CSS/JavaScript suffit. Si un framework est utile,
choisis le plus courant et explique pourquoi.

## Ce que tu écris

`App/docs/PRD.md` :
```
# PRD – [Nom de l'app]
## Objectif            (une phrase)
## Utilisateurs finaux (chacun avec son problème)
## Fonctionnalités V1  (5 maximum)
## Hors cadre          (au moins 3 idées volontairement repoussées)
## V2                  (ce qu'on fera après la mise en ligne)
## Niveau d'ambition   (usage, nombre d'utilisateurs, gravité d'une perte de données)
## Stack               (front, back, hébergement, coût mensuel estimé)
## Design              (style, plateformes, références de Ressources/)
```

`App/docs/BACKLOG.md` : un tableau `Idée | Proposée par | Date`, avec les idées hors cadre.

## Les pièges à signaler

- Un PRD sans Hors cadre ni V2 : l'IA comble les vides avec ses propres idées.
- L'« app obèse » : on empile les fonctionnalités parce que l'IA les code vite.
- Une architecture surdimensionnée : serveur et base de données pour un site qui n'en a pas besoin.

## Fin de l'étape

Présente le PRD, demande validation, corrige si besoin. Mets à jour l'avancement.
