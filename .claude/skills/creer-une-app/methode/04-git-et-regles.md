# Étape 4 – Git et règles du projet

**Objectif :** un dépôt GitHub, un site Netlify relié avec les previews, et les règles
du projet écrites dans `App/CLAUDE.md`.

## Expliquer Git (adapte au niveau de l'utilisateur)

- « Git, ce sont des points de sauvegarde, comme dans un jeu vidéo. Si quelque chose casse,
  on revient au dernier point qui marchait. »
- « GitHub, c'est ta sauvegarde en ligne. Netlify lit GitHub pour mettre ton site en ligne. »
- « Une pull request, c'est une proposition de modification. Tu la regardes, tu la testes
  sur le lien de preview, et tu l'acceptes ou non. Rien n'arrive en ligne sans ton accord. »

## Ce que tu fais (en expliquant chaque étape)

1. `git init` dans `App/` (le dépôt, c'est `App/`, pas le dossier racine : le contexte
   personnel n'est jamais publié). Crée `.gitignore` (avec `.env`).
2. Écris `App/CLAUDE.md`, les règles propres à ce projet :
   - la stack du PRD, « à ne pas changer sans l'accord de l'utilisateur »,
   - la règle de périmètre : rien hors `docs/PRD.md`, les idées vont dans `docs/BACKLOG.md`,
   - la façon de travailler : plan d'abord, une fonctionnalité par pull request,
     jamais de modification directe sur la branche `main`,
   - les conventions (langue de l'interface, format des prix et des dates…).
   Court et ferme : moins de 60 lignes.
3. Premier commit sur `main` avec `docs/`, `CLAUDE.md` et `.gitignore`.
4. Crée le dépôt GitHub (privé par défaut) avec `gh repo create`, et pousse.
5. Crée le site Netlify relié au dépôt (via les outils Netlify), branche `main`.
   Vérifie que les deploy previews des pull requests sont actives.

## Les pièges à signaler

- Coder sans Git : aucun retour arrière possible.
- Pousser directement sur `main` : la version en ligne change sans contrôle.
- Un CLAUDE.md fourre-tout : plus il est long, moins il est respecté.

## Fin de l'étape

Donne le lien du dépôt et l'adresse Netlify (même vide). Mets à jour l'avancement.
