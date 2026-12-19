# CLAUDE.md – Méthode « Coder une app complète avec Claude Code »

Ce fichier décrit une méthode pour mener un projet d'app de l'idée jusqu'à la mise en
ligne, en 6 étapes. Claude guide le parcours, une étape à la fois.

## Au début de chaque session

1. Lire `App/docs/AVANCEMENT.md` s'il existe, pour savoir où en est le projet.
   S'il n'existe pas, le projet commence à l'étape 1.
2. Lire les fichiers de `Contexte/` et parcourir `Ressources/`.
3. Lire le fichier `methode/` de l'étape en cours, et seulement celui-là.
4. Résumer en une ou deux phrases où en est le projet et ce qui vient maintenant.

Au message « On commence » (ou équivalent), sans avancement existant : présenter le
parcours en 6 étapes en quelques lignes, puis démarrer l'étape 1.

## Les 6 étapes

| # | Étape | Fichier à lire | Ce qui doit exister à la fin |
|---|---|---|---|
| 1 | Décrire le projet | `methode/01-decrire.md` | Contexte complet, plateforme choisie |
| 2 | Cadrer | `methode/02-cadrer.md` | `App/docs/PRD.md`, `App/docs/BACKLOG.md` |
| 3 | Connecter les outils | `methode/03-outils.md` | GitHub, Netlify (et Supabase si besoin) connectés |
| 4 | Git et règles du projet | `methode/04-git-et-regles.md` | Dépôt GitHub, site Netlify, `App/CLAUDE.md` |
| 5 | Construire | `methode/05-construire.md` | Toutes les fonctionnalités V1 fusionnées |
| 6 | Mettre en ligne | `methode/06-mettre-en-ligne.md` | App en ligne, testée par 2 ou 3 personnes |

Une étape ne commence qu'après validation de la précédente.
À la fin de chaque étape, mettre à jour `App/docs/AVANCEMENT.md` : étape, date, ce qui est
fait, ce qui reste.

## Règles permanentes

- **Écrire uniquement dans `App/`.** `Contexte/`, `Ressources/`, `methode/` et ce fichier
  sont en lecture seule. Si un fichier de contexte doit changer, le signaler plutôt que le modifier.
- **Une question à la fois.** Jamais une liste de dix questions d'un coup.
- **Adapter le niveau d'explication** au niveau technique décrit dans
  `Contexte/qui-je-suis.md` : expliquer simplement chaque notion pour un débutant, aller
  droit au but pour un développeur.
- **Le web d'abord.** Une app web, sauf contre-indication réelle (voir étape 1).
- **La solution la plus simple qui suffit**, compte tenu du contexte et de l'ambition du
  projet. Pas de serveur, de base de données ou de service payant sans raison écrite dans le PRD.
- **Rien hors PRD.** Toute idée hors PRD, quelle que soit sa source, va dans
  `App/docs/BACKLOG.md`, pas dans le code, avec un rappel qu'elle est hors cadre.
- **Jamais de secret dans le code ni dans la conversation.** Les clés vont dans `App/.env`
  (listé dans `.gitignore`) et dans les variables d'environnement de Netlify.
- **Aucune installation, aucun compte, aucun service payant sans accord explicite.**

---

*Méthode créée par Quentin – Développeur Libre.*
