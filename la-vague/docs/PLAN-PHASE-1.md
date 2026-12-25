# Phase 1 « La Vague » — plan de construction

> **Pour l'agent qui construit :** suivre ce plan tâche par tâche avec superpowers:executing-plans ou superpowers:subagent-driven-development. Les étapes sont des cases à cocher.

**But :** mettre en ligne le défi de trois minutes, partageable, avec la page d'aide et des compteurs sans identité.

**Architecture :** une app web sans build. La règle du jeu est un module pur, testé sans navigateur ; le dessin, l'appui et le partage sont des modules séparés qui la lisent. Un seul fichier PHP compte des totaux par jour.

**Outils :** HTML, CSS, JavaScript (modules), PHP 8 avec SQLite, `node --test`, Playwright déjà installé. Aucune dépendance npm.

**Conception :** `la-vague/docs/PRD.md`

**Départ :** cette phase ne commence qu'après l'essai jetable (phase 0) sur un vrai iPhone et un vrai Android. La durée retenue après l'essai remplace 180 000 ms partout.

## Contraintes générales

- Dépôt privé `tiens-la-vague`. Ce dépôt public ne reçoit ni le code ni les séances.
- Aucune mention du porno dans l'accueil, l'aperçu du lien, l'image, l'adresse ou l'icône.
- Ni compte, ni outil de mesure tiers, ni ressource chargée depuis un autre site.
- Tutoiement, phrases courtes, jamais de reproche.
- « Besoin d'aide ? » visible partout, sauf pendant une vague.
- Lisible à 260 px de large, téléphone couché compris.
- `noindex` jusqu'au vrai domaine.
- Commits en français.

## À surveiller

1. **Deux doigts ou la paume :** lever un doigt ne casse rien tant qu'un autre touche l'écran (tâche 2).
2. **Le téléphone se verrouille pendant la vague :** au retour, elle est cassée, jamais finie toute seule (tâche 1).
3. **Appui long sur iPhone :** ni loupe, ni menu, ni sélection de texte (tâche 2, et test sur appareil).
4. **Partage annulé :** aucun message d'erreur, et le partage n'est pas compté (tâche 3).
5. **Stockage bloqué ou serveur injoignable :** la vague marche quand même (tâches 3 et 5).

## Fichiers

| Fichier | Rôle |
|---|---|
| `public/index.html`, `public/style.css` | Écrans accueil, vague, fin |
| `public/js/vague.js` | Règle du jeu, sans navigateur |
| `public/js/phrases.js` | Phrases affichées selon le temps |
| `public/js/mer.js` | Dessin de la mer |
| `public/js/appui.js` | Doigts, souris, clavier, changement d'app |
| `public/js/partage.js` | Message, lien, image du défi |
| `public/js/compteurs.js` | Envoi des totaux |
| `public/js/app.js` | Relie les modules et les écrans |
| `public/compte.php` | Compteurs du jour |
| `public/aide.html`, `public/confidentialite.html`, `public/mentions.html` | Pages fixes |
| `public/sw.js`, `public/manifest.webmanifest`, `public/icones/`, `public/defi.png` | Hors connexion, installation, aperçu |
| `deploy-hostinger.mjs`, `hostinger.json` | Mise en ligne, repris de `planif-potager/` |
| `tests/` | Tests |

---

### Tâche 1 : la règle du jeu

**Fichiers :** créer `public/js/vague.js`, `public/js/phrases.js`, `tests/vague.test.mjs`

**Interfaces produites :**
- `creerVague({ duree = 180000, grace = 2000 })` rend `{ appuyer(t), lacher(t), avancer(t), etat() }`, avec `t` en millisecondes.
- `etat()` rend `{ phase, ecoule, reste }`, où `phase` vaut `'attente' | 'tenue' | 'grace' | 'cassee' | 'finie'`.
- `hauteur(ecoule, duree)` rend un nombre de 0 à 1.
- `phraseA(ecoule, duree)` rend une chaîne.

- [ ] **Écrire les tests**

