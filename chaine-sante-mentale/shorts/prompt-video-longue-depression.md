# Prompt : vidéo longue (8–12 min) sur la dépression, en histoire, avec annonce Callyope

À coller dans une session Claude Code sur ce dépôt (branche `claude/relaxed-ptolemy-az06sf`).

```
Produis une vidéo YouTube longue (8 à 12 minutes) pour la chaîne « Le cerveau expliqué », sur la dépression, dans le même style que nos Shorts « Carnet » (dossier chaine-sante-mentale/). Lis d'abord chaine-sante-mentale/CLAUDE.md et respecte toutes ses règles (style Carnet, Plume a toujours une bouche, arrière-plan calme sans éclats, rendu --concurrency=1, musique originale via music_gen.py, règles santé mentale).

FORMAT
- 1920×1080, 30 fps (format long YouTube). Reprends les composants de src/short/ (premium.tsx, depkit.tsx, vicons.tsx, vkit.tsx, voshort.tsx) et src/film2/ (kit2, cast), en adaptant la mise en page au paysage : titre en haut, scène au centre, sous-titres karaoké en bas (au-dessus de y ≈ 960).
- Voix off féminine : edge-tts fr-FR-VivienneMultilingualNeural via vo_build.py, un fichier de voix par chapitre.
- Plusieurs musiques originales (une par acte) générées par music_gen.py, très bas sous la voix (0,08–0,1), qui suivent l'émotion : douce, puis lourde, puis lumineuse.

L'HISTOIRE (le cœur du projet : c'est elle qui rend la vidéo virale)
Raconte l'histoire de Plume, 29 ans, sur environ un an, en narration à la 2e personne ou au « on » pour que le spectateur se reconnaisse. Chaque étape de l'histoire illustre un vrai fait sur la dépression, expliqué simplement au moment où Plume le vit.
- 0:00–0:30 · ACCROCHE (cold open) : une scène forte du milieu de l'histoire. Plume, assis dans le noir à 15 h, le téléphone qui vibre, et il n'arrive pas à répondre à « ça va ? ». Une phrase choc : « Personne autour de lui ne s'est rendu compte de rien. Lui non plus. » Puis : « Pour comprendre, il faut revenir 8 mois en arrière. »
- Acte 1 · « Ça va passer » (≈ 0:30–3:00) : les premiers signes qu'on ne voit pas : fatigue, sommeil, plus de plaisir, irritabilité, le sourire de façade au travail. Explications : les 2 symptômes clés, la règle des 2 semaines, la différence entre tristesse et dépression.
- ANNONCE CALLYOPE (≈ 3:00–4:00, voir plus bas).
- Acte 2 · « Le fond » (≈ 4:00–6:30) : le brouillard dans la tête, l'isolement, la culpabilité, les phrases maladroites des proches (« secoue-toi »). Explications : ce qui se passe dans le cerveau, pourquoi ce n'est pas un manque de volonté, les pièges. Pas de représentation d'automutilation ni de suicide ; si les idées noires sont évoquées, une seule phrase sobre suivie du 3114 à l'écran.
- Acte 3 · « Le premier pas » (≈ 6:30–9:00) : un ami qui demande deux fois « et vraiment, ça va ? », le rendez-vous chez le médecin, le psy, le traitement s'il faut, le temps que ça prend, les rechutes possibles. Explications : les soins qui marchent, « Mon soutien psy », bouger, la routine.
- Acte 4 · « Après » (≈ 9:00–10:30) : Plume va mieux, pas « guéri par magie » : il reconnaît maintenant les signes, il en parle. Retour sur la scène de l'accroche, vue autrement (boucle bouclée).
- Fin (≈ 10:30–11:00) : « Si tu t'es reconnu dans Plume, ce n'est pas un hasard, et ce n'est pas une faiblesse. » Question pour les commentaires, carte « Parles-en à un médecin », 3114, « Info, pas un diagnostic. »

RÈGLES DE RÉTENTION
- Une boucle ouverte toutes les 60–90 s (« et c'est là que tout a basculé… », « ce que Plume ne savait pas encore… »).
- Pas plus de 3 s sans nouvel élément à l'écran ; plans de 2 à 6 s en long format, avec des respirations (silence + gros plan sur le visage de Plume) aux moments émotionnels.
- Titres de chapitre plein écran (page qui tourne) pour les chapitres YouTube.
- Un objet fil rouge qui revient (la batterie de Plume, de pleine à vide puis qui se recharge).

ANNONCE CALLYOPE (intégrée à l'histoire, pas plaquée)
- Placée vers 3:00, juste après une boucle ouverte, pour que les gens restent.
- Transition naturelle : « Plume, à ce moment-là, ne savait pas comment parler de ce qu'il vivait. C'est justement pour ça qu'il faut que je te parle de Callyope, qui soutient cette vidéo. »
- Dire clairement que c'est une collaboration rémunérée (à l'oral et à l'écran : « Collaboration rémunérée avec Callyope »).
- Contenu : Callyope développe une application pour améliorer le suivi en psychiatrie et cherche des testeurs de 18 à 65 ans, francophones, qui vivent avec une dépression, une schizophrénie ou un trouble bipolaire. Test de 20 min en visio du 4 au 9 janvier, carte-cadeau de 50 €, participation volontaire, on peut arrêter à tout moment. Lien : https://form.hopestage.com/et64p3 (description + commentaire épinglé + carte à l'écran).
- 45 à 60 s maximum, même style visuel, puis retour à l'histoire avec « Revenons à Plume. »
- Aucune promesse de soin, l'application ne remplace pas un professionnel.

LIVRABLES
1. D'abord le script complet minuté (texte de la voix, chapitre par chapitre, avec ce qu'on voit à l'écran) : montre-le-moi et attends mon OK avant de produire.
2. Ensuite : voix, scènes, musiques, rendu (un chapitre par composition, rendu --concurrency=1 en tâches de fond de moins de 2 h, puis assemblage ffmpeg), balayage des images cassées, planches de contrôle.
3. Fichier shorts/video-longue-depression.md : 3 propositions de titre « curiosité » (ex. « Il souriait tous les jours. Personne n'a rien vu. »), description avec chapitres horodatés, sources (HAS, Inserm, Psycom, Santé publique France, Assurance Maladie), passage Callyope + lien, 3114, tags, commentaire épinglé (lien Callyope), idée de miniature (visage de Plume moitié souriant moitié éteint, 3–4 mots max).
4. 3 Shorts extraits des meilleurs moments (accroche, piège, retournement final) qui renvoient vers la vidéo longue.
5. Envoie-moi la vidéo et les fichiers, commit et push.

CALENDRIER
Le test Callyope a lieu du 4 au 9 janvier : la vidéo doit être en ligne au plus tard le 2 janvier pour que l'annonce serve. Si ce n'est pas tenable, dis-le-moi tout de suite pour qu'on retire ou adapte l'annonce.
```
