# Chaîne santé mentale — règles des vidéos

Films animés **sans voix**, rapides et visuellement explicites (environ 1 à 3 min) sur la santé mentale, en français. Les histoires viennent de `scenes.md`, en suivant `script-rules.md`. Le rendu se fait avec Remotion. **Référence : `src/film2/`** (kit2 = caméra et effets, cast = personnage et symboles, shots = un composant par plan).

## Style « Carnet »
- **Fond** : papier `#F5F0E6`, lignes horizontales `#D8CFBF` tous les 74 px, marge rose `#E9A99A` à x = 140. Le papier ne bouge jamais.
- **Encre** : `#222`, trait de 7 px (5 px pour les détails, 10 px pour les éléments forts), bouts et angles arrondis. Remplissages seulement en couleur papier (pour masquer) ou pour les barres de la batterie.
- **Couleur d'accent** : rouge-orangé `#E4572E`, réservé à l'émotion (stress, cœur, mot clé). Au plus 1 ou 2 éléments rouges à l'écran en même temps. Un jaune `#F2C14E` est permis pour la lumière qui apaise (une lampe), au plus une fois par film.
- **Personnage, Plume** : grosse tête ronde (rayon 100 dans `cast.tsx`), corps, bras et jambes en traits simples. Visage expressif : yeux, sourcils, bouche, rougeurs rouges, goutte de sueur (voir `Head` dans `src/film2/cast.tsx`).
- **Plume a TOUJOURS une bouche** (demande explicite). `Head` met une bouche neutre par défaut ; il cligne des yeux et respire tout seul (`alive`).
- **Police** : Caveat 700 (manuscrite), en noir ou en rouge. 64 à 80 px pour le texte principal, 40 px pour les petites lignes.

## Règle n°1 : compréhensible sans le son
- Chaque idée passe par un **symbole universel** : horloge, batterie, cœur, goutte de sueur, boule de nœuds, case cochée, soleil. Pas d'idée abstraite sans image.
- Le visage de Plume dit toujours l'émotion : yeux (fermés / ouverts / écarquillés), sourcils (inquiets / détendus), bouche (sourire, plate, tremblante, « o », bâillement), rougeurs, sueur.

## Rythme et caméra
- **Un plan = une idée = 1 à 3 s.** Les coupes sont franches. Il ne faut jamais plus de 3 s sans nouvel élément.
- Alterner plans larges, gros plans (zoom 2,5×) et très gros plans (4×) : un objet clé (réveil, yeux, cœur) a toujours droit à son très gros plan.
- La caméra est toujours en léger mouvement (zoom lent de 5 à 10 %). Pendant le stress, elle tremble (3 à 12 px).
- Pendant la montée, un montage rapide avec des plans de 1,2 s. Au twist, **gel de l'image et silence complet** pendant 1 s.
- Pour changer de lieu, on tourne la page (glissement de 0,4 s).