```js
test('tenue jusqu au bout', () => {
  const v = creerVague({}); v.appuyer(0); v.avancer(179999);
  assert.equal(v.etat().phase, 'tenue');
  v.avancer(180000); assert.equal(v.etat().phase, 'finie');
});
test('pouce reposé avant 2 s : on continue, la pause ne compte pas', () => {
  const v = creerVague({}); v.appuyer(0); v.lacher(10000); v.appuyer(11900); v.avancer(12900);
  assert.deepEqual(v.etat(), { phase: 'tenue', ecoule: 11000, reste: 169000 });
});
test('pouce levé plus de 2 s : cassée, avec le temps tenu', () => {
  const v = creerVague({}); v.appuyer(0); v.lacher(72000); v.avancer(74001);
  assert.equal(v.etat().phase, 'cassee'); assert.equal(v.etat().ecoule, 72000);
});
test('téléphone verrouillé puis rouvert : cassée, pas finie', () => {
  const v = creerVague({}); v.appuyer(0); v.lacher(30000); v.avancer(900000);
  assert.equal(v.etat().phase, 'cassee');
});
test('après une vague cassée, appuyer repart de zéro', () => {
  const v = creerVague({}); v.appuyer(0); v.lacher(5000); v.avancer(8000); v.appuyer(9000); v.avancer(10000);
  assert.deepEqual(v.etat(), { phase: 'tenue', ecoule: 1000, reste: 179000 });
});
test('la vague monte, culmine, retombe', () => {
  assert.equal(hauteur(0, 180000), 0);
  assert.ok(hauteur(30000, 180000) < hauteur(60000, 180000));
  assert.ok(hauteur(85000, 180000) >= 0.95);
  assert.equal(hauteur(180000, 180000), 0);
});
test('une phrase nouvelle toutes les 20 s, neuf en tout', () => {
  const s = new Set([...Array(9)].map((_, i) => phraseA(i * 20000 + 1, 180000)));
  assert.equal(s.size, 9);
});
```

- [ ] **Vérifier qu'ils échouent :** `node --test tests/` → module introuvable
- [ ] **Écrire les deux modules.** Montée de 0 à 1/3 de la durée, plateau jusqu'à 11/18, puis descente.
- [ ] **Vérifier :** `node --test tests/` → 7 réussis
- [ ] **Commit :** « La Vague : règle du jeu »

### Tâche 2 : l'écran et l'appui

**Fichiers :** créer `public/index.html`, `public/style.css`, `public/js/mer.js`, `public/js/appui.js`, `public/js/app.js`, `tests/ecran.mjs`

**Interfaces :**
- Utilise la tâche 1.
- `ecouterAppui(zone, { surAppui, surLacher })` : `surLacher` n'est appelé que lorsque plus aucun doigt ne touche la zone. `pointercancel`, `visibilitychange` (page cachée) et `blur` valent un pouce levé.
- `creerMer(canvas)` rend `{ dessiner({ hauteur, temps, calme }) }`.
- `document.body.dataset.ecran` vaut `accueil | vague | fin`. `?duree=<ms>` est accepté seulement sur `localhost`, pour les tests.

- [ ] **Écrire `tests/ecran.mjs`** (Playwright, `?duree=3000`) : appui tenu → écran `fin` et texte « Tu as tenu. » ; relâché plus de 2 s → « Tu as tenu 0:01. On reprend ? » ; deux doigts, un seul levé → toujours en cours ; barre d'espace tenue → `fin` ; « Sans appuyer » → `fin` ; page cachée 3 s → cassée ; à 260 × 565, 390 × 844, 844 × 390 et 1280 × 800, rien ne dépasse et aucune erreur dans la console.
- [ ] **Vérifier qu'il échoue :** `node tests/ecran.mjs`
- [ ] **Construire les écrans.** Textes fixes : « Une envie monte ? », « Pose ton pouce. », « Sans appuyer », « Besoin d'aide ? ». Sur la zone d'appui : `touch-action: none`, `user-select: none`, `-webkit-touch-callout: none`, menu contextuel bloqué. Garder l'écran allumé avec `navigator.wakeLock` s'il existe, sans erreur sinon. Si l'appareil demande moins de mouvement, la mer monte sans houle.
- [ ] **Vérifier :** `node tests/ecran.mjs` → tout passe
- [ ] **Commit :** « La Vague : écran et appui »

### Tâche 3 : la fin, le partage, « L'envie était pour… »

**Fichiers :** créer `public/js/partage.js`, `public/defi.png` ; modifier `index.html`, `app.js`, `tests/ecran.mjs`

**Interfaces :**
- `partagerDefi()` rend `'partage' | 'copie' | 'annule'`.
- Texte exact : « J'ai tenu la vague. À toi. » Lien exact : `<origine>/?defi`, sans autre paramètre.
- `/?defi` affiche « On te lance un défi : tiens la vague trois minutes. » au-dessus de la zone d'appui.
- L'envie choisie est rangée dans `localStorage`, clé `vague-envies`, sous la forme `[{ quand, sujet }]`.

