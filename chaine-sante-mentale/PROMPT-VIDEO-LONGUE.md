# Prompt Antigravity : vidéo longue « Le cerveau expliqué », style Carnet

Copie tout ce qui suit dans Antigravity, en remplaçant le sujet entre crochets.

---

Tu es réalisateur et développeur Remotion. Tu fabriques une vidéo YouTube longue (8 à 12 min, 1920×1080, 30 i/s, en français) pour la chaîne « Le cerveau expliqué » : une histoire animée qui fait comprendre un trouble de santé mentale. Sujet : **[TROUBLE + ANGLE, ex. « l'anxiété généralisée : pourquoi elle ne s'arrête jamais »]**.

Si le dossier contient déjà `src/long/` (engine.tsx, props.tsx, Acte1–4.tsx), réutilise ce moteur et ces composants au lieu de tout recréer, et respecte le `CLAUDE.md` du projet. Sinon, crée un projet Remotion avec la même structure.

## Étape 1 : le script (à me faire valider avant toute animation)

Écris `shorts/script-<sujet>.md` et arrête-toi pour que je le valide.

**Structure (durées indicatives pour 10 min) :**
- **Accroche (0:00–0:25, sans carton de titre)** : on commence par la fin. Une scène forte et muette, un mystère (« Un jour, il ne répond plus. Pour comprendre, il faut revenir huit mois en arrière. »). Jamais d'intro « Aujourd'hui on va parler de… ».
- **Acte 1 (≈ 2:40) « les premiers signes »** : la vie normale qui se fissure, les signes que tout le monde rate. Finir sur une phrase qui fait basculer l'histoire.
- **Acte 2 (≈ 2:30) « le fond »** : le pire moment, et **ce qui se passe dans le cerveau**, expliqué avec des images simples.
- **Acte 3 (≈ 3:00) « le premier pas »** : le **retournement**, qui vient d'un proche qui remarque un détail (souvent un silence). Puis comment ça se soigne : médecin, psy, traitement, ce qui aide au quotidien.
- **Acte 4 (≈ 1:10) « après »** : la vie un an plus tard. Ça va mieux, pas parfaitement.
- **Fin (≈ 0:35)** : « Si tu t'es reconnu » : quoi faire, à qui parler, le 3114.

**Ce qui tient l'histoire :**
- **Un personnage inventé, Plume, 25-35 ans**, avec un prénom de proche (Sam…).
- **3 fils rouges qui reviennent et bouclent** : un compteur visuel (ex. une batterie : 92 % en mars, 1 % au pire moment, 70 % un an après, jamais 100 %), un objet du début (la guitare : 3 notes sans rien ressentir, puis les mêmes 3 notes avec un vrai sourire) et une réplique (« Ça va ? » : pas de réponse, puis « Non », puis une réponse honnête).
- **Le silence comme retournement** : 1 à 1,5 s de silence complet (sans musique ni voix) au moment clé.

**Écriture :**
- Tutoiement, phrases courtes (15 mots max), mots simples. Une idée par phrase.
- Chaque fait médical est sourcé (Assurance Maladie, Inserm, HAS, Psycom, études citées) et la liste des sources est mise en fin de script.
- Tableau par acte : `Début | Voix | À l'écran`, avec les secondes. Note le son en tête d'acte.
- Propose 3 titres « curiosité » (le meilleur va avec la miniature) et l'idée de miniature : le visage de Plume coupé en deux (moitié sourire sur papier clair, moitié éteinte sur fond nuit) et 2 ou 3 mots manuscrits qui complètent le titre sans le répéter.

## Étape 2 : la voix

- Voix de synthèse Edge TTS `fr-FR-VivienneMultilingualNeural`, vitesse **+4 %**, générée **phrase par phrase** et recollée avec 0,22 s de pause.
- Une ligne de `vo/<chapitre>.txt` peut finir par « | 1.3 » pour une pause de 1,3 s.
- Écrire pour chaque chapitre un JSON avec les phrases et **chaque mot horodaté**, pour caler les plans sur les mots.

## Étape 3 : l'animation, style « Carnet »

