> **Ancien format.** Pour les nouveaux Shorts, utilise `PROMPT-SHORTS-VIRAL.md` (depuis le 21/12/2026).

# Prompt complet : refaire un Short « Le cerveau expliqué » dans une autre conversation

À coller tel quel dans une nouvelle conversation Claude Code ouverte sur le dépôt `julienduplouy90-wq/julienduplouy90-wq.github.io`. Remplace seulement la ligne SUJET.

```
SUJET : <écris ici le thème, ex. « dépression : la culpabilité », ou « propose-moi 6 sous-sujets pas encore traités »>

Tu travailles sur la chaîne YouTube « Le cerveau expliqué » (santé mentale, en français). Le code est dans chaine-sante-mentale/ sur la branche claude/relaxed-ptolemy-az06sf : fais `git fetch origin claude/relaxed-ptolemy-az06sf && git checkout claude/relaxed-ptolemy-az06sf`, travaille et pousse uniquement sur cette branche, pas de pull request. Puis `cd chaine-sante-mentale && npm install`.

AVANT DE COMMENCER, LIS :
- chaine-sante-mentale/CLAUDE.md (règles de style, rendu, son, santé mentale : elles sont toutes obligatoires)
- src/short/Negatifs.tsx et src/short/Bouger.tsx (modèles exacts à copier pour la structure)
- outils/ (scripts de rendu, de contrôle et de descriptions)
- src/short/premium.tsx (PremiumShort, PTitle, Spot), src/short/depkit.tsx (Row, EndShotP, wavePath, Gauge, Shield, Bolt, House…), src/short/vicons.tsx, src/short/vkit.tsx, src/short/voshort.tsx, src/film2/cast.tsx (Head, Body, Battery, Calendar, Lamp…), src/film2/kit2.tsx (Cam, Ink, tween, usePop, useT), src/film2/shots.tsx (Sfx)
- shorts/ : la liste des sujets déjà traités, pour ne pas refaire un sujet existant.

LE STYLE À REPRODUIRE EXACTEMENT
- Short vertical 1080×1920, 30 fps, ~32–37 s de voix + 2,8 s de fin. Style « Carnet » : papier ligné, encre noire manuscrite (police Caveat), un seul accent rouge-orangé #E4572E (au plus 1–2 éléments rouges à l'écran), jaune #F2C14E au plus une fois.
- Le personnage Plume (grosse tête ronde, `Head`) a TOUJOURS une bouche et une émotion lisible (yeux, sourcils, bouche, sueur).
- Mise en page plein écran : titre à y = 290, scène entre y = 420 et 1380 (centre ~900), sous-titres karaoké à y = 1530. Aucun texte sous ~1340 dans la scène, rien qui sort du cadre, rien qui se chevauche.
- Premium calme : les objets entrent en fondu ou en « pop » unique et bougent lentement ; pas d'éclats (Burst), pas d'apparitions rapides alternées derrière ; zoom lent de caméra (Cam z 1 → 1,05) ; projecteur `Spot` sous l'objet principal ; transitions en révélation d'encre (circle, bottom, corner, diag, top, corner, circle, bottom, diag, top, circle).
- Un bruitage (Sfx, fichiers de public/sfx/) tombe sur l'image exacte de chaque apparition clé ; volume 0,3–0,45.
- Chaque idée = un symbole universel dessiné (batterie, horloge, cœur, calendrier, cerveau, bulle…).

SCRIPT (vo/<slug>.txt) : exactement 11 phrases, une par ligne, une phrase = un plan
1. accroche avec le sujet et une promesse ; 2–6. les faits concrets, simples, vérifiables ; 7. « Mais le piège : … » (idée reçue) ; 8. pourquoi c'est faux ; 9. ce qui aide ; 10. message d'espoir réaliste ou rôle de l'entourage ; 11. « Alors… <question au spectateur> ? »
Phrases courtes (≤ 15 mots), tutoiement, pas de jargon. Montre-moi les scripts et ATTENDS MON OK avant de produire.

STRUCTURE DU CODE (copie Negatifs.tsx)
- `const { S, wt } = timing(VO)` ; `wt(i, "mot")` = instant (s) du mot dans la phrase i (mot sans accents) ; chaque plan S1…S10 utilise wt pour caler les apparitions sur la voix ; S11 = `<EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "<mot de la question>") - 0.1} seed="<slug>11" />`.
- Plan 7 = « LE PIÈGE » (PTitle rouge 180 + Flash léger + boom.wav + bulle de la phrase piège).
- Export `<SLUG>_SECONDS = VO.duration + TAIL` (TAIL = 2.8) et `Short<Nom>` = `<PremiumShort VO voice="vo-<slug>.mp3" music="musique-<slug>.mp3" tail keywords shots />`.
- Enregistre la composition dans src/Root.tsx (`<Composition id="Short-<Nom>" … width={1080} height={1920} />`, avant Short-Cerveau).
- Hooks : jamais de usePop conditionnel. `tween` exige des bornes strictement croissantes. `npx tsc --noEmit` doit passer.

PIPELINE (depuis chaine-sante-mentale/)
1. Voix : `python3 vo_build.py vo/<slug>.txt public/vo-<slug>.mp3 </dev/null` (voix fr-FR-VivienneMultilingualNeural, +12 %) → écrit src/data/<slug>.vo.json.
2. Musique originale DIFFÉRENTE pour chaque Short : ajoute une entrée dans TRACKS de music_gen.py (bpm 64–104, 4 accords, lead parmi keys/bell/marimba/pluck/synth, arp, drums parmi none/lofi/soft/shaker/pulse/rim, pad) en changeant tonalité, tempo et instrument par rapport aux Shorts existants, puis `python3 music_gen.py <slug>` → public/musique-<slug>.mp3 (-19 LUFS, joué à 0,1 sous la voix).
3. Contrôle visuel AVANT le rendu : `bash outils/planches.sh <dossier_temporaire> <slug> …` puis regarde chaque kb_<slug>.png (12 images : une par phrase + la fin). Corrige tout chevauchement, texte coupé, objet hors cadre ou trop petit, et refais les planches.
4. Rendu : `bash outils/rendu.sh <Nom> …` en tâche de fond (timeout 2 h, environ 5–10 min par Short ; au-delà de ~10 Shorts, fais plusieurs lots). TOUJOURS --concurrency=1 (déjà dans le script).
5. Vérification : `python3 outils/glitch.py out/short-<slug>.mp4 …` ; s'il signale des images, regarde-les (ffmpeg -ss) : faux positif si c'est un titre en train de s'écrire ou une transition.
6. Textes : crée outils/data/<serie>.py sur le modèle de outils/data/serie4.py (slug, comp, label, sub = dépression / schizophrénie / bipolarité, sources officielles : HAS, Inserm, Psycom, Santé publique France, Assurance Maladie, OMS… ; titre, alternatives, description, question, tags, texte de couverture, 6 puces, conclusion) puis `python3 outils/descriptions.py outils/data/<serie>.py` → shorts/<slug>.md (YouTube, Instagram, Facebook, commentaire épinglé, Callyope, 3114).
7. Facebook Callyope (si demandé) : ajoute les slugs à ORDER dans outils/facebook_callyope.py, puis `cd shorts && python3 ../outils/facebook_callyope.py`.
8. Zip dans livraison/ (moins de 400 Mo par zip), envoie-moi les vidéos et le zip, commit et push (out/ et livraison/ ne sont pas suivis par git).

RÈGLES SANTÉ MENTALE (toujours)
- Pas de diagnostic, pas de promesse de guérison, aucune représentation d'automutilation ou de suicide.
- Fin de chaque Short : « Et toi ? », carte « Parles-en à un médecin. », 3114, « Info, pas un diagnostic. » (déjà dans EndShotP).
- Chaque description : les sources, et « Si tu traverses un moment difficile : 3114, numéro national de prévention du suicide, gratuit, 24h/24. En cas d'urgence : 15 ou 112. »
- Callyope (tant que le recrutement est ouvert) : « Collaboration rémunérée avec Callyope », test 18–65 ans, francophones, dépression / schizophrénie / trouble bipolaire, 20 min en visio du 4 au 9 janvier, carte-cadeau 50 €, formulaire https://form.hopestage.com/et64p3. Après le 9 janvier, retirer ce passage.

PUBLICATION
Tu n'as pas accès à YouTube ni à Facebook depuis le cloud : à la fin, écris-moi un prompt pour « Claude dans Chrome » qui programme les Shorts (2 par jour à 12:30 et 18:30, en tenant compte de ce qui est déjà publié ou programmé, avec mon OK avant toute suppression ou programmation).
```
