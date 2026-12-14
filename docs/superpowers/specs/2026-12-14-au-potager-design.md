# Au potager — document de conception

Date : 14 décembre 2026 · Nom : « Au potager » (confirmé par Julien) · Domaine proposé : aupotager.fr (libre au 14/12/2026 ; aupotager.com est pris), achat à décider par Julien

Légende : les points marqués **[choix de Claude]** n'ont pas été décidés par Julien ; ils peuvent être contestés.

## 1. Intention

Une application de gestion de potager pour particuliers, qui débouche naturellement sur la **vente des surplus aux voisins**. Julien est le premier utilisateur (son propre potager) ; l'app est ensuite un produit rattaché à sa chaîne vidéo (jardin, bacs en palettes, autonomie alimentaire), qui lui amène les utilisateurs.

Référence observée : Potager Coach (28 €/an) couvre très bien la gestion du potager mais n'a **rien sur la vente ou l'échange de surplus**. C'est la différence d'« Au potager ».

**Mesure du succès : le nombre d'utilisateurs** (comptes créés et jardins actifs).

## 2. Pour qui

- **Jardiniers** particuliers, débutants comme confirmés, partout en **France métropolitaine**, dont une partie veut un petit revenu complémentaire avec ses surplus.
- **Acheteurs** : voisins qui cherchent des légumes locaux et pas chers. Ils n'ont pas besoin de jardin.

Conséquence assumée : la carte des annonces sera vide presque partout au lancement. Le **potager doit être utile seul** (c'est lui qui attire), les annonces se remplissent ensuite.

## 3. Objectifs, non-objectifs, anti-objectifs

**Objectifs (version 1)**
- Gérer son potager : zone climatique, plan précis et réaliste, calendrier des semis, tâches, météo, stock de graines, associations de cultures, saisie des récoltes avec leur valeur en euros.
- Prévoir ses surplus et les transformer en annonces de vente en un geste.
- Trouver des annonces de légumes, plants et graines près de chez soi et contacter le vendeur.
- Fonctionner hors connexion pour tout ce qui concerne son propre potager.
- S'installer sur le téléphone comme une application (sans passer par les stores).

**Non-objectifs (version 1)** — repoussés, pas refusés :
- Paiement en ligne et commission (l'acheteur paie sur place).
- Messagerie interne (on utilise un simple contact).
- Carte des annonces (une liste triée par distance suffit en v1), avis entre utilisateurs, liens vers les vidéos : « à voir » / « pourquoi pas ».
- Produits transformés (confitures, conserves) : exclus à cause des règles sanitaires.
- Calendrier lunaire, forum, assistant IA, plusieurs jardins, DOM-TOM.
- Version premium payante (voir §9).

**Anti-objectifs** — ce qui serait un échec même si « ça marche » :
- Une app inutile tant qu'il n'y a pas de voisins inscrits.
- Révéler l'adresse exacte d'un jardinier à n'importe qui.
- Pousser des particuliers vers une activité commerciale non déclarée sans les prévenir.
- Une app compliquée qui fait fuir les débutants, ou envahie de publicité.

## 4. Contraintes

- Budget d'investissement nul ; un seul développeur (Julien, avec l'IA).
- Hébergement : **offre Hostinger Business existante** (PHP, MySQL). Aucun service payant supplémentaire.
- Attention connue : le déploiement Hostinger par archive **efface tout `public_html`** ; sauvegarder `api/config.php` et toute donnée serveur avant chaque déploiement.
- Textes en français. RGPD : comptes, données de localisation, droit à la suppression.
- Images : générées par Julien dans ChatGPT Plus à partir de `au-potager/images/PROMPTS.md`, fournies en PNG d'origine ; style validé le 14/12/2026 (vue de dessus photoréaliste, fond transparent).

## 5. Approches envisagées

1. **App installable (PWA) + petit serveur PHP/MySQL sur Hostinger — retenue par Julien.** Les données du potager vivent sur le téléphone (hors connexion natif) ; comptes et annonces passent par une petite API PHP. Coût nul, aucune dépendance externe, plan interactif fluide. Contrepartie : la synchronisation téléphone ↔ serveur est à écrire.
2. Application Next.js sur Hostinger (comme LeadFactory) : bonne pour le référencement des annonces, mais hors connexion moins naturel et app plus lourde.
3. PWA + Supabase : comptes et recherche géographique prêts, mais données chez un tiers, offre gratuite qui se met en pause, coûts à la croissance.

## 6. Ce que verra l'utilisateur

Navigation par onglets en bas : **Aujourd'hui · Jardin · Récoltes · Annonces · Graines** (profil accessible depuis Aujourd'hui).

Style validé (maquettes du 14/12/2026, dans `au-potager-maquettes/` à côté de ce document) : fond papier crème, titres à empattements, vert feuille pour le jardin, terracotta pour la vente ; plan du jardin en vue de dessus photoréaliste à partir des images ChatGPT.

