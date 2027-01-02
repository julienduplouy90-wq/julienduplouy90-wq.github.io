# PRD – Bâgh

## Objectif
Savoir tenir de petits échanges du quotidien en persan parlé au bout de 90 jours, à raison d'environ 5 minutes par jour.

## Utilisateurs finaux
- La personne qui apprend : veut parler avec ses proches, sans étudier une grammaire.
- Le proche persanophone : corrige, prête sa voix, reçoit les missions.

## Fonctionnalités V1
1. **Séance du jour** : le mot (son, écriture, astuce, lettre), sa phrase avec le mot à mot, un jeu, une mission à faire avec le proche. Deux mots bonus possibles par jour.
2. **Révision espacée par le jeu** : écoute, sens, lecture, ordre des mots, rappel à voix haute, lettres. Intervalles 1, 2, 4, 9, 21, 45 jours.
3. **Jardin** : un mot = une plante, 5 stades, un rossignol quand le mot a été dit pour de vrai. Aucun jour raté n'est puni.
4. **Vraie voix** : le proche enregistre mots et phrases, sa voix remplace la synthèse.
5. **Hors-ligne et sauvegarde** : utilisable sans réseau, fichier de sauvegarde (progression et voix).
6. **Podcast du week-end** (ajouté le 2027-01-02) : un épisode par tranche de 7 mots, 13 en tout. Les mots de la semaine, une petite histoire en persan avec les mots vus depuis le début, la même sans traduction, des questions sur les anciens mots, un fait culturel. Texte minuté à suivre, écoute écran verrouillé, hors-ligne après la première écoute.

## Hors cadre
Compte et synchronisation, reconnaissance vocale notée, conversation avec une IA, dari et tadjik, cours de grammaire.

## V2
Jours 91 à 365, petites conversations à plusieurs répliques, rappel quotidien.

## Niveau d'ambition
Usage personnel. Perte de données gênante mais pas grave : sauvegarde par fichier.

## Stack
HTML, CSS, JavaScript sans build ni dépendance. localStorage et IndexedDB. Hébergement Hostinger existant, 0 € de plus par mois. Sons fabriqués à l'avance avec Piper (voix CC0).

## Design
Arche et carreaux turquoise et cobalt d'Ispahan, rouge grenade pour les actions, fleurs et rossignols. Titres en Lalezar, texte et persan en Vazirmatn. Clair et sombre.

## Limites connues
- Podcast : voix de synthèse, et seulement des voix persanes d'hommes (aucune voix de femme libre de droits). Les vraies voix enregistrées ne remplacent pas celles du podcast. Un épisode interroge 14 anciens mots au plus, à tour de rôle.
- Un mot par jour ne suffit pas pour une vraie conversation : c'est pourquoi chaque mot vient avec une phrase complète.
- Contenu écrit par une IA, à faire relire par une personne dont c'est la langue.
- Les sons « key » et « ki » (mots 63 et 64) n'ont pas pu être confirmés par la transcription automatique : à écouter en premier.
- Les lettres ث ذ ض ظ ژ n'ont pas encore leur jour.
