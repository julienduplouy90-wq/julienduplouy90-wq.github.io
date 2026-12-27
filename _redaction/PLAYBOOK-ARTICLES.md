# Playbook — articles du blog Tambouloup (tambouloup.fr)

Ce dossier `_redaction/` est versionné dans un dépôt **public** et déployé avec le site ; il est
bloqué côté serveur (`_redaction/.htaccess` « Require all denied » + `RedirectMatch 404` dans le
`.htaccess` racine). **N'y écrire aucun identifiant, secret, mot de passe ni e-mail personnel.**

Rythme : un article de taille moyenne (≈ 1 000 à 1 400 mots hors FAQ) **toutes les deux semaines**,
sur un sujet de saison ou d'actualité du chamanisme, optimisé SEO et GEO (ChatGPT, Perplexity,
AI Overviews), dans le style du site.

---

## 1. Le site en deux minutes

- Site statique HTML/CSS écrit à la main. Une page = `dossier/index.html` (URL avec barre oblique finale).
- Source : branche `claude/landscapers-system-landing-vimath` du dépôt `julienduplouy90-wq.github.io`.
  **Hostinger (hPanel → Git) déploie cette branche telle quelle dans `public_html` à chaque push** (webhook, ~1 min).
  Pas de build : ce qui est commité est ce qui est servi.
- Styles : `styles.css` (variables `--night #102124`, `--amber #eea35a`, `--clay #c96b4b`, `--moss`, `--paper`, `--cream`).
  Polices locales `fonts/` : **Fraunces** (titres, `<em>` en italique ambre/terracotta) et **DM Sans** (texte).
- Cache : les pages appellent `/styles.css?v=<8 premiers caractères du md5>`. **Si `styles.css` change**,
  recalculer et remplacer partout :
  ```bash
  H=$(md5sum styles.css | cut -c1-8)
  grep -rl 'styles.css?v=' --include=*.html . | xargs sed -i -E "s/styles\.css\?v=[0-9a-f]{8}/styles.css?v=$H/"
  ```
  (pense aussi à `_redaction/gabarit-article.html`, qui est inclus par cette commande).