### 6.1 Premier lancement (sans compte)
1. Code postal → l'app déduit la commune et la **zone climatique** (dates moyennes de dernière et première gelée).
2. Nombre de personnes au foyer (sert à estimer la consommation, donc les surplus).
3. Dessin rapide du jardin (dimensions + premières planches ou bacs), ou « je le ferai plus tard ».

Le potager est utilisable **sans compte**. Le compte (e-mail + mot de passe) est demandé seulement pour sauvegarder/synchroniser et pour publier ou contacter une annonce. **[choix de Claude]** pour ne pas freiner l'adoption.

### 6.2 Aujourd'hui
- Météo du jardin sur 5 jours ; **alerte gel** si une culture sensible est en place et qu'une température ≤ 2 °C est prévue ; alerte canicule.
- Tâches de la semaine, chacune liée à une planche ou un bac ; cocher = fait.
- Carte « surplus prévu » → bouton « Préparer une annonce ».

### 6.2 bis Alertes et rappels
En v1, toutes les alertes (gel, canicule, péremption des graines, fenêtre de semis, surplus) s'affichent **à l'ouverture de l'app** ; pas de notifications push. **[choix de Claude]** Les notifications push imposeraient un serveur qui connaît le jardin de chaque utilisateur, même sans compte, et une tâche planifiée ; elles sont prévues après la v1 pour les comptes connectés.

### 6.3 Jardin (le plan)
- Jardin aux dimensions réelles (mètres). Éléments : planche de culture, bac en palettes, serre, allée, composteur, récupérateur d'eau, pelouse.
- Deux façons de placer une culture **[choix de Claude]** : **plant à l'unité** (tomate, courgette, chou… : une image par plant) ou **rang / zone** (carotte, radis, mâche, épinard… : un rectangle avec un nombre de plants ou une longueur de rang, dessiné par répétition de l'image). La prévision des surplus utilise ce nombre de plants.
- Placement par glisser-déposer ; chaque plante a une date de mise en place et de fin ; un sélecteur de mois montre le jardin tel qu'il est ce mois-là (jeune plant / adulte selon l'âge).
- Avertissement si deux cultures voisines sont de mauvaises associations ; suggestion des bonnes.
- Fiche d'une culture : dates, stade, récolte prévue, associations.
- Rendu : textures (terre, herbe, gravier, paillage, bois) et images de plantes en vue de dessus.

