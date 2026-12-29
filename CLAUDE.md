# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

L'utilisateur travaille en français : répondre, nommer les commits et rédiger les textes des sites en français.

## Nature du dépôt

Ce n'est pas une application unique : c'est un **conteneur de sites statiques** servis tels quels (GitHub Pages, `.nojekyll`) et copiés sur Hostinger. Chaque dossier de premier niveau est un livrable indépendant, sans build commun, sans dépendances npm à la racine, sans tests ni lint.

| Dossier / fichiers | Nature | Source de vérité |
|---|---|---|
| `index.html`, `index.rsc`, `_next/`, `.vite/`, `_headers`, `404.html`, `og.png`, `tambouloup-loup.jpeg`, `vinext-client-entry-manifest.json` | Site Tambouloup **compilé** (vinext = Next.js sur Vite/Cloudflare) | Branche `source` (app Next/React sous `app/`, `npm run build`, tests `npm test`). Ne jamais éditer ces fichiers générés à la main. |
| `template-paysagiste/` | Générateur de sites pour paysagistes, piloté par une config JSON par client | Ce dossier |
| `demo-paysage/`, `demo-samuel/` | Sorties de `template-paysagiste` (clients `atelier-paysage`, `samuel-elagage`) copiées depuis `dist/` | `template-paysagiste/clients/<slug>/config.json` |
| `paysage/` | Landing page de l'offre d'abonnement paysagistes (HTML/CSS/JS sans build). Branding centralisé dans `assets/js/config.js` ; voir `paysage/README.md` | Ce dossier |
| `devis/` | Générateur de devis 100 % navigateur (localStorage, jsPDF vendored dans `vendor/`) ; bibliothèque de prix `PRESTATIONS` en tête de `app.js` | Ce dossier |
| `simulateur/` | Simulateur de prix paysagiste ; `fiche.php` reçoit les fiches artisans : CSV rangé hors de `public_html` (dossier `donnees-simulateur/`, repli `simulateur/prive/`), lu par le Google Sheet via `fiche.php?export=<clé>` ; la clé est générée sur le serveur et ne doit jamais être commitée | Ce dossier |
| `au-potager/` | App de gestion de potager (PWA Preact + TypeScript, Vite, données locales IndexedDB). Source dans `app/` (`npm test`, `npm run e2e`, `npm run images`, `npm run build`), images fournies dans `images/source/`, mise en ligne par `deploy-hostinger.mjs`. Conception : `docs/superpowers/specs/2026-12-14-au-potager-design.md` | Ce dossier |
| `planif-potager/` | Planificateur de potager (plan par cases de 50 cm, calendrier selon le climat, récoltes estimées, alertes de voisinage entre cultures), HTML/CSS/JS sans build, données en localStorage, PWA hors-ligne. Base de cultures dans `data.js` ; périmètre dans `PRD.md`, règles de travail dans `planif-potager/CLAUDE.md` | Ce dossier |
| `mister-potager/` | Site de présentation de l'app Mister Potager (`planif-potager/`), une page HTML/CSS/JS sans build, plus des pages de conseils générées par `planif-potager/docs/guide/generer.mjs` (ne pas les éditer à la main). Images tirées de la vraie app ; voir `mister-potager/README.md` | Ce dossier |
| `simulateur-*.zip` | Archives de `simulateur/` pour upload Hostinger : les fichiers (dont `.htaccess`) **à la racine du zip** (pas de dossier parent) | Régénérer depuis `simulateur/` à chaque changement, en nouvelle version |

## Nouvelle app

Pour lancer une nouvelle app ou mini-app, suivre le skill `creer-une-app` (`.claude/skills/creer-une-app/SKILL.md`) : 6 étapes, un dossier de premier niveau par app avec `docs/` (CONTEXTE, PRD, BACKLOG, AVANCEMENT) et son `CLAUDE.md`. Le dépôt est public : jamais de contexte personnel commité.

## template-paysagiste

```bash
cd template-paysagiste
npm run create-client      # assistant 5 questions -> clients/<slug>/config.json (mode démo) + build
npm run build <slug>       # = node build.js <slug>  -> dist/<slug>/
npm run build:all          # tous les clients
npm run serve              # sert dist/ sur http://localhost:8180
```

Aucune dépendance (pas de `npm install`). Architecture :
- `clients/<slug>/config.json` : tout le contenu d'un client (textes, services, couleurs, `demoMode`, `domain`, bloc `legal`, avis). Photos dans `clients/<slug>/img/`, copiées vers `assets/img/client/` au build.
- `lib/render.js` : génère toutes les pages (index, mentions légales, confidentialité, 404, robots, sitemap, `.htaccess`, favicon, `config.js` runtime) à partir de la config.
- `assets/` et `api/` sont partagés et copiés tels quels dans chaque `dist/<slug>/`. `api/lead.php` traite le formulaire ; `api/config.php` (identifiants, ignoré par git) se crée sur le serveur à partir de `config.sample.php`.
- `demoMode: true` => noindex + robots Disallow + bandeau « démo » + formulaire sans envoi. Passer en `false` seulement avec vrai domaine et mentions légales complètes.

Règles : ne jamais modifier `dist/` ni les copies `demo-*/` directement (une amélioration va dans `assets/` ou `lib/render.js`, puis rebuild) ; ne pas dupliquer un site pour en faire un autre. Pour publier une démo dans ce dépôt, rebuild puis recopier `dist/<slug>/` dans le dossier `demo-*` correspondant. Détails : `template-paysagiste/CREATE_NEW_CLIENT.md`.

## Déploiement et branches

- Les sites en production sont sur **Hostinger** (hors GitHub Pages) ; un upload Hostinger porte sur le **contenu** d'un dossier, à la racine de `public_html/`.
- Ce dépôt a de nombreuses branches indépendantes, dont certaines sont des sources ou des cibles de déploiement : `source` (app Tambouloup), `hostinger-deploy`, `hostinger-devis`, `gh-pages`, et des branches `claude/*` (dont certaines sont suivies par Git Hostinger : un push y déploie en production). Vérifier le rôle d'une branche avant d'y pousser.
- Les fichiers PHP (`simulateur/fiche.php`, `template-paysagiste/api/*.php`) ne s'exécutent que sur Hostinger, pas sur GitHub Pages.
