# Le Jardin en Palettes

Site statique sans build (HTML, CSS, JS) plus trois scripts PHP qui ne tournent que sur Hostinger.

## Pages

| Adresse | Fichier |
|---|---|
| `/` | `index.html` (accueil ; le dessin du héros est un SVG figé du bac de démonstration) |
| `/configurateur/` | `configurateur/index.html` + `assets/configurateur.js` (moteur de calcul et interface) |
| `/blog/` | `blog/index.html` |
| `/blog/demonter-palette-scie-sabre/` | article |
| `/plans/` | `plans/index.html` (catalogue des plans) |
| `/plans/composteur/` | composteur de 1 à 4 bacs, calculé dans la page (script en bas du fichier) |
| `/plans/poulailler/`, `/plans/poulailler/plans-cotes/`, `/plans/serre-tomates/` | plans repris des pages Claude ; leurs styles sont confinés dans le bloc `.plan` de chaque page |
| `/mentions-legales/`, `/confidentialite/` | pages légales |
| `404.html` | page d'erreur (chemins absolus `/` : le site doit être à la racine du domaine) |

En-tête, pied de page et balises `<head>` sont recopiés dans chaque page : une modification de menu se fait dans toutes.
Styles communs : `assets/site.css` (polices hébergées sur le site dans `assets/fonts/`, couleurs de secours pour les navigateurs sans `light-dark()`).
Scripts communs : `assets/site.js` (lettre d'information, mesure d'audience, mode hors ligne).

Principe de design : l'expérience d'abord. Fond uni, un seul accent vert, bordures fines. Sur téléphone, les pages font au moins 25 % de moins que sur ordinateur : les sections secondaires sont des `<details class="sec">`, ouvertes sur ordinateur et repliées sur téléphone par `assets/site.js` (sauf `data-open`). Un lien vers une ancre ouvre la section visée, et toutes s'ouvrent à l'impression.

Configurateur : parcours en 3 étapes (la jardinière, puis un compteur de palettes Europe, puis le plan). Les planches non standard, le tampon des palettes, la recherche « que construire » et les réglages de coupe sont repliés. Vue 3D avec montage pièce par pièce (glisser pour tourner, bouton lecture) et « Mode atelier » plein écran pour suivre la découpe au téléphone (cases cochées gardées dans le navigateur, écran maintenu allumé).

Vidéos YouTube : voir `YOUTUBE.md` (quelle vidéo renvoie vers quelle page, modèle de description, lien `?ref=yt` compté comme arrivée « youtube » dans les statistiques).

## Serveur (Hostinger)

- `api/inscription.php` : lettre d'information à double validation. Données dans `data/abonnes.json` (dossier fermé au web par `data/.htaccess`).
- `api/abonnes.php?cle=…` : export CSV des abonnés confirmés, avec le lien de désinscription de chacun à mettre dans chaque envoi.
- `api/stat.php` : compteur de pages vues et d'actions par jour, sans cookie ni adresse IP. Lecture : `api/stats.php?cle=…`.
- `api/config.php` (non versionné) : à créer sur le serveur depuis `api/config.sample.php` (clés, expéditeur, adresse du site).
- `.htaccess` : HTTPS, 404, cache, en-tête `noindex` provisoire.
- Thème : sombre uniquement (`color-scheme:dark` dans `site.css`, couleurs de secours sombres). Texte sur fond vert : `var(--onacc)`.
- `sw.js` + `manifest.webmanifest` : application installable et utilisable hors connexion. Changer `VERSION` dans `sw.js` et le `?v=` des liens vers `assets/` dans toutes les pages à chaque mise à jour des scripts ou styles.
- `assets/img/` : images des cartes et de l'accueil, exportées des dessins du site en thème sombre sur un dégradé vert foncé commun (jardinière 3D, composteur, poulailler, serre). Les régénérer quand un dessin change ; elles seront remplacées par de vraies photos des réalisations.

## En ligne (provisoire)

https://alive-teal-lyrebird-75.hostingersite.com/ (sous-domaine gratuit Hostinger, non indexé). Domaine et commande dans `hostinger.json`.

Mettre à jour : `NODE_USE_ENV_PROXY=1 node jardin-en-palettes/deploy-hostinger.mjs` (jeton API Hostinger injecté par le proxy en session cloud, sinon `HOSTINGER_API_TOKEN`). Le déploiement par archive vide `public_html` : le script récupère d'abord `data/` et `api/config.php` sur le serveur et les remet dans l'archive. Ne jamais déployer autrement sans les sauvegarder.

`api/config.php` est sur le serveur seulement (clés de `stats.php` et `abonnes.php`, à lire dans le gestionnaire de fichiers Hostinger).

## Ouverture publique (le jour du vrai domaine)

1. Remplacer `noindex, nofollow` par `index, follow` dans toutes les pages, retirer le bloc `X-Robots-Tag` de `.htaccess`, remplacer `robots.txt` (modèle dans le fichier).
2. Rendre `og:image` absolu (`https://domaine/og.png`) et ajouter `<link rel="canonical">` et `og:url` dans chaque page.
3. Créer `sitemap.xml` avec les 6 pages.
4. Compléter SIRET et e-mail dans `mentions-legales/`, et `api/config.php` sur le serveur.
5. Mettre les 3 photos manquantes de l'article.