- Typographie du site : apostrophes **droites** (`'`), guillemets « … », tirets cadratins `—`,
  espace simple avant `:` `?` `!` (pas d'insécable). Tutoiement jamais ; vouvoiement, ton simple,
  sobre, sans folklore ni promesse.
- Auteur des articles : **Alexandre Godgenger**, fondateur de Tambouloup (page `/alexandre/`).
- Entités JSON-LD à réutiliser (ne pas en créer d'autres) :
  - école : `{"@id": "https://tambouloup.fr/#org"}` (bloc Organization complet recopié en tête de chaque page) ;
  - Alexandre : `{"@type": "Person", "@id": "https://alexandre-godgenger.fr/#alexandre", "name": "Alexandre Godgenger", "url": "https://tambouloup.fr/alexandre/"}` ;
  - blog : `{"@type": "Blog", "@id": "https://tambouloup.fr/blog/#blog"}`.

## 2. Faits métier autorisés (ne rien inventer d'autre)

Reprendre **uniquement** ce que disent `formation-chamanisme/`, `index.html` et `faq/` (les relire à chaque fois, ils peuvent changer) :

- Stage d'initiation au voyage chamanique de **deux jours**, **samedi et dimanche, 12h–18h**, en petit groupe, débutants bienvenus.
- Lieu : **Au Mélilot, chemin des Humas, 65200 Gerde**, à côté de Bagnères-de-Bigorre (Hautes-Pyrénées).
- Tarif : **120 €** les deux jours (vérifier sur `formation-chamanisme/` avant de le citer).
- Dates : « définies au fil de l'année » → **jamais de date de stage** dans un article ; renvoyer au téléphone **06 64 97 77 49** ou à `/rappel/`.
- Programme : entrer en voyage au tambour, explorer les trois mondes, rencontrer l'animal de pouvoir (pour soi puis pour autrui), repartir autonome.
- Tambour fourni pendant le stage ; aucune croyance requise ; tambour autour de quatre battements par seconde, signal de rappel.
- Binôme : Caroline Loire, énergéticienne à Bagnères-de-Bigorre, propose des séances de chamanisme individuelles.

Interdits : faux témoignages, avis inventés, nombre de participants, statistiques non sourcées,
promesse de guérison, « devenir chamane en un week-end ». Ne pas reprendre le mail d'Alexandre.
Toute affirmation factuelle extérieure (date astronomique, histoire, étude) = source vérifiée par
WebSearch/WebFetch, citée en lien sortant (`target="_blank" rel="noopener"`) et listée en section « Sources ».

## 3. Choisir le sujet

1. Lire le **journal** en bas de ce fichier : ne pas refaire un sujet ou un mot-clé déjà traité ; alterner les angles
   (saison/fête → pratique → notion de base → question de débutant → tradition/histoire).
2. Repérer la saison : calendrier des 4–6 semaines à venir. Pistes :
   - équinoxe de printemps (≈ 20 mars), solstice d'été (≈ 21 juin), équinoxe d'automne (≈ 22 sept.), solstice d'hiver (≈ 21 déc.), Samhain/Toussaint (fin oct.), nouvel an (intentions) ;
   - pleines lunes notables, retour du printemps, hivernage, nature pyrénéenne ;
   - notions : animal de pouvoir (par animal : loup, ours, aigle, cerf…), monde d'en bas / du milieu / d'en haut, fabriquer ou choisir son tambour, journal de voyage, ancrage, chamanisme et nature, chamanisme et méditation, premières questions avant un stage.
3. WebSearch (mode standard), 2 à 4 requêtes : « <sujet> chamanisme », « rituel <saison> », « <sujet> 2027 date »,
   « comment <action> chamanique ». Retenir un **mot-clé principal** (intention de recherche réelle) + 3 à 5 secondaires,
   avec ancrage local (Hautes-Pyrénées, Pyrénées, Bagnères-de-Bigorre) quand c'est naturel.
4. Angle distinct du site de Caroline (carolineloire-energeticienne.fr, énergétique / ressourcement / Reiki) :
   ici, toujours **tradition chamanique, tambour, voyage, transmission**.

## 4. Créer l'article — étapes exactes

Choisir un slug court kebab-case avec le mot-clé (ex. `equinoxe-printemps-chamanisme`). Date du jour = `AAAA-MM-JJ`.

1. **Page** : `mkdir -p blog/<slug>` puis copier `_redaction/gabarit-article.html` vers `blog/<slug>/index.html`
   (ou copier le dernier article publié). Supprimer le commentaire de tête. Remplacer **tous** les `{{…}}` :
   `grep -n '{{' blog/<slug>/index.html` doit ne rien renvoyer.
   - `<title>` ≤ 60 caractères, mot-clé en tête (pas de suffixe obligatoire) ; meta description 140–155 caractères.
   - canonical, `og:*`, `twitter:*`, `article:published_time` / `modified_time`, image `https://tambouloup.fr/blog/<slug>/couverture.webp`.
   - JSON-LD : Organization (inchangé), BreadcrumbList (Accueil › Le blog › titre court), BlogPosting
     (headline, description, image 1200×630, datePublished, dateModified, author = Alexandre via son @id, publisher = #org,
     isPartOf = blog, mainEntityOfPage, inLanguage fr-FR, keywords), FAQPage (3 à 5 questions, **texte identique** à la FAQ visible).
   - Corps : un seul `h1` (fin en `<em>`), chapeau, ligne `post-meta` (date visible, auteur, durée de lecture ≈ mots/230),
     figure de couverture (`fetchpriority="high"`, width/height, alt descriptif), encadré **« En bref »** (réponse directe de 2–3 phrases),
     h2 dont plusieurs formulés en **questions réelles**, listes, étapes numérotées `<ol>`, tableau `.table-wrap` si utile,
     FAQ visible (`details.faq-item` avec `h3`), section « Sources », puis le `cta-panel` (Découvrir la formation / Être rappelé) déjà dans le gabarit.
   - Autres images éventuelles : `loading="lazy"`, width/height, alt ; uniquement des images du dépôt (jamais de CDN, jamais de photo de personne inventée).
2. **Couverture** (Playwright préinstallé, aucune dépendance) :
   ```bash
   node _redaction/couverture-article.mjs --slug <slug> \
     --titre "Début du titre *fin en italique*" --surtitre "Le blog · <thème>"
   ```
   → `blog/<slug>/couverture.webp` (1200×630, < 150 Ko) et `couverture-600.webp` (vignette de `/blog/`).
   Regarder l'image produite (outil Read) : titre lisible, pas de mot orphelin.
3. **Index du blog** `blog/index.html` : ajouter une carte `<article class="blog-card reveal">` **en tête** de la zone
   `<!--blog:liste-->` (copier la carte existante : vignette `couverture-600.webp` en `loading="lazy"`, `<time>`, h2 avec lien, résumé),
   et ajouter l'article **en tête** du tableau `blogPost` du JSON-LD `Blog`.
4. **Sitemap** `sitemap.xml` : ajouter `<url><loc>https://tambouloup.fr/blog/<slug>/</loc><lastmod>AAAA-MM-JJ</lastmod><priority>0.7</priority></url>`
   et mettre `lastmod` du jour sur `https://tambouloup.fr/blog/` (et sur toute page modifiée).
5. **Maillage** :
   - 3 à 6 liens internes vers `/voyage-chamanique/`, `/tambour-chamanique/`, `/animal-totem/`, `/formation-chamanisme/`, `/alexandre/`, `/chamanisme/`, `/chamane/`, `/faq/` et articles précédents du blog ;
   - si pertinent, une phrase avec lien vers le nouvel article depuis **une** page ou un article existant proche (mettre à jour son `lastmod`) ;
   - 1 à 2 liens inter-sites maximum, naturels, ancre descriptive, URL vérifiée 200 :
     Caroline Loire `https://carolineloire-energeticienne.fr/` , `/chamanisme/`, `/ateliers-chamaniques/` ;
     Alexandre ostéopathe `https://alexandre-godgenger.fr/` (seulement si le sujet touche au corps).
     (Règle commune : le site d'ostéopathie ne lie jamais vers Caroline ; tous les autres sens sont permis.)
     ```bash
     curl -s -o /dev/null -w '%{http_code}\n' https://carolineloire-energeticienne.fr/chamanisme/
     ```

## 5. Checklist SEO / GEO

- [ ] Mot-clé principal dans title, h1, premier paragraphe, un h2, slug, meta description, alt de couverture.
- [ ] Title ≤ 60 car. ; description 140–155 car. (`python3 -c "print(len('…'))"`).
- [ ] « En bref » extractible tel quel ; définitions nettes ; listes ; étapes numérotées ; tableau si utile.
- [ ] Entités nommées : Tambouloup, Alexandre Godgenger (fondateur), Gerde, Bagnères-de-Bigorre, Hautes-Pyrénées.
- [ ] Date de publication visible + `datePublished`.
- [ ] FAQ visible = FAQPage JSON-LD (3–5 questions).
- [ ] Sources externes fiables citées et listées.
- [ ] Français relu ; pas de formules creuses (« plongeons », « dans un monde où », « en conclusion », « n'hésitez pas »).

## 6. Vérifier (obligatoire avant commit)

```bash
cd <racine du site>
python3 -m http.server 8793 --bind 127.0.0.1 &   # choisir un port libre
```
Puis un script Node (Playwright : `require('playwright')`, installé globalement) qui, pour `/blog/`, `/blog/<slug>/`
et la page modifiée, en 1280 px et **390 px** :
- aucune erreur console ni réponse ≥ 400 ;
- `document.querySelectorAll('h1').length === 1` ;
- chaque `script[type="application/ld+json"]` passe `JSON.parse` ;
- `document.documentElement.scrollWidth - innerWidth === 0` (pas de débordement horizontal) ;
- images de couverture chargées (`naturalWidth > 0`) ;
- chaque lien interne `href^="/"` répond 200 ;
- capture plein écran à 390 px, relue à l'œil.
Valider aussi `python3 -c "import xml.dom.minidom as m; m.parse('sitemap.xml')"` et
`grep -n '{{' blog/<slug>/index.html` (vide). Arrêter le serveur ensuite.

## 7. Commit et déploiement

- Travailler sur la branche `claude/landscapers-system-landing-vimath` (c'est la branche de production).
- Commit en français, terminé par les lignes d'attribution demandées par la session.
- **Le push sur cette branche met le site en ligne** (Hostinger Git, webhook). Ne pousser que si la consigne
  de la session l'autorise ; sinon s'arrêter au commit et faire relire.
- Après mise en ligne : vérifier `https://tambouloup.fr/blog/<slug>/` (200), puis soumettre l'URL à IndexNow
  (la clé publique est le fichier `.txt` à la racine du site, déjà en place) et, si possible, à la Search Console.
- Mettre à jour le journal ci-dessous dans le même commit.

## 8. Journal — articles publiés

| Date | Slug | Mot-clé principal | Secondaires | Liens inter-sites |
| --- | --- | --- | --- | --- |
| 2026-12-27 | `rituel-chamanique-nouvel-an` | rituel chamanique nouvel an | intention nouvelle année, bilan de l'année, voyage chamanique intention, Lune du Loup 2027, tambour chamanique | carolineloire-energeticienne.fr/ateliers-chamaniques/ |
| 2026-12-11 | `solstice-hiver-chamanisme` | solstice d'hiver chamanisme | rituel solstice d'hiver, nuit la plus longue, retour de la lumière, tambour chamanique, voyage chamanique | carolineloire-energeticienne.fr/chamanisme/ |

Prochaines idées (non traitées) : Imbolc / sortie de l'hiver (début février),
équinoxe de printemps 2027 (20 mars), le loup comme animal de pouvoir, choisir son premier tambour, tenir un journal de voyage.
