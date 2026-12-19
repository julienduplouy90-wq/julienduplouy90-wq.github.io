# Coder une app complète avec Claude Code – le kit

*Par Quentin – Développeur Libre. Accompagne la vidéo « Coder une app complète avec Claude Code ».*

Ce dossier contient toute la méthode de la vidéo. Tu n'as pas besoin de la lire :
Claude la lit pour toi et te guide étape par étape.

## Démarrer en 3 minutes

1. **Copie ce dossier** et renomme-le avec le nom de ton projet.
2. **Remplis tes deux fichiers de contexte** dans `Contexte/` :
   - `qui-je-suis.md` : qui tu es, ton niveau, tes priorités
   - `mon-projet.md` : ton idée et toutes tes envies de fonctionnalités, en vrac
   (Et si tu as des inspirations, des logos ou des images, mets-les dans `Ressources/`.)
3. **Ouvre le dossier avec Claude Code** et écris simplement : `On commence`

Claude lit `CLAUDE.md`, vérifie ton contexte, puis te guide dans l'ordre :

| Étape | Ce qui se passe |
|---|---|
| 1. Décrire | Claude vérifie que ton contexte est complet et te pose les questions manquantes |
| 2. Cadrer | Claude t'interviewe, écrit ton PRD (V1, Hors cadre, V2) et choisit la stack la plus simple |
| 3. Outils | Claude t'aide à connecter GitHub, Netlify et, si besoin, Supabase |
| 4. Git et règles | Claude crée ton dépôt, met en place les pull requests et le CLAUDE.md de ton projet |
| 5. Construire | Une fonctionnalité à la fois : plan, pull request, lien de preview, validation |
| 6. Mettre en ligne | Ton app en ligne, ton nom de domaine si tu en veux un |

Tu peux t'arrêter quand tu veux : Claude note où tu en es dans `App/docs/AVANCEMENT.md`
et reprend au bon endroit à la session suivante.

## Ce qu'il faut savoir

- **Claude n'écrit que dans `App/`.** `Contexte/`, `Ressources/`, `methode/` et ce
  `CLAUDE.md` sont protégés en écriture (réglage dans `.claude/settings.json`).
  C'est un garde-fou, pas un coffre-fort : relis quand même ce que Claude te propose.
- **Seul `App/` part sur GitHub.** Ton contexte personnel reste sur ton ordinateur.
- **Tu n'as rien à installer à l'avance** à part Claude Code : Claude te dira quoi
  installer, au moment où tu en as besoin.

## Pour aller plus loin

- La vidéo : https://youtu.be/dju2nb6kyiA
- La vidéo « 7 étapes pour créer une app avec l'IA » (le pourquoi de la méthode) : https://youtu.be/alF6nEADNe8
- Le livre « Coder une application avec l'IA » : https://amzn.eu/d/0cr8umJP
- Tu diriges une PME et tu veux un outil interne sur mesure : https://agence.developpeurlibre.com