### 6.4 Calendrier et tâches
- 30 légumes courants (liste dans `PROMPTS.md`, Série 2).
- Pour chaque légume : fenêtres de semis sous abri, semis en pleine terre, plantation, récolte, exprimées **en semaines par rapport à la date moyenne de dernière gelée** (et de première gelée pour les cultures d'automne), donc adaptées automatiquement à la zone.
- Tâches générées à partir des cultures placées dans le plan + tâches libres ajoutées à la main.

### 6.5 Récoltes
- Saisie rapide : légume, poids, date (2 gestes).
- Totaux de la saison : kilos, **euros économisés** (poids × prix de référence au kilo, modifiable par l'utilisateur), euros vendus (déclarés par le vendeur quand il clôt une annonce).
- Graphique par mois et liste des dernières saisies.

### 6.6 Prévision des surplus
- Production attendue = nombre de plants × rendement moyen par plant, répartie sur la fenêtre de récolte.
- Consommation estimée = taille du foyer × consommation hebdomadaire moyenne par légume (modifiable).
- Si production > consommation sur une semaine à venir (horizon 3 semaines) : carte « surplus prévu » avec la quantité estimée.
- Les estimations sont affichées comme des ordres de grandeur (« environ 6 kg »).

### 6.7 Annonces (vente)
- **Publier** : type (légumes frais, plants, graines), légume, photo (de l'utilisateur ou image par défaut de l'app), quantité, prix (au kilo, à la pièce ou au lot) avec **fourchette de prix conseillée**, disponibilité (dates), retrait chez le jardinier.
- **Localisation** : seule la commune et une distance approximative sont publiques ; l'adresse exacte n'est jamais affichée.
- **Avertissement obligatoire** à la publication : vente occasionnelle de surplus entre particuliers ; au-delà, une déclaration d'activité peut être nécessaire. Pas de plafonds ni de blocage (décision de Julien : avertissements seulement).
- **Chercher** : liste des annonces triées par distance autour d'un code postal ou de la position, filtres par type et légume. Consultable **sans compte**.
- **Contacter** : formulaire « je suis intéressé » (message + moyen de contact de l'acheteur) relayé au vendeur par e-mail ; l'e-mail du vendeur n'est pas dévoilé. Le vendeur peut choisir d'afficher son téléphone. **[choix de Claude]** pour respecter « simple contact ».
- Annonces expirées automatiquement après la date de fin de disponibilité ; le vendeur peut clore (« vendu », avec montant facultatif, qui alimente les euros vendus).
- Bouton « signaler » + page d'administration minimale pour Julien (masquer une annonce, bloquer un compte).

### 6.8 Graines
- Stock : légume, variété, quantité approximative, date de péremption, provenance.
- Alerte quand un sachet approche de sa péremption ; rappel « tu as des graines de X » quand la fenêtre de semis de X s'ouvre.

### 6.9 Profil
- Compte, zone climatique, foyer, prix de référence, export de ses données, suppression du compte, mentions légales, CGU, confidentialité.

## 7. Décisions techniques (celles de Julien)

- **PWA** installable, hors connexion pour le potager.
- **Serveur PHP + MySQL** sur l'hébergement Hostinger Business ; comptes et base de données acceptés.
- Pas de paiement en ligne.

## 8. Décisions techniques de Claude (contestables)

- **Front** : Vite + Preact (ou React) + TypeScript, dans `au-potager/app/` ; build statique copié dans `public_html`. Stockage local IndexedDB ; service worker pour l'hors-connexion.
- **API** : PHP 8 sans framework dans `au-potager/api/`, JSON, identifiants dans `api/config.php` (ignoré par git, créé sur le serveur depuis `config.sample.php`), comme les autres projets du dépôt.
- **Synchronisation** : modèle « local d'abord ». Chaque objet a un identifiant unique généré sur le téléphone et une date de modification ; le serveur garde la dernière version (la plus récente gagne). Suffisant pour un utilisateur sur un ou deux appareils.
- **Authentification** : e-mail + mot de passe (hachage PHP standard), jeton de session ; réinitialisation par e-mail.
- **Géographie** : API publiques gratuites de l'État (géo.api.gouv.fr) pour code postal → commune et coordonnées ; recherche par distance calculée en SQL.
- **Données agronomiques** (dates relatives à la gelée, rendements, consommations, prix de référence, associations, dates de gelée par zone) : fichiers JSON versionnés dans l'app, compilés par le constructeur à partir de sources publiques, sources citées dans un fichier `SOURCES.md`.
- **Images** : PNG fournis par Julien → redimensionnés et convertis en WebP au build ; deux stades par légume (jeune, adulte).
- **Mesure** : compteur côté serveur, sans cookie de suivi. Chaque installation génère un identifiant aléatoire (aucune donnée personnelle) et l'envoie au plus une fois par semaine ; « jardin actif » = au moins une saisie dans les 30 derniers jours. Mentionné dans la politique de confidentialité.
- **Sauvegarde des données locales** : export/import d'un fichier depuis le profil dès l'étape 1 (protège contre un changement de domaine et contre l'effacement des données par Safari sur iPhone quand l'app n'est pas installée) ; Julien utilise l'app avec un compte dès que la synchronisation existe.
- **Hébergement** : sous-domaine Hostinger provisoire en `noindex` jusqu'à l'ouverture.

## 9. Modèle économique

- **Version 1 : tout gratuit**, pour maximiser le nombre d'utilisateurs. **[choix de Claude]**
- Plus tard : premium autour de 2,50 €/mois ou 24 €/an (prévisions avancées, statistiques, plusieurs jardins, plans de bacs en palettes), affiliation graines et outillage, offre « quartier » pour collectivités et jardins partagés (intérêt confirmé par Julien). La v1 ne construit pas le paiement mais ne doit pas l'empêcher.

## 10. Laissé au constructeur

- Découpage technique interne, schéma de base, routes de l'API, bibliothèque de dessin du plan (SVG ou canvas).
- Compilation des données agronomiques et climatiques (à sourcer).
- Choix du service météo **gratuit et autorisé pour un usage public** (vérifier la licence avant lancement).
- Textes légaux (mentions, CGU annonces, confidentialité) : brouillons à faire relire ; les règles exactes sur la vente occasionnelle de légumes, plants et graines entre particuliers sont à vérifier et à citer.
- Images manquantes : utiliser des formes simples en attendant les PNG.

## 11. Ordre de construction et calendrier

Julien veut se servir de l'app (et la filmer) pour les semis du printemps 2027. Les surplus n'arrivent qu'en été : les annonces peuvent attendre.

1. **Fin janvier 2027 — potager local, réduit à l'essentiel** : premier lancement (code postal → zone), plan (planches, bacs, allées ; plants à l'unité et rangs), calendrier des semis et tâches pour les 30 légumes, saisie des récoltes, stock de graines, associations (avertissement simple), export/import, hors connexion, installable. Mis en ligne directement sur le domaine définitif si Julien l'a acheté, sinon sur sous-domaine avec export/import pour déménager.
2. **Février 2027** : météo et alertes à l'ouverture ; finitions du plan (mois par mois, stades jeune/adulte avec les images ChatGPT).
3. **Mars–avril 2027** : comptes, synchronisation, envoi d'e-mails depuis le domaine.
4. **Mai 2027** : prévision des surplus, annonces (publier, chercher, contacter, modérer), textes légaux.
5. **Juin 2027** : ouverture publique et indexation, avant les premiers gros surplus de l'été.