- [ ] **Ajouter les tests :** sans `navigator.share`, le lien est copié et « Lien copié » s'affiche ; partage annulé → rien ne s'affiche ; le lien ne contient que `?defi` ; `localStorage` bloqué → l'écran de fin marche ; chaque sujet (porno, scroll, cigarette, sucre, autre) affiche « Ce parcours n'existe pas encore » et le bouton « Il m'intéresserait ».
- [ ] **Vérifier l'échec, construire, vérifier la réussite :** `node tests/ecran.mjs`
- [ ] **Commit :** « La Vague : fin, partage et envies »

Écart avec la conception : tant que le parcours n'existe pas (phase 2), « porno » donne la même réponse que les autres sujets, avec en plus un lien vers l'aide. Le lien « Mon carnet » n'apparaît pas non plus.

### Tâche 4 : aide, confidentialité, mentions

**Fichiers :** créer les trois pages ; `tests/pages.mjs`

- [ ] **Vérifier chaque numéro et horaire sur son site officiel** (3114, CSAPA, Drogues Info Service, Fil Santé Jeunes, STOP) et noter l'adresse et la date dans `docs/SOURCES.md`.
- [ ] **Tests :** chaque numéro est un lien `tel:` ; toutes les pages mènent à l'aide ; aucune page n'appelle un autre site ; le mot « porno » est absent de `index.html` hors de la liste des envies, et absent du titre, de la description et du manifeste.
- [ ] **Écrire les pages.** La confidentialité suit la section 7 de la conception et n'écrit jamais « 100 % anonyme ». Les mentions attendent les informations légales du porteur du projet, demandées avant la mise en ligne publique.
- [ ] **Vérifier et commit :** « Pages d'aide, de confidentialité et mentions »

### Tâche 5 : compteurs

**Fichiers :** créer `public/compte.php`, `public/js/compteurs.js`, `tests/compte.test.mjs`

**Interfaces :**
- `compter(quoi, sujet)` : n'attend pas la réponse, n'affiche jamais d'erreur.
- `POST /compte.php` avec `{ "quoi": "lancee|tenue|partage|lien|interet", "sujet": "porno|scroll|cigarette|sucre|autre" }` → 204. Valeur inconnue → 400. `sujet` n'est lu que pour `interet`.
- Table `total(jour, quoi, sujet, n)`. Rien d'autre n'est écrit : ni adresse IP, ni appareil, ni heure.
- `GET /compte.php?bilan=<clé>` affiche les totaux ; seule l'empreinte SHA-256 de la clé est dans le code. Mauvaise clé → 404.
- Base dans `donnees-vague/`, à côté du dossier public ; `VAGUE_DONNEES` change ce dossier pour les tests.

- [ ] **Tests avec `php -S` :** deux « lancee » donnent 2 ; valeur inconnue → 400 ; mauvaise clé → 404 ; le schéma n'a que quatre colonnes ; serveur coupé → la vague va au bout ; partage annulé → non compté.
- [ ] **Vérifier l'échec, construire, vérifier la réussite, commit :** « Compteurs sans identité »

### Tâche 6 : hors connexion et installation

**Fichiers :** créer `public/sw.js`, `public/manifest.webmanifest`, `public/icones/`

- [ ] **Tests :** après une première visite, réseau coupé, une vague va au bout ; l'aide s'ouvre ; `compte.php` n'est jamais mis en cache ; nom affiché « Tiens la vague ».
- [ ] **Construire, vérifier, commit :** « Hors connexion et installation »

### Tâche 7 : mise en ligne

**Fichiers :** créer `deploy-hostinger.mjs`, `hostinger.json`, d'après `planif-potager/deploy-hostinger.mjs`

- [ ] **Essai sur un sous-domaine gratuit**, `noindex`. Vérifier que `donnees-vague/` survit à une deuxième mise en ligne et que ses fichiers ne sont pas accessibles par une adresse.
- [ ] **Tests sur appareils :** vrai iPhone (Safari et app installée) et vrai Android, vague entière, écran allumé, aucun menu d'appui long, partage réel vers une messagerie.
- [ ] **Avec l'accord du porteur du projet :** vérification du nom à l'INPI, achat du domaine, mise en ligne publique, retrait de `noindex`.
- [ ] **Essai par 2 ou 3 personnes**, puis première vidéo.
