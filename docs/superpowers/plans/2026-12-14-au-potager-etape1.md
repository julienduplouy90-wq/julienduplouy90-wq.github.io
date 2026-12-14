# Au potager — Étape 1 (potager local, fin janvier 2027) — Plan de construction

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** une app web installable, 100 % locale et hors connexion, qui permet à un jardinier de décrire son jardin, suivre semis et tâches pour 30 légumes selon sa zone, noter ses récoltes et ses graines, et sauvegarder ses données dans un fichier.

**Architecture :** application monopage Preact + TypeScript construite par Vite dans `au-potager/app/`. Toute la logique métier est en fonctions pures dans `src/domain/` (testées par Vitest), les données sont dans IndexedDB via `idb`, l'interface est dans `src/ui/`. Le plan du jardin est un SVG dont les unités sont des centimètres. Aucun serveur à cette étape : le build statique est envoyé sur Hostinger.

**Tech Stack :** Node 22, Vite 6, Preact 10, TypeScript 5 (strict), `idb` 8, `@preact/signals`, `vite-plugin-pwa`, Vitest + `fake-indexeddb` + `@testing-library/preact`, Playwright (déjà installé dans l'environnement, ne pas réinstaller les navigateurs), `sharp` pour les images.

**Spec :** `docs/superpowers/specs/2026-12-14-au-potager-design.md` (sections 6.1, 6.3, 6.4, 6.5, 6.8, 6.9, 8, 11 étape 1). Maquettes : `docs/superpowers/specs/au-potager-maquettes/`.

## Global Constraints

- Tous les textes visibles en français ; dates affichées au format français (« lundi 14 avril »), nombres avec virgule décimale.
- France métropolitaine uniquement ; Corse incluse (2A/2B) ; codes postaux 97xxx/98xxx refusés avec un message.
- Aucun appel réseau nécessaire au fonctionnement (pas de météo, pas de compte à cette étape) ; aucune donnée envoyée à un serveur ; pas de cookie.
- L'app fonctionne sans connexion après la première visite et s'installe sur l'écran d'accueil (manifest + service worker).
- Style : fond `#F6F3EC`, encre `#1E271D`, vert feuille `#3F6B3B`, terracotta `#C4643A`, trait `#E6E1D6`, titres en Georgia/serif, texte en police système ; onglets en bas : Aujourd'hui · Jardin · Récoltes · Graines (Annonces n'apparaît pas à cette étape) ; profil depuis Aujourd'hui.
- 30 légumes, identifiants courts fixés (voir Task 2) ; noms de fichiers images `<id>-jeune.png` / `<id>-adulte.png` comme dans `au-potager/images/PROMPTS.md`.
- Pas de dépendance ajoutée à la racine du dépôt ; tout vit sous `au-potager/`. Ne pas toucher aux autres dossiers.
- `noindex` (balise meta + `robots.txt` Disallow) tant que l'ouverture publique (juin 2027) n'a pas eu lieu.
- Commits en français, sur la branche de travail courante.

## Review Focus