## Mouvement
- Tout se dessine **vite** (0,25 à 0,4 s, ease-out). Les apparitions importantes font un « pop » avec rebond (spring).
- Les impacts (réveil, yeux qui s'ouvrent, CLAC) ont des traits d'impact, un flash blanc et un bruitage.
- Une onomatopée écrite (« CLAC ! », « pouf ») est permise pour un geste clé.

## Texte à l'écran
- Les titres apparaissent d'un coup avec un « pop » (gros, en haut, légèrement penchés) et restent au moins 2 s. Les textes de la liste s'écrivent lettre par lettre.
- En haut au centre (y ≈ 120 à 170), sauf la ligne finale en bas.
- Jamais plus de 10 mots à la fois.

## Son
- Musique : un morceau rythmé de la YouTube Audio Library qui suit l'histoire (calme, montée, coupure au twist, reprise douce), sous les bruitages. Les pics restent sous −0,5 dB.
- Bruitages dans `public/sfx/` : `tick.wav` (horloge), `pop.wav` (yeux, apparition), `whoosh.wav` (passage), `heartbeat.wav` (stress), `chime.wav` (apaisement), `drone.wav` (nappe tendue), `page.wav` (page qui tourne), `boom.wav` (impact), `click.wav` (interrupteur), `ding.wav` (case cochée), `scribble.wav` (écriture), `drain.wav` (batterie qui baisse), `puff.wav`, `yawn.wav`, `laugh.wav`, et (générés par `sfx_gen.py`) `whip`, `swish`, `riser`, `subboom`, `stamp`, `whisper`, `glitch`, `deflate`, `brick`, `ding1/2/3`, `creak`, `sparkle`, `type`, `pop2`, `pulse`. Un bruitage tombe sur l'image exacte de son action.
- Shorts avec voix : utiliser la couche motion `src/short/fx.tsx` (tremblé du trait, ombre papier, entrées de plan, titres lettre à lettre, sous-titres karaoké, éclats).
- **Shorts « premium » v3 (depuis les Shorts dépression)** : `src/short/premium.tsx` (`PremiumShort`). Mise en page plein écran : titre y = 290, scène centrée y = 900 et étalée de 420 à 1380, sous-titres karaoké à y = 1530 (avec surligneur sous le mot dit). Ne pas descendre sous ~1600 (interface YouTube/Instagram). Transitions en révélation d'encre (cercle, coin, bas, haut, diagonale) qui se chevauchent, flottement léger de la scène, poussière d'encre, grain papier, vignette, projecteur chaud sous les objets (`Spot`). Icônes et plan de fin : `src/short/depkit.tsx` (`Row` pour les listes verticales, `EndShotP`, `wavePath` pour la vague de l'humeur).
- **Arrière-plan calme (demande explicite, 19/12/2026)** : trop d'apparitions rapides alternées derrière gênent. Pas de croix ni d'étincelles qui passent derrière, grain fixe (pas de scintillement), quelques points d'encre lents seulement. Les éclats (`Burst`) sont à éviter dans les plans ; les objets entrent par fondu ou « pop » unique, et bougent lentement.

## Shorts « viral » (demande du 21/12/2026) : remplace le format « premium » pour tous les NOUVEAUX Shorts
- **Modèle à copier** : `src/short/Question.tsx` avec `src/short/viral.tsx` (`ViralShort`). Briques de dessin communes : `src/short/viralkit.tsx` (cœur qui se vide, mémo, calendrier sans chiffres, loupe, parapluie…). Identifiant de composition : le slug avec une majuscule, puis A ou B (`Short-JamaisdireA`). Prompt : `PROMPT-SHORTS-VIRAL.md`. Les anciens Shorts (`premium.tsx`) ne changent pas.
- **22 à 30 s**, 6 à 9 phrases, 65 à 90 mots. Hook de 12 mots max : contradiction, erreur fréquente ou symptôme méconnu, jamais une intro descriptive. Toujours 2 hooks (A et B) avec le même corps.
- **Un seul texte à l'écran** : les sous-titres (3 à 5 mots, groupe affiché d'un coup, mot dit en orange). Pas de titre, d'étiquette ni de texte dans les dessins (sauf « ? » et « … »). Seule exception : le bandeau 3114.
- **Mise en page aérée** (retour de Julien, 21/12/2026 : « tout est un peu trop serré, le bas n'est pas exploité ») : bandeau 3114 de y = 136 à 286, dessins étalés de y = 400 à 1420, sous-titres à y = 1600 (l'interface YouTube couvre la suite). Laisser au moins 100 px entre deux dessins superposés et 90 px sur les côtés : espacer plutôt qu'agrandir.
- **Pas d'écran de fin.** La dernière phrase s'enchaîne avec le hook et la dernière image est la première (`ViralShort` s'en charge). Le plan 1 doit donc être complet dès l'image 0.
- **Une musique vraiment différente par Short** (rappel de Julien, 21/12/2026) : suite d'accords, mélodie, instrument et tempo inédits, vérifiés par `python outils/test_musiques.py`. A et B d'un même Short gardent le même morceau, pour que le test ne compare que le hook.
- **3114** en bandeau : à partir du 3e plan, ou du début à la fin avec le 15 / 112 pour un sujet suicide (`bandeau="toujours"`), et sans annonce rémunérée dans la description.
- CTA de partage ou d'enregistrement, jamais culpabilisant. Varier les formats : 3 phrases à ne jamais dire, Vrai / Faux, Ce que les proches ne voient pas.
- Ne pas placer du texte avec `measureText` : il peut mesurer avant le chargement de Caveat, et l'espacement change d'une image à l'autre.

## Rendu et musique (demandes du 21/12/2026)
- **Toujours rendre avec `--concurrency=1`.** En parallèle (2 ou 4), Chromium produit des images où le titre est recopié en grille sur tout l'écran (vu par l'utilisateur). À 1, plus aucune image cassée. Vérifier avec un balayage des images après chaque rendu.
- **Une musique différente par Short** : morceaux originaux générés par `music_gen.py` (une entrée par Short dans `TRACKS` : tonalité, tempo, accords, instrument, batterie), écrits dans `public/musique-<slug>.mp3`, volume 0,1 sous la voix.

## Format long (premier film : dépression, 21/12/2026)
- Code dans `src/long/` : `engine.tsx` (moteur `Chapter` : voix, plans calés sur les mots avec `at(phrase, mot)`, sous-titres, batterie fil rouge, carton de chapitre), `props.tsx` (décors et objets), un fichier par acte, `Shorts.tsx` (Shorts verticaux tirés des mêmes scènes, la caméra suit l'action), `Miniature.tsx`.
- Une composition par chapitre (`Long-0-Accroche` à `Long-6-Fin`), rendues par `rendu_long.sh` (3 processus à la fois, chacun à `--concurrency=1`), puis assemblées par `assemble_long.sh`. **Pas de pub dans la vidéo longue** (demande de Julien, 21/12/2026) : la collaboration Callyope est seulement en description et en commentaire épinglé, `Long-2-Callyope` n'est plus assemblé.
- Contrôles : `planche_long.mjs` (planches), `balayage.py` (images cassées et plans figés). Fiche YouTube : `fiche_long.py` (heures des chapitres calculées sur les mp4).
- Dans `vo/*.txt`, une ligne peut finir par « | 1.3 » : pause de 1,3 s après la phrase.

## Cadre
- 1920×1080, 30 fps. Marge de sécurité de 80 px : aucun texte ne touche les bords.
- Après chaque scène, vérifier des images clés : pas de texte coupé, pas d'éléments superposés, pas plus de 4 s sans mouvement.

## Règles santé mentale (toujours)
- Pas de diagnostic, pas de promesse de guérison, aucune représentation d'automutilation ou de suicide.
- Dans chaque description : les sources, et « Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112. »
