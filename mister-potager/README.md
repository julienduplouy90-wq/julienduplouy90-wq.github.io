# Site de présentation de Mister Potager

Une page sans build : `index.html`, `style.css`, `annee.js`, `visite.js`, `ciel.js`, et deux pages de texte : `mentions-legales.html`, `vos-donnees.html` (à tenir à jour dès que l'appli garde ou envoie autre chose). L'application elle-même est dans `planif-potager/`.

- **Adresse de l'application** : `app/`, à côté de cette page (boutons, barre `#suivre` et `data-appli` dans `index.html`).
- **Champ d'adresse** (`adresse.js`, demande de l'utilisateur, 2026-12-29) : l'IGN trouve l'adresse, l'application s'ouvre sur la photo du terrain, l'e-mail vient après. L'adresse passe par `sessionStorage` (`planif-potager-adresse`), effacée aussitôt lue. Tous les « Créer mon potager » ramènent à ce champ.
- **Pages de conseils** (`guide/`, `quand-planter/`, `calendrier-des-semis/`, `dernieres-gelees/`…, avec `sitemap.xml` et `llms.txt`) : **ne pas les modifier à la main**. Changer les données de l'application ou `planif-potager/docs/guide/generer.mjs`, puis `node planif-potager/docs/guide/generer.mjs`. À relancer dès que `data.js`, les climats ou les variétés changent, en avançant `MAJ` seulement si le contenu change. Mise en page : `guide.css` (version dans `CSS`, en tête du générateur).
- **Page courte exprès** (demande de l'utilisateur, 2026-12-28) : un seul but, « Créer mon potager », partout le même mot. Ne pas y remettre une liste de fonctions.
- **Rythme** : jamais deux parties animées à la suite. Film d'accueil, écrans, vue du ciel (jouée une seule fois), écran des dépenses, 3D, questions.
- **Boutons** : un par grande partie ; sur téléphone, `appel.js` en garde un en bas de l'écran quand aucun autre n'est visible.
- **En ligne** : https://misterpotager.com/ depuis le 2026-12-26, l'application sous `/app/`, par `planif-potager/deploy-hostinger.mjs` (les deux partent ensemble).
- **Haut de page** (`annee.js`) : `img/annee.mp4` (ordinateur, 1600 × 900) et `img/annee-tel.mp4` (téléphone, 720 × 900), une année au potager de 15 secondes, tournée image par image dans la vraie vue 3D (mode « film » de `vue3d.js`), avec un jardin composé pour l'occasion. Le film commence début avril, ralentit pendant la pousse et boucle ; `annee.js` contient la même formule de temps et les kilos relevés dans l'application pour ce jardin. L'image d'attente (`annee.webp`, `annee-tel.webp`) est prise en août. `semaine`, `recoltes`, `depenses` : vrais écrans du potager d'exemple.
- **3D dans la page** (`visite.js`) : un film court tourne en boucle ; au toucher (ou dès que la souris passe dessus), la vraie application prend sa place dans le même cadre (`app/?demo3d&cadre` ou `?demo3d=poules&cadre`, adresse dans `data-appli` de la balise `html`). Glisser de côté tourne le jardin, glisser en hauteur ou la molette fait défiler la page. Hors de l'écran, la 3D se ferme et le film reprend. Le mode démo (`planif-potager/demo3d.js`) montre un jardin d'exemple avec une mémoire à part : le potager du visiteur n'est jamais lu ni modifié, rien n'est envoyé. Pour l'essayer en local, servir une copie de ce dossier avec `planif-potager/` copié dans `app/`.
- **Vu du ciel** (`ciel.js`) : une vraie photo aérienne (`img/ciel-photo*`, IGN, Licence ouverte 2.0, mention « Photo aérienne : IGN » obligatoire) et ce que l'application trouve et dessine toute seule sur ce même terrain, sans retouche (`img/ciel-potager*`, capture du plan sans la photo, découpée à la forme du terrain). Tout est placé en mètres dans `style.css` (`--m`) : la photo couvre 260 × 190 m (130 × 120 m pour les téléphones), le terrain 53,87 × 24,75 m, les deux centrés au même point. Ne pas écrire ici où se trouve ce terrain.
- **Film** : `img/visite.mp4`, filmé image par image dans cette même vue 3D (avec sa première image en `.webp`). À refaire si le jardin de `demo3d.js` change.
- **Police des titres** : Bricolage Grotesque complète (celle de l'application ne contient que les lettres du logo).
- **Ne rien promettre** qui ne soit pas visible dans l'application, et n'afficher aucun prix sans accord.

## Avant l'ouverture au public

- [x] Nom de domaine
- [x] Mentions légales et « Vos données »
- [x] Retirer `noindex` (2026-12-26 ; `/app/` et l'ancienne adresse restent cachés de Google)
- [ ] Relire « Gratuit pour le moment » si le paiement existe