1. **Code postal hors cas simple** : « 20000 » (Corse-du-Sud → 2A), « 20200 » (Haute-Corse → 2B), « 97400 », « 7500 », « 75 001 » avec espace → 2A/2B corrects, DOM refusé avec message, saisie avec espace acceptée, 4 chiffres refusés. Tests dans Task 3.
2. **Fenêtres qui traversent le 1er janvier** (mâche, ail, épinard d'automne semés en octobre-novembre, récoltés en février-mars) : une culture placée en novembre doit avoir sa récolte l'année suivante, et une fenêtre de semis à cheval sur deux années doit apparaître dans les deux. Tests dans Task 4.
3. **Import d'un fichier abîmé ou d'une autre version** : un JSON invalide, un fichier d'une autre app ou une version future ne doit **jamais** effacer les données présentes ; message clair, rien n'est modifié. Tests dans Task 6.
4. **Poids saisi « 1,5 » ou « 1.5 » ou « 800 g »** : virgule acceptée, « g » converti, valeur nulle/négative refusée. Tests dans Task 5.
5. **Supprimer ou redimensionner une planche qui porte des cultures** : la suppression demande confirmation et supprime ses cultures (les récoltes déjà saisies restent) ; après redimensionnement, une culture sortie de la planche est ramenée à l'intérieur. Tests dans Task 8.

---

## Structure des fichiers

```
au-potager/
  app/
    package.json, tsconfig.json, vite.config.ts, index.html
    public/robots.txt, public/icons/ (192, 512, maskable)
    scripts/images.mjs              # PNG de ../images/source → public/img/*.webp
    src/
      data/legumes.json             # 30 légumes (Task 2)
      data/associations.json        # paires bonnes/mauvaises (Task 2)
      data/gelees.json              # dates moyennes de gelée par département (Task 2)
      data/SOURCES.md               # sources des données
      domain/types.ts               # types partagés (Task 1)
      domain/dates.ts               # utilitaires de dates (Task 1)
      domain/zone.ts                # Task 3
      domain/calendrier.ts          # Task 4
      domain/taches.ts              # Task 4
      domain/associations.ts        # Task 4
      domain/recoltes.ts            # Task 5
      domain/graines.ts             # Task 5
      domain/plan.ts                # géométrie du plan (Task 8)
      store/db.ts                   # IndexedDB (Task 6)
      store/sauvegarde.ts           # export/import (Task 6)
      ui/…                          # Tasks 7 à 11
    tests/…                         # miroir de src/
    e2e/parcours.spec.ts            # Task 12
  images/source/                    # PNG fournis par Julien (déjà prévu)
  deploy-hostinger.mjs, hostinger.json   # Task 12
```

---

### Task 1 : Squelette de l'app, types et dates

**Files :**
- Create : `au-potager/app/package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/robots.txt`, `src/main.tsx`, `src/domain/types.ts`, `src/domain/dates.ts`, `.gitignore` (`node_modules`, `dist`)
- Test : `au-potager/app/tests/domain/dates.test.ts`

**Interfaces :**
- Produces (`types.ts`) :
  ```ts
  export type LegumeId = string;               // ex. "tomate"
  export type ModePlacement = "unite" | "rang";
  export interface Legume {
    id: LegumeId; nom: string; mode: ModePlacement;
    espacementCm: number;                       // entre plants
    sensibleGel: boolean;
    semisAbri: [number, number] | null;         // semaines par rapport à la dernière gelée (négatif = avant)
    semisTerre: [number, number] | null;        // idem ; pour les semis d'automne, valeurs par rapport à la PREMIÈRE gelée, voir `semisAutomne`
    semisAutomne: [number, number] | null;      // semaines par rapport à la première gelée (négatif = avant)
    plantation: [number, number] | null;        // semaines par rapport à la dernière gelée
    joursAvantRecolte: [number, number];        // depuis semis en terre ou plantation
    rendementKgParPlant: number;
    consoKgParPersonneSemaine: number;          // utilisé à l'étape 4, renseigné dès maintenant
    prixKg: number;                             // prix de référence €/kg
  }
  export interface Zone { codePostal: string; departement: string; derniereGelee: string /* "MM-JJ" */; premiereGelee: string /* "MM-JJ" */ }
  export type TypeElement = "planche" | "bac" | "serre" | "allee" | "composteur" | "recuperateur" | "pelouse";
  export interface Element { id: string; type: TypeElement; nom: string; x: number; y: number; l: number; h: number } // cm
  export interface Jardin { id: string; largeurCm: number; hauteurCm: number; elements: Element[] }
  export interface Culture {
    id: string; legumeId: LegumeId; elementId: string; mode: ModePlacement;
    x: number; y: number;                       // cm, centre (unité) ou coin haut-gauche (rang)
    l?: number; h?: number; nbPlants: number;   // l/h pour un rang
    debut: string; fin: string | null;          // ISO "AAAA-MM-JJ" ; debut = semis en terre ou plantation
    origine: "semis" | "plantation";
  }
  export interface Recolte { id: string; legumeId: LegumeId; date: string; kg: number }
  export interface Graine { id: string; legumeId: LegumeId; variete: string; quantite: string; peremption: string | null; provenance: string }
  export interface TacheManuelle { id: string; titre: string; date: string; elementId: string | null; faite: boolean }
  export interface Profil { zone: Zone | null; foyer: number; prixPerso: Record<LegumeId, number>; tachesFaites: string[] }
  ```
- Produces (`dates.ts`) : `ajouterJours(iso: string, n: number): string`, `ajouterSemaines(iso: string, n: number): string`, `dateDansAnnee(mmjj: string, annee: number): string`, `entre(iso: string, debut: string, fin: string): boolean` (bornes incluses), `formatFr(iso: string): string` (« lundi 14 avril »), `nouvelId(): string` (`crypto.randomUUID()`).

- [ ] **Step 1 :** Créer le projet (`npm create vite@latest` gabarit `preact-ts` dans `au-potager/app`), ajouter les dépendances listées dans Tech Stack, scripts `dev`, `build`, `test` (`vitest run`), `e2e` (`playwright test`), `images` (`node scripts/images.mjs`). `index.html` en `lang="fr"` avec `<meta name="robots" content="noindex">` ; `robots.txt` = `User-agent: *` / `Disallow: /`.
- [ ] **Step 2 : test qui échoue** — `dates.test.ts` :
  ```ts
  expect(ajouterSemaines("2027-04-10", -6)).toBe("2027-02-27");
  expect(ajouterJours("2027-12-30", 5)).toBe("2028-01-04");
  expect(dateDansAnnee("04-15", 2027)).toBe("2027-04-15");
  expect(entre("2027-04-15", "2027-04-15", "2027-04-20")).toBe(true);
  expect(formatFr("2027-04-12")).toBe("lundi 12 avril");
  ```
- [ ] **Step 3 :** `npm test` → FAIL (module absent).
- [ ] **Step 4 :** Écrire `types.ts` et `dates.ts`. Calculs en UTC (`Date.UTC`) pour éviter les décalages d'heure d'été.
- [ ] **Step 5 :** `npm test` → PASS ; `npm run build` → OK.
- [ ] **Step 6 : Commit** `Au potager : squelette de l'app, types et dates`.

---

### Task 2 : Données des 30 légumes, associations et gelées

**Files :**
- Create : `src/data/legumes.json`, `src/data/associations.json`, `src/data/gelees.json`, `src/data/SOURCES.md`, `src/domain/donnees.ts`
- Test : `tests/domain/donnees.test.ts`

**Interfaces :**
- Produces : `LEGUMES: Legume[]`, `legume(id: LegumeId): Legume` (lève une erreur si inconnu), `ASSOCIATIONS: { a: LegumeId; b: LegumeId; effet: "bonne" | "mauvaise" }[]`, `GELEES: Record<string /* "01".."95", "2A", "2B" */, { derniere: string; premiere: string }>`.

Identifiants fixés (ordre libre) : `tomate, laitue, courgette, radis, carotte, haricot, petitpois, poivron, aubergine, concombre, potiron, poireau, oignon, ail, echalote, pommedeterre, betterave, epinard, blette, chou, brocoli, choufleur, fraisier, basilic, persil, fenouil, navet, mache, mais, melon`.
Noms affichés (`nom`) : le nom français courant avec majuscule initiale (« Tomate », « Laitue », « Haricot vert », « Petit pois », « Pomme de terre », « Chou-fleur », « Fraisier », « Mâche », « Maïs », « Échalote », « Épinard »…).
Mode `rang` pour : radis, carotte, haricot, petitpois, poireau, oignon, ail, echalote, betterave, epinard, mache, navet, persil, mais ; `unite` pour les autres.

Valeurs à compiler à partir de sources publiques françaises (calendriers de semis de référence, fiches techniques maraîchères, normales climatiques Météo-France pour les gelées, prix de détail moyens) ; chaque source citée dans `SOURCES.md`. Les dates de gelée sont des moyennes au chef-lieu de département, suffisantes pour un calendrier.

- [ ] **Step 1 : test qui échoue** — `donnees.test.ts` :
  - 30 légumes, identifiants exactement ceux listés, uniques.
  - pour chaque légume : au moins une des fenêtres `semisAbri | semisTerre | semisAutomne | plantation` non nulle ; chaque fenêtre `[a, b]` avec `a <= b` ; `joursAvantRecolte[0] <= [1]` et `> 0` ; `rendementKgParPlant > 0`, `prixKg > 0`, `espacementCm > 0`.
  - `tomate.sensibleGel === true`, `ail.sensibleGel === false`, `mache.semisAutomne !== null`, `ail.semisAutomne !== null`.
  - `GELEES` a 96 clés (01–95 sans 20, plus 2A et 2B) ; pour chacune `derniere` entre `"02-01"` et `"06-15"` et `premiere` entre `"09-01"` et `"12-31"`.
  - chaque paire d'`ASSOCIATIONS` n'utilise que des identifiants connus ; au moins 25 paires ; `tomate`/`basilic` = bonne ; `haricot`/`oignon` = mauvaise.
- [ ] **Step 2 :** `npm test` → FAIL.
- [ ] **Step 3 :** Remplir les trois JSON, `SOURCES.md`, et `donnees.ts` (import JSON typé).
- [ ] **Step 4 :** `npm test` → PASS.
- [ ] **Step 5 : Commit** `Au potager : données des 30 légumes, associations et gelées`.

---

### Task 3 : Zone climatique depuis le code postal

**Files :** Create `src/domain/zone.ts` · Test `tests/domain/zone.test.ts`

**Interfaces :**
- Consumes : `GELEES` (Task 2), `Zone` (Task 1).
- Produces : `normaliserCodePostal(saisie: string): string | null` ; `departement(cp: string): string` ; `zoneDepuisCodePostal(saisie: string): { ok: true; zone: Zone } | { ok: false; erreur: string }`.

Règle Corse : `20000`–`20199` → `2A`, `20200`–`20999` → `2B`. Messages d'erreur exacts : `"Code postal invalide (5 chiffres)."` et `"Au potager couvre pour l'instant la France métropolitaine."`.

- [ ] **Step 1 : test qui échoue** :
  ```ts
  expect(normaliserCodePostal(" 65 000 ")).toBe("65000");
  expect(normaliserCodePostal("7500")).toBeNull();
  expect(departement("20000")).toBe("2A");
  expect(departement("20200")).toBe("2B");
  expect(departement("06000")).toBe("06");
  const r = zoneDepuisCodePostal("65000");
  expect(r.ok && r.zone.departement).toBe("65");
  expect(zoneDepuisCodePostal("97400")).toEqual({ ok: false, erreur: "Au potager couvre pour l'instant la France métropolitaine." });
  expect(zoneDepuisCodePostal("abc")).toEqual({ ok: false, erreur: "Code postal invalide (5 chiffres)." });
  ```
- [ ] **Step 2 :** `npm test` → FAIL. **Step 3 :** implémenter. **Step 4 :** `npm test` → PASS.
- [ ] **Step 5 : Commit** `Au potager : zone climatique depuis le code postal`.

---

### Task 4 : Calendrier, tâches automatiques et associations

**Files :** Create `src/domain/calendrier.ts`, `src/domain/taches.ts`, `src/domain/associations.ts` · Test `tests/domain/calendrier.test.ts`, `taches.test.ts`, `associations.test.ts`

**Interfaces :**
- Consumes : `legume`, `LEGUMES`, `ASSOCIATIONS` (Task 2) ; `Zone`, `Culture`, `Graine`, `TacheManuelle`, `Jardin` (Task 1) ; `dates.ts`.
- Produces :
  - `type TypeFenetre = "semisAbri" | "semisTerre" | "semisAutomne" | "plantation"`
  - `fenetres(l: Legume, zone: Zone, annee: number): { type: TypeFenetre; debut: string; fin: string }[]` — `semisAbri`, `semisTerre`, `plantation` calées sur `dateDansAnnee(zone.derniereGelee, annee)` ; `semisAutomne` sur `dateDansAnnee(zone.premiereGelee, annee)`.
  - `periodeRecolte(c: Culture): { debut: string; fin: string }` = `debut + joursAvantRecolte`.
  - `stade(c: Culture, iso: string): "jeune" | "adulte"` — `"jeune"` tant que l'âge est < 40 % de `joursAvantRecolte[0]`.
  - `cultureActive(c: Culture, iso: string): boolean` — `debut <= iso` et (`fin` nul ou `iso <= fin`).
  - `interface Tache { id: string; titre: string; date: string; elementId: string | null; source: "culture" | "graine" | "manuelle"; faite: boolean }`
  - `tachesSemaine(entree: { zone: Zone; cultures: Culture[]; graines: Graine[]; manuelles: TacheManuelle[]; faites: string[] }, aujourdhui: string): Tache[]` — fenêtre = `aujourdhui` à `aujourdhui + 6 jours`, triées par date.
  - `conflits(cultures: Culture[], jardin: Jardin): { a: Culture; b: Culture }[]` — deux cultures actives à la même date sur le **même élément** et formant une paire « mauvaise ».
  - `bonnesAssociations(id: LegumeId): LegumeId[]`.

Règles des tâches (identifiants **déterministes**, pour mémoriser « faite » dans `Profil.tachesFaites`) :
- culture dont `debut` tombe dans la semaine → « Semer {nom} » ou « Planter {nom} » selon `origine`, id `"c:{culture.id}:debut"` ;
- culture dont le début de récolte tombe dans la semaine → « Commencer à récolter {nom} », id `"c:{culture.id}:recolte"` ;
- graine en stock dont une fenêtre de semis s'ouvre dans la semaine → « Tu as des graines de {nom} : c'est le moment de semer », id `"g:{graine.id}:{type}:{annee}"` ;
- tâches manuelles de la semaine, id = leur id.

- [ ] **Step 1 : tests qui échouent** :
  - zone `{ derniereGelee: "04-15", premiereGelee: "11-01" }`, tomate `plantation: [0, 4]` → fenêtre plantation `2027-04-15` → `2027-05-13`.
  - mâche `semisAutomne: [-10, -4]` en 2027 → `2027-08-23` → `2027-10-04`.
  - **passage d'année** : culture d'ail `debut: "2027-11-05"`, `joursAvantRecolte: [210, 250]` → `periodeRecolte.debut` en 2028 ; `tachesSemaine` au `2028-06-01` contient « Commencer à récolter Ail » si la date tombe dans la semaine (construire la donnée de test pour qu'elle y tombe).
  - `stade` : culture tomate débutée il y a 10 jours → `"jeune"` ; il y a 60 jours → `"adulte"`.
  - `tachesSemaine` : une culture débutant demain → titre `"Planter Tomate"`, id `"c:<id>:debut"` ; une tâche dont l'id est dans `faites` → `faite: true`.
  - `conflits` : haricot et oignon actifs sur la même planche → 1 conflit ; sur deux planches différentes → 0 ; haricot terminé (`fin` passée) → 0.
- [ ] **Step 2 :** `npm test` → FAIL. **Step 3 :** implémenter les trois fichiers. **Step 4 :** `npm test` → PASS.
- [ ] **Step 5 : Commit** `Au potager : calendrier, tâches et associations`.

---

### Task 5 : Récoltes (saisie, totaux) et graines (péremption)

**Files :** Create `src/domain/recoltes.ts`, `src/domain/graines.ts` · Test `tests/domain/recoltes.test.ts`, `graines.test.ts`

**Interfaces :**
- Produces :
  - `lirePoids(saisie: string): number | null` — kg ; accepte `"1,5"`, `"1.5"`, `"1,5 kg"`, `"800 g"`, `"800g"` ; refuse vide, 0, négatif, texte.
  - `prixKg(id: LegumeId, profil: Profil): number` — `profil.prixPerso[id]` sinon `legume(id).prixKg`.
  - `totauxSaison(recoltes: Recolte[], profil: Profil, annee: number): { kg: number; euros: number; parMois: number[] /* 12 valeurs en kg */; parLegume: { legumeId: LegumeId; kg: number }[] }`.
  - `etatGraine(g: Graine, aujourdhui: string): "ok" | "bientot" | "perimee"` — `bientot` si péremption dans les 60 jours.
- [ ] **Step 1 : tests qui échouent** :
  ```ts
  expect(lirePoids("1,5")).toBe(1.5); expect(lirePoids("800 g")).toBe(0.8);
  expect(lirePoids("0")).toBeNull(); expect(lirePoids("-2")).toBeNull(); expect(lirePoids("beaucoup")).toBeNull();
  ```
  - `totauxSaison` : 2 kg de tomate en juillet 2027 + 1 kg de tomate en août 2027 + 5 kg en 2026, tomate à 4 €/kg, `prixPerso` vide → `{ kg: 3, euros: 12 }`, `parMois[6] === 2` ; avec `prixPerso.tomate = 3` → `euros: 9`.
  - `etatGraine` : péremption `2027-03-01` au `2027-01-15` → `"bientot"` ; au `2027-03-02` → `"perimee"` ; `null` → `"ok"`.
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter (arrondir les euros à 2 décimales). **Step 4 :** PASS.
- [ ] **Step 5 : Commit** `Au potager : récoltes et graines`.

---

### Task 6 : Stockage local et sauvegarde fichier

**Files :** Create `src/store/db.ts`, `src/store/sauvegarde.ts` · Test `tests/store/db.test.ts`, `sauvegarde.test.ts` (avec `import "fake-indexeddb/auto"`)

**Interfaces :**
- Consumes : types de Task 1.
- Produces :
  - Base IndexedDB `au-potager`, version 1, magasins : `jardin`, `cultures`, `recoltes`, `graines`, `taches`, `profil` (clé `id` ; `jardin` et `profil` ont un seul enregistrement de clé `"principal"`).
  - `ouvrir(): Promise<IDBPDatabase>` ; pour chaque magasin de listes : `lister<T>(magasin): Promise<T[]>`, `enregistrer<T extends { id: string }>(magasin, objet): Promise<void>`, `supprimer(magasin, id): Promise<void>` ; `lireJardin(): Promise<Jardin | null>`, `ecrireJardin(j: Jardin)`, `lireProfil(): Promise<Profil>` (profil par défaut : `{ zone: null, foyer: 2, prixPerso: {}, tachesFaites: [] }`), `ecrireProfil(p: Profil)`.
  - `demanderPersistance(): Promise<boolean>` — `navigator.storage?.persist?.()`.
  - `exporter(): Promise<Blob>` — JSON `{ app: "au-potager", version: 1, exporteLe: string, jardin, cultures, recoltes, graines, taches, profil }`, fichier nommé `au-potager-AAAA-MM-JJ.json` par l'UI.
  - `type Sauvegarde = { app: "au-potager"; version: 1; exporteLe: string; jardin: Jardin | null; cultures: Culture[]; recoltes: Recolte[]; graines: Graine[]; taches: TacheManuelle[]; profil: Profil }`
  - `verifierImport(texte: string): { ok: true; donnees: Sauvegarde } | { ok: false; erreur: string }` — **pure, ne touche pas la base**.
  - `importer(d: Sauvegarde): Promise<void>` — remplace tout dans **une seule transaction** (tout ou rien).
- Messages exacts : `"Ce fichier n'est pas une sauvegarde Au potager."`, `"Cette sauvegarde vient d'une version plus récente de l'app. Mets l'app à jour puis réessaie."`.
- [ ] **Step 1 : tests qui échouent** :
  - `enregistrer` puis `lister` renvoie l'objet ; `supprimer` l'enlève ; `lireProfil` sans données renvoie le profil par défaut.
  - aller-retour : remplir la base, `exporter`, vider, `verifierImport` + `importer` → mêmes données.
  - `verifierImport("{pas du json")` → erreur « n'est pas une sauvegarde » ; `{"app":"autre"}` → idem ; `version: 2` → message « version plus récente » ; **après chacun de ces échecs, la base contient toujours les données d'avant** (Review Focus 3).
  - un objet `cultures` contenant un élément sans `id` → refusé.
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter. **Step 4 :** PASS.
- [ ] **Step 5 : Commit** `Au potager : stockage local et sauvegarde`.

---

### Task 7 : Coque de l'app, premier lancement et profil

**Files :** Create `src/ui/App.tsx`, `src/ui/theme.css`, `src/ui/Onglets.tsx`, `src/ui/PremierLancement.tsx`, `src/ui/Profil.tsx`, `src/ui/etat.ts` · Test `tests/ui/premier-lancement.test.tsx`

**Interfaces :**
- Consumes : `zoneDepuisCodePostal` (Task 3), `db.ts` et `sauvegarde.ts` (Task 6).
- Produces : `etat.ts` — un store Preact (`@preact/signals`) exposant `jardin`, `cultures`, `recoltes`, `graines`, `tachesManuelles`, `profil` (signaux) et `charger(): Promise<void>`, plus des actions `sauverCulture`, `supprimerCulture`, `sauverElement`, `supprimerElement`, `sauverRecolte`, `sauverGraine`, `supprimerGraine`, `sauverTache`, `basculerTacheFaite(id)`, `majProfil(partiel)` qui écrivent en base **puis** mettent à jour le signal. Navigation par onglet via `location.hash` (`#aujourdhui`, `#jardin`, `#recoltes`, `#graines`, `#profil`).

Comportement :
- Si `profil.zone` est nul → écran Premier lancement : code postal (message d'erreur de Task 3 sous le champ), taille du foyer (1–10, défaut 2), puis « Dessiner mon jardin » (largeur × longueur en mètres → `Jardin` vide) ou « Plus tard » (jardin 10 m × 5 m). Appelle `demanderPersistance()`.
- Profil : modifier code postal et foyer, prix de référence par légume (liste des 30, champ modifiable, vide = valeur par défaut), boutons « Exporter mes données » / « Importer une sauvegarde » (confirmation : « Cela remplacera toutes les données de cet appareil. Continuer ? ») ; lien « Mentions légales » (page statique : hébergeur Hostinger, aucune donnée collectée à cette étape ; nom de l'éditeur, contact et SIRET en champs « à compléter » que Julien renseignera).
- [ ] **Step 1 : test qui échoue** (Testing Library) : saisir « 97400 » affiche le message métropole ; saisir « 65000 », foyer 3, « Plus tard » → `profil.zone.departement === "65"`, `foyer === 3`, onglet Aujourd'hui affiché.
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter (styles conformes à Global Constraints et aux maquettes). **Step 4 :** PASS.
- [ ] **Step 5 : Commit** `Au potager : coque, premier lancement et profil`.

---

### Task 8 : Plan du jardin (éléments)

**Files :** Create `src/domain/plan.ts`, `src/ui/jardin/Plan.tsx`, `src/ui/jardin/Element.tsx`, `src/ui/jardin/BarreOutils.tsx`, `src/ui/jardin/textures.ts` · Test `tests/domain/plan.test.ts`

**Interfaces :**
- Produces (`plan.ts`, pur) :
  - `contraindre(e: Element, j: Jardin): Element` — garde l'élément dans le jardin, taille minimale 30 cm.
  - `magnetiser(v: number, pas = 10): number` — arrondi au pas (cm).
  - `ramenerCultures(e: Element, cultures: Culture[]): Culture[]` — renvoie les cultures de `e` modifiées pour rester à l'intérieur (unité : centre ; rang : rectangle rogné, `nbPlants` recalculé par `nbPlantsRang`).
  - `nbPlantsRang(l: Legume, lCm: number, hCm: number): number` — `max(1, floor(lCm / esp) * max(1, floor(hCm / esp)))`.
  - `culturesDe(elementId: string, cultures: Culture[]): Culture[]`.
- UI : SVG `viewBox` en cm, zoom (molette, pincement) et déplacement (glisser sur le fond) ; barre d'outils pour ajouter un élément de chaque `TypeElement` ; sélection, glisser pour déplacer, poignée d'angle pour redimensionner, renommer, supprimer. Suppression d'un élément qui porte des cultures : confirmation « Supprimer {nom} et ses {n} cultures ? Les récoltes déjà notées sont conservées. ». Rendu : textures `terre`, `herbe`, `gravier`, `paillage`, bois de bac (images de `public/img/` si présentes, sinon couleurs de repli : terre `#6E5038`, herbe `#8A9C6B`, allée `#CDBE9F`, bois `#C9A77E`, serre `rgba(255,255,255,.5)`).
- [ ] **Step 1 : tests qui échouent** :
  - `contraindre` d'un élément débordant à droite d'un jardin de 500 cm → `x + l === 500` ; élément de 10 cm → 30 cm.
  - `nbPlantsRang(radis /* esp 5 */, 100, 20)` → `80`.
  - planche de 200 × 100 réduite à 100 × 100 avec une tomate centrée en x = 150 → la tomate revient à x ≤ 100 ; un rang de carottes de 150 cm → rogné à 100 cm et `nbPlants` recalculé (Review Focus 5).
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter `plan.ts` puis l'UI. **Step 4 :** PASS ; vérification manuelle `npm run dev` : ajouter, déplacer, redimensionner, supprimer une planche.
- [ ] **Step 5 : Commit** `Au potager : plan du jardin`.

---

### Task 9 : Cultures sur le plan, mois par mois

**Files :** Create `src/ui/jardin/Cultures.tsx`, `src/ui/jardin/FicheCulture.tsx`, `src/ui/jardin/SelecteurMois.tsx`, `src/ui/images.ts` · Test `tests/ui/cultures.test.tsx`

**Interfaces :**
- Consumes : `stade`, `cultureActive`, `periodeRecolte`, `conflits`, `bonnesAssociations`, `fenetres` (Task 4) ; `nbPlantsRang`, `ramenerCultures` (Task 8) ; actions de `etat.ts` (Task 7).
- Produces : `imagePlante(id: LegumeId, stade: "jeune" | "adulte"): string | null` (`/img/plantes/<id>-<stade>.webp` si listé dans `public/img/manifest.json`, sinon `null` → rendu de repli : cercle vert de diamètre `espacementCm` avec l'initiale du légume).

Comportement :
- Ajouter une culture : choisir un légume (liste des 30 avec recherche), puis toucher le plan (unité) ou tracer un rectangle (rang, `nbPlants` proposé par `nbPlantsRang`, modifiable). Date de début (défaut aujourd'hui), origine semis/plantation. La culture doit tomber sur un élément de type `planche`, `bac` ou `serre`, sinon message « Place la culture sur une planche, un bac ou une serre. ».
- Unité : une image de diamètre `espacementCm` ; rang : image répétée en motif à l'intérieur du rectangle.
- Sélecteur de mois (12 mois de l'année en cours, mois courant par défaut) : n'affiche que les cultures actives le 15 du mois, au stade correspondant.
- Fiche culture : nom, élément, dates (début, récolte prévue), stade, bonnes associations ; bouton « Terminer la culture » (fin = aujourd'hui) et « Supprimer ».
- Badge rouge sur les cultures en conflit, avec le texte « {A} et {B} ne s'associent pas bien ».
- [ ] **Step 1 : test qui échoue** : jardin avec une planche, ajout d'une tomate débutée le 2027-05-01 ; mois « avril » → aucune culture affichée ; mois « juillet » → une culture au stade adulte ; ajout d'un haricot et d'un oignon actifs sur la même planche → texte « Haricot vert et Oignon ne s'associent pas bien » visible.
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter. **Step 4 :** PASS.
- [ ] **Step 5 : Commit** `Au potager : cultures sur le plan`.

---

### Task 10 : Écran Aujourd'hui

**Files :** Create `src/ui/Aujourdhui.tsx`, `src/ui/AjoutTache.tsx` · Test `tests/ui/aujourdhui.test.tsx`

**Interfaces :** Consumes `tachesSemaine`, `fenetres` (Task 4), `LEGUMES` (Task 2), `etatGraine` (Task 5), actions de `etat.ts`.

Contenu, dans cet ordre : date du jour (`formatFr`) et zone ; carte « À semer ou planter ce mois-ci » (légumes dont une fenêtre de `fenetres(…)` chevauche le mois courant, groupés par type : « Sous abri », « En pleine terre », « À planter » ; toucher un légume ouvre l'ajout de culture sur le plan) ; carte « Cette semaine · {n} tâches » (case à cocher → `basculerTacheFaite`, nom de l'élément à droite, tâches faites barrées) ; bouton « + Ajouter une tâche » (titre, date, élément facultatif) ; carte « Graines à surveiller » si au moins une graine est `bientot` ou `perimee` ; lien vers le profil. Pas de météo ni de surplus à cette étape.
- [ ] **Step 1 : test qui échoue** : zone 65 au 15 mai → « Tomate » figure sous « À planter » et « Mâche » n'apparaît pas ; une culture débutant demain → la tâche apparaît ; cocher → barrée, et toujours barrée après rechargement de l'état (`charger()`).
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter. **Step 4 :** PASS.
- [ ] **Step 5 : Commit** `Au potager : écran Aujourd'hui`.

---

### Task 11 : Écrans Récoltes et Graines

**Files :** Create `src/ui/Recoltes.tsx`, `src/ui/Graines.tsx` · Test `tests/ui/recoltes-graines.test.tsx`

**Interfaces :** Consumes `lirePoids`, `totauxSaison`, `etatGraine` (Task 5), actions de `etat.ts`.

- Récoltes : trois chiffres (kg récoltés, € économisés, et « € vendus » affiché à 0 € avec la mention « bientôt »), barres par mois (avril–octobre au minimum, tous les mois ayant des récoltes), liste des 20 dernières saisies (supprimables), bouton « + Noter une récolte » : légume (les légumes en culture d'abord), poids (`lirePoids`, message « Indique un poids, par exemple 1,5 kg ou 800 g. »), date (défaut aujourd'hui).
- Graines : liste groupée par légume avec pastille d'état (`bientot` = orange, `perimee` = rouge), ajout / modification / suppression (légume, variété, quantité libre, péremption facultative, provenance).
- [ ] **Step 1 : test qui échoue** : saisir « 800 g » de tomate → le total affiche « 0,8 kg » ; saisir « abc » → message d'erreur, rien d'enregistré ; une graine périmée apparaît avec l'état « Périmée ».
- [ ] **Step 2 :** FAIL. **Step 3 :** implémenter. **Step 4 :** PASS.
- [ ] **Step 5 : Commit** `Au potager : récoltes et graines (écrans)`.

---

### Task 12 : Images, hors connexion, installation et mise en ligne

**Files :** Create `scripts/images.mjs`, `public/icons/*`, `e2e/parcours.spec.ts`, `playwright.config.ts`, `au-potager/deploy-hostinger.mjs`, `au-potager/hostinger.json` ; Modify `vite.config.ts`

**Interfaces :** Consumes `imagePlante` (Task 9) et son `manifest.json`.

- `scripts/images.mjs` : lit `au-potager/images/source/*.png`, rogne la transparence, redimensionne (plantes 256 px, textures 512 px), écrit `public/img/plantes/*.webp` et `public/img/textures/*.webp`, et `public/img/manifest.json` (liste des fichiers produits). Sans image source : produit un manifest vide, l'app utilise les replis.
- `vite-plugin-pwa` : `registerType: "autoUpdate"`, précache de tout le build (images comprises), manifest `name: "Au potager"`, `short_name: "Au potager"`, `lang: "fr"`, `theme_color: "#3F6B3B"`, `background_color: "#F6F3EC"`, `display: "standalone"`, icônes 192/512/maskable.
- `deploy-hostinger.mjs` : reprendre la logique de `jardin-en-palettes/deploy-hostinger.mjs` (branche `claude/hopeful-noether-1jpi73`) : `hostinger.json` `{ "domain": "auto" }` (ou `aupotager.fr` si Julien l'a acheté), sous-domaine gratuit créé si `auto`, envoi de **`app/dist/`** en archive. Aucune donnée serveur à préserver à cette étape, mais garder la récupération de `api/config.php` si présent (préparation de l'étape 3).
- [ ] **Step 1 : test e2e qui échoue** (`e2e/parcours.spec.ts`, Chromium, serveur `vite preview`) : premier lancement 65000 → ajouter une planche → y placer une tomate → noter 1,5 kg de tomate → le total affiche « 1,5 kg » → recharger la page → données toujours là → passer le contexte hors ligne (`context.setOffline(true)`) et recharger → l'app s'affiche toujours.
- [ ] **Step 2 :** `npm run build && npm run e2e` → FAIL. **Step 3 :** implémenter images, PWA. **Step 4 :** `npm test && npm run build && npm run e2e` → PASS.
- [ ] **Step 5 :** Lighthouse (Chromium de `/opt/pw-browsers/chromium`, `--headless --no-sandbox`) sur le build servi : catégorie PWA installable, performance ≥ 85 sur mobile.
- [ ] **Step 6 : Commit** `Au potager : images, hors connexion et déploiement`.
- [ ] **Step 7 :** Déployer (`NODE_USE_ENV_PROXY=1 node au-potager/deploy-hostinger.mjs`) **seulement après accord explicite de Julien**, puis ouvrir l'URL sur Chromium en émulation mobile et vérifier le parcours de l'e2e à la main.
