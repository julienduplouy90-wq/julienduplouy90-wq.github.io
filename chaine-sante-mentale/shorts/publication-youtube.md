# Programmer les Shorts sur YouTube (Claude dans Chrome, sur ton PC)

Avant de lancer le prompt :
1. Télécharge les vidéos envoyées dans la conversation (`short-*.mp4`) dans ton dossier **Téléchargements\reels-le-cerveau-explique** (remplace les anciennes versions).
2. Ouvre **YouTube Studio** sur la chaîne « Le cerveau expliqué » dans Chrome, avec l'extension Claude connectée.
3. Colle le prompt ci-dessous dans Claude (appli de bureau).

Les versions du 21/12 corrigent un défaut d'image (titre recopié en grille pendant quelques images). Les 6 nouveaux Shorts ont chacun leur propre musique.

---

## PROMPT À COLLER

```
Tu as accès à mon navigateur Chrome. Ouvre YouTube Studio (studio.youtube.com) sur ma chaîne « Le cerveau expliqué ».

ÉTAPE 1 — ÉTAT DES LIEUX (ne rien changer)
Dans Contenu → Shorts, fais-moi la liste de toutes les vidéos avec leur titre, leur statut (Public / Programmé / Brouillon / Privé) et leur date. Puis attends mon OK.

ÉTAPE 2 — REMPLACER LES VERSIONS DÉFECTUEUSES (seulement avec mon accord)
Les vidéos envoyées avant le 21/12 ont un petit défaut d'image. YouTube ne permet pas de remplacer le fichier d'une vidéo.
- Vidéos déjà PUBLIQUES : n'y touche pas.
- Vidéos encore PROGRAMMÉES (pas encore publiques) : propose-moi de les remplacer. Si je dis oui, pour chacune : note son titre, sa description, sa date et son heure ; supprime-la ; mets en ligne le fichier corrigé de Téléchargements\reels-le-cerveau-explique qui porte le même sujet (ex. « short-voix.mp4 ») ; remets exactement les mêmes textes et la même date de programmation. Ne supprime rien sans mon OK explicite pour cette vidéo.

ÉTAPE 3 — METTRE EN LIGNE ET PROGRAMMER LES NOUVEAUX SHORTS
Pour chaque ligne du calendrier ci-dessous, SAUF si la vidéo est déjà sur la chaîne (même sujet) :
1. Bouton « Créer » → « Importer des vidéos » → choisis le fichier dans Téléchargements\reels-le-cerveau-explique (si tu ne peux pas choisir le fichier toi-même, demande-moi de le sélectionner).
2. Ouvre le texte de la vidéo à cette adresse (remplace <fichier> par le nom du .md indiqué) :
   https://raw.githubusercontent.com/julienduplouy90-wq/julienduplouy90-wq.github.io/claude/relaxed-ptolemy-az06sf/chaine-sante-mentale/shorts/<fichier>
   Prends UNIQUEMENT la section « ## YouTube Shorts » :
   - « Titre » → champ Titre, mot pour mot ;
   - « Description » → champ Description, mot pour mot (emojis compris).
3. Audience : « Non, elle n'est pas conçue pour les enfants ».
4. « Afficher plus » :
   - coche « Ma vidéo contient une communication commerciale » (collaboration rémunérée avec Callyope) ;
   - « Contenu modifié ou synthétique » : Oui (voix off générée par ordinateur) ;
   - Catégorie : Éducation ; langue : français.
5. Ne touche pas à la vignette ni à la musique.
6. Visibilité : « Programmer », à la date et l'heure indiquées, fuseau Europe/Paris.
7. Vérifie qu'elle apparaît bien « Programmé » à la bonne date avant de passer à la suivante.
Si un créneau est déjà pris par une autre vidéo, décale au créneau libre suivant (12:30 ou 18:30) et dis-le-moi. Tout doit être programmé au plus tard le 3 janvier.

CALENDRIER (heure de Paris, 2 Shorts par jour : 12:30 et 18:30 ; du 22 au 25/12 seulement 12:30, car 18:00 est déjà pris par les brouillons programmés)
- mar. 22/12/2026 à 12:30 : short-cerveau.mp4 → cerveau.md
- mer. 23/12/2026 à 12:30 : short-ados.mp4 → ados.md
- jeu. 24/12/2026 à 12:30 : short-manie.mp4 → manie.md
- ven. 25/12/2026 à 12:30 : short-hommes.mp4 → hommes.md
- sam. 26/12/2026 à 12:30 : short-saison.mp4 → saison.md
- sam. 26/12/2026 à 18:30 : short-lunatique.mp4 → lunatique.md
- dim. 27/12/2026 à 12:30 : short-souriante.mp4 → souriante.md
- dim. 27/12/2026 à 18:30 : short-postpartum.mp4 → postpartum.md
- lun. 28/12/2026 à 12:30 : short-sommeil.mp4 → sommeil.md
- lun. 28/12/2026 à 18:30 : short-aider.mp4 → aider.md
- mar. 29/12/2026 à 12:30 : short-antidep.mp4 → antidep.md
- mar. 29/12/2026 à 18:30 : short-burnout.mp4 → burnout.md
- mer. 30/12/2026 à 12:30 : short-diagnostic.mp4 → diagnostic.md
- mer. 30/12/2026 à 18:30 : short-psy.mp4 → psy.md

Règles :
- Rien en « Public » immédiat : tout est programmé.
- Ne modifie et ne supprime aucune autre vidéo sans mon OK.
- Avant de cliquer « Programmer » pour la première vidéo de l'étape 3, montre-moi le résumé et attends mon OK ; ensuite enchaîne les autres.
- Si un champ n'existe pas sous ce nom, prends l'équivalent le plus proche et dis-le-moi à la fin.

COMMENTAIRES ÉPINGLÉS
YouTube n'accepte les commentaires qu'une fois la vidéo publique. Pour chaque vidéo, le texte est dans la section « ## YouTube Shorts » → « Commentaire épinglé » du même fichier .md. Si la vidéo est déjà publique, poste-le depuis ma chaîne puis ⋮ → « Épingler ». Sinon, donne-moi à la fin la liste date → commentaire à poster ; je te redemanderai de le faire le jour J.

À LA FIN : un tableau fichier → titre → date/heure → statut (ok / problème) → commentaire épinglé (fait / à faire).
```

## Notes
- Le test Callyope se déroule du 4 au 9 janvier : à 2 Shorts par jour, le dernier passe le 30/12, avant le début du test. Pour une vidéo publiée après le 9 janvier, il faudra retirer le passage Callyope de la description et du commentaire.
- Déjà sur la chaîne avant ce calendrier : dépression, schizophrénie, et les 7 brouillons programmés du 19 au 25/12 (bipolaire-voix, voix, callyope, signes, délire, cannabis, proche).