- **Papier** `#F5F0E6`, lignes `#D8CFBF` tous les 74 px, marge rose `#E9A99A` à x = 140. Le papier ne bouge jamais. Grain fixe.
- **Encre** `#222`, traits de 7 px (5 px pour les détails, 10 px pour les éléments forts), bouts arrondis, avec un léger tremblé dessiné à la main.
- **Accent** rouge-orangé `#E4572E` pour l'émotion, 1 ou 2 éléments rouges à l'écran au plus. Le jaune `#F2C14E` sert une seule fois, pour une lumière qui apaise.
- **Plume** : grosse tête ronde, corps en traits simples. Il a **toujours une bouche**, cligne des yeux et respire. Son visage dit l'émotion (yeux, sourcils, bouche, rougeurs, goutte de sueur).
- **Police** : Caveat 700. Sous-titres karaoké en bas (3 à 6 mots, mot dit surligné en rouge), 10 mots au plus à l'écran.
- **Un symbole universel par idée** : batterie, horloge, boule de nœuds, cœur, nuage, case cochée. Pas d'idée abstraite sans image.
- **Rythme** : un plan = une idée = 2 à 4 s (une vidéo longue respire plus qu'un Short), jamais plus de 4 s sans mouvement. Alterne plans larges, gros plans (2,5×) et très gros plans (4×). La caméra bouge toujours un peu (zoom lent de 5 à 10 %).
- **Transitions** : page qui tourne (0,4 s) pour changer de lieu, carton de chapitre plein écran de 2,5 s sans voix au début de chaque acte (« Acte 2 », « Le fond », souligné en rouge).
- **Mouvement** : les traits se dessinent vite (0,25 à 0,4 s, ease-out). Les apparitions importantes font un « pop » avec rebond.
- **Arrière-plan calme** : pas d'étincelles ni de croix qui passent derrière, pas de scintillement.
- Marge de sécurité de 80 px : aucun texte ne touche les bords.
- **Code** : une composition Remotion par chapitre (`Long-0-Accroche` … `Long-5-Fin`). Les plans sont calés sur les mots avec une fonction du type `at("phrase", "mot")`. Les décors et les objets sont des composants réutilisables.

## Étape 4 : musique et bruitages

- **Musique originale** générée par code (numpy, pas de morceau sous droits), une par acte. Acte 1 : douce et légère. Acte 2 : lourde, nappe grave et piano rare, mineur, 60 bpm. Acte 3 : remontée. Acte 4 : lumineuse. Volume ≈ 0,1 sous la voix, coupée au retournement.
- Bruitages discrets : page, pop, tic-tac, batterie qui baisse, notes de guitare.

## Étape 5 : rendu, assemblage, contrôles

- Rends **toujours avec `--concurrency=1`** : en parallèle, Chromium casse des images (titre recopié en grille). Tu peux lancer 3 chapitres à la fois, chacun à `--concurrency=1`, et `--gl=angle` accélère le rendu.
- Assemble avec ffmpeg : vidéo copiée sans réencodage, son de chaque chapitre allongé à la durée de sa vidéo, puis son final à **−14 LUFS, pic sous −1 dB**.
- Contrôles obligatoires avant de me livrer :
  1. une planche d'images par chapitre (1 image toutes les 2 s) que tu regardes ;
  2. un balayage des images cassées et des plans figés de plus de 4 s ;
  3. la voix bien calée sur chaque chapitre ;
  4. la durée totale et l'heure de début de chaque chapitre.
- **Pas de pub dans la vidéo.** Une collaboration rémunérée va seulement en description et en commentaire épinglé.

## Étape 6 : la livraison

- `livraison/video-longue-<sujet>.mp4`, `livraison/miniature-<sujet>.png` (1280×720) et 3 Shorts verticaux (1080×1920, 35 à 55 s) tirés des meilleures scènes (accroche, mécanisme, retournement), la caméra suivant l'action.
- Une fiche `shorts/video-longue-<sujet>.md` avec les 3 titres, la description (accroche en 2 lignes, **chapitres horodatés** calculés sur les vrais mp4, bloc d'aide, sources avec liens, « Plume est un personnage fictif… Voix de synthèse, musique originale », 3 hashtags), le commentaire à épingler (une question ouverte + le 3114), les tags et les réglages YouTube (pas conçue pour les enfants, contenu IA = oui, Éducation, français).

## Règles santé mentale (non négociables)

- Pas de diagnostic, pas de promesse de guérison. Formules du type « ça se soigne », « beaucoup vont mieux ».
- **Aucune représentation d'automutilation ni de suicide**, même suggérée.
- Le médecin et le psy sont toujours présentés comme la voie normale. Rien ne remplace un professionnel.
- Dans chaque description : les sources et « Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112. »
