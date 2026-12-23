# Prompt : supprimer les doublons importés et programmer 2 Shorts par jour (YouTube Studio)

À coller dans Claude (appli de bureau, extension Claude dans Chrome), avec YouTube Studio ouvert sur la chaîne « Le cerveau expliqué ».

```
Tu as accès à mon navigateur Chrome. Ouvre YouTube Studio (studio.youtube.com) sur ma chaîne « Le cerveau expliqué », onglet Contenu → Shorts (et vérifie aussi l'onglet Vidéos).

ÉTAPE 1 — INVENTAIRE (ne rien modifier)
Fais-moi un tableau de TOUTES les vidéos : titre, nom du fichier d'origine si visible (ex. « short-voix »), statut (Public / Programmé / Brouillon / Privé / En cours de traitement), date et heure de publication ou de programmation, date d'import.

Associe chaque vidéo à son SUJET grâce au titre ou au nom de fichier. Les 24 sujets possibles (nom de fichier → titre YouTube attendu) :
ados, saison, souriante, aider, burnout, psy, callyope, bipolaire-voix, signes, cerveau, voix, manie, delire, hommes, cannabis, lunatique, postpartum, proche, sommeil, antidep, diagnostic, depression, schizophrenie.
Le titre attendu de chaque sujet est dans la section « ## YouTube Shorts » → « Titre » de ce fichier (remplace <sujet>) :
https://raw.githubusercontent.com/julienduplouy90-wq/julienduplouy90-wq.github.io/claude/relaxed-ptolemy-az06sf/chaine-sante-mentale/shorts/<sujet>.md
(exception : dans schizophrenie.md, les sections s'appellent « ## Titre » (prends la 1re option), « ## Description YouTube » et « ## Commentaire épinglé »)

ÉTAPE 2 — DOUBLONS
- Un doublon = deux vidéos ou plus pour le même sujet.
- Pour chaque sujet en double, on GARDE la vidéo qui était déjà là avant mon import d'aujourd'hui (publique, programmée ou brouillon déjà renseigné). On SUPPRIME celle(s) que je viens d'importer aujourd'hui.
- Montre-moi la liste exacte des vidéos que tu vas supprimer (titre, statut, date d'import) et ATTENDS MON OK avant de supprimer quoi que ce soit. Ne supprime jamais une vidéo publique.
- Après mon OK : supprime-les (⋮ → « Supprimer définitivement »), puis vérifie qu'elles ont disparu.

ÉTAPE 3 — PROGRAMMATION : 2 SHORTS PAR JOUR
Il reste les vidéos importées aujourd'hui qui n'ont PAS de doublon (sujets nouveaux sur la chaîne), en brouillon.
Règle de calendrier (heure de Paris) :
- Pars de demain (ou d'aujourd'hui si 18:30 n'est pas encore passé).
- Pour chaque jour, compte les vidéos déjà publiques ou programmées ce jour-là :
  · 0 vidéo ce jour → programme 2 Shorts, à 12:30 et 18:30 ;
  · 1 vidéo ce jour → programme 1 Short, au créneau libre (12:30 si l'autre est le soir, 18:30 si l'autre est le midi) ;
  · 2 vidéos ou plus → ne rien ajouter ce jour, passe au suivant.
- Ordre de priorité des sujets restants : cerveau, ados, manie, hommes, saison, lunatique, souriante, postpartum, sommeil, aider, antidep, burnout, diagnostic, psy, puis les autres.
- Le test Callyope a lieu du 4 au 9 janvier : essaie que tout soit programmé au plus tard le 3 janvier. Si ce n'est pas possible avec 2 par jour, dis-le-moi.
Montre-moi le calendrier complet (jour → heure → titre, en incluant ce qui est déjà publié/programmé) et ATTENDS MON OK.

Pour chaque Short à programmer (brouillon) :
1. « Modifier le brouillon ».
2. Titre et Description : copie mot pour mot ceux de la section « ## YouTube Shorts » du fichier <sujet>.md (lien ci-dessus).
3. Audience : « Non, elle n'est pas conçue pour les enfants ».
4. « Afficher plus » : coche « Ma vidéo contient une communication commerciale » (collaboration rémunérée avec Callyope) ; « Contenu modifié ou synthétique » : Oui (voix off générée par ordinateur) ; Catégorie : Éducation ; langue : français.
5. Ne touche ni à la vignette ni à la musique.
6. Visibilité : « Programmer » à la date et l'heure prévues (Europe/Paris) → « Programmer ».
7. Vérifie qu'elle apparaît « Programmé » à la bonne date.

RÈGLES
- Ne modifie pas les vidéos déjà publiques ou déjà programmées.
- Rien en « Public » immédiat.
- Si un réglage n'existe pas sous ce nom, prends l'équivalent le plus proche et dis-le-moi.

COMMENTAIRES ÉPINGLÉS
YouTube n'accepte les commentaires qu'une fois la vidéo publique. Donne-moi à la fin, pour chaque date, le « Commentaire épinglé » à poster (section « ## YouTube Shorts » du fichier <sujet>.md) ; je te redemanderai de les poster le jour J.

À LA FIN : un tableau sujet → titre → statut final (gardé / supprimé / programmé) → date et heure.
```
