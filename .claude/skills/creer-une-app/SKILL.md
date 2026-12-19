---
name: creer-une-app
description: Méthode en 6 étapes (décrire, cadrer, outils, Git et règles, construire, mettre en ligne) pour mener une nouvelle app web de l'idée à la mise en ligne, une étape et une fonctionnalité à la fois. À utiliser quand l'utilisateur dit « On commence », lance une nouvelle app ou mini-app, ou reprend un projet qui a un docs/AVANCEMENT.md.
---

# Créer une app — méthode en 6 étapes

Méthode tirée du kit « Coder une app complète avec Claude Code » de Quentin (Développeur Libre), `LISEZ-MOI-kit.md`. Le fichier d'origine est `methode/00-CLAUDE-original.md`. Les fichiers `methode/01` à `06` sont ceux du kit, inchangés. **Ce fichier-ci prime sur eux là où ils diffèrent**, parce que ce dépôt ne ressemble pas au dossier du kit (voir « Adaptations »).

## Au début de chaque session sur un projet

1. Repérer le dossier de l'app (`<app>/` à la racine du dépôt) et lire `<app>/docs/AVANCEMENT.md` s'il existe. Sinon, le projet commence à l'étape 1.
2. Lire `<app>/docs/CONTEXTE.md` (le projet) et le profil de l'utilisateur dans la mémoire (voir « Contexte personnel »).
3. Lire le fichier `methode/` de l'étape en cours, et seulement celui-là.
4. Résumer en une ou deux phrases où en est le projet et ce qui vient maintenant.

Au message « On commence » sans projet existant : présenter le parcours en 6 étapes en quelques lignes, demander le nom de l'app, puis démarrer l'étape 1.

## Les 6 étapes

| # | Étape | Fichier | Ce qui doit exister à la fin |
|---|---|---|---|
| 1 | Décrire | `methode/01-decrire.md` | `<app>/docs/CONTEXTE.md` complet, plateforme choisie |
| 2 | Cadrer | `methode/02-cadrer.md` | `<app>/docs/PRD.md`, `<app>/docs/BACKLOG.md` |
| 3 | Outils | `methode/03-outils.md` | seulement ce que le PRD demande (voir « Adaptations ») |
| 4 | Git et règles | `methode/04-git-et-regles.md` | branche de travail, `<app>/CLAUDE.md` |
| 5 | Construire | `methode/05-construire.md` | toutes les fonctionnalités V1 validées |
| 6 | Mettre en ligne | `methode/06-mettre-en-ligne.md` | app en ligne, testée par 2 ou 3 personnes |

Une étape ne commence qu'après validation de la précédente. À la fin de chaque étape, mettre à jour `<app>/docs/AVANCEMENT.md` : étape, date, ce qui est fait, ce qui reste.

## Règles permanentes (du kit)

- **Une question à la fois.** Jamais une liste de dix questions d'un coup.
- **Le web d'abord**, sauf contre-indication réelle (étape 1).
- **La solution la plus simple qui suffit.** Pas de serveur, de base de données ou de service payant sans raison écrite dans le PRD.
- **Rien hors PRD.** Toute idée hors PRD, quelle que soit sa source (y compris Claude), va dans `<app>/docs/BACKLOG.md`, pas dans le code.
- **Jamais de secret dans le code ni dans la conversation.**
- **Aucune installation, aucun compte, aucun service payant sans accord explicite.**
- Ne pas modifier les fichiers de ce skill pendant un projet.

## Adaptations à ce dépôt

Ce dépôt est **public** et servi tel quel sur le web (GitHub Pages). Tout ce qui y est commité est lisible par tous.

- **Contexte personnel :** il ne va jamais dans le dépôt, donc pas de `Contexte/qui-je-suis.md` commité. Le profil de l'utilisateur (niveau, budget, priorités, contraintes) est dans la mémoire Claude Code, note `user_conditions_business.md`. Le lire, compléter par questions si besoin, et ne garder dans `<app>/docs/CONTEXTE.md` que le projet (modèle `modeles/mon-projet.md`), sans rien de personnel.
- **Ressources :** dans `<app>/ressources/`, en vérifiant les droits de chaque image. Les sources libres sont créditées dans l'app.
- **Dépôt :** l'app est un dossier de premier niveau de ce dépôt (`<app>/`), pas un nouveau `git init`. Elle a son propre dépôt GitHub seulement si l'utilisateur le demande ; dans ce cas, proposer la création avec l'outil prévu pour ça.
- **Branches :** travailler sur la branche `claude/*` de la session, jamais directement sur `main` ni sur les branches de déploiement (`hostinger-*`, `source`, `gh-pages` : voir le `CLAUDE.md` racine).
- **Pull request :** une par fonctionnalité, comme dans le kit. La proposer à la fin de chaque phase et ne l'ouvrir que lorsque l'utilisateur dit oui ; il la fusionne lui-même.
- **Hébergement :** Hostinger, déjà payé, plutôt que Netlify. Utiliser un sous-domaine gratuit créé par l'API Hostinger. Lire d'abord les notes mémoire `*_hostinger.md` : déploiements existants, et le piège de l'archive qui vide `public_html`. Ne mettre en ligne qu'avec l'accord de l'utilisateur. Garder `noindex` tant que l'app n'a pas de vrai domaine.
- **Preview :** un artifact Claude de l'app, mis à jour à chaque phase, avec 3 à 5 choses précises à tester. S'y ajoutent une vérification Playwright sur ordinateur et mobile, sans erreur dans la console.
- **Base de données :** Supabase seulement si le PRD prévoit des comptes ou du partage. Sinon, `localStorage` avec export et import d'un fichier.
- **Stack par défaut :** HTML, CSS et JavaScript sans build, comme `planif-potager/`, qui sert d'exemple complet (PRD et règles).
- **Langue :** tout en français (interface, docs, commits).
