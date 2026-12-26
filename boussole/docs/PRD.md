# PRD : Boussole

Validé le 2026-12-26.

## Objectif
Aider une personne à prendre une décision claire en 5 minutes environ, puis à apprendre de ses choix passés. L'app ne dit jamais quel est « le bon choix » : elle fait ressortir ce que la personne a écrit.

## Utilisateur final
Une personne seule face à un choix de vie, grand ou petit, qui veut arrêter de tourner en rond.

## Fonctionnalités V1
1. **Ma boussole** : 3 à 5 choses qui comptent et jusqu'à 3 choses qu'on ne veut plus. Modifiable.
2. **Un choix à faire**, une question par écran : la décision et sa date ; les options, avec toujours « ne rien changer » et « faire un petit essai d'abord » ; peut-on revenir en arrière (si oui, l'app pousse à décider vite) ; chaque option rapproche-t-elle ou éloigne-t-elle de la boussole ; le pire réaliste ; le conseil donné à un ami.
3. **Le résultat** : ce qui ressort, les contradictions, ce qui manque pour trancher. Aucune note chiffrée. **Un résumé à écouter** reprend le tout à voix haute (ajouté le 2026-12-26 à la demande de l’utilisateur), avec une voix installée sur l’appareil : le texte ne part pas sur Internet. Puis la décision, le pourquoi, le premier pas et la date du retour.
4. **Le retour** : à la date choisie, à l'ouverture, l'app demande si c'était un bon choix. Un bilan montre ce qui a réussi.
5. **Sauvegarde** : export et restauration d'un fichier.

## Hors cadre
- Note sur 100, classement des options, « le bon choix » donné par l'app.
- Intelligence artificielle, compte, synchronisation entre appareils.
- Partage d'un choix avec un proche.
- Notifications et rappels hors de l'app.

## V2 (après usage réel)
À décider après une dizaine de choix enregistrés. Voir `BACKLOG.md`.

## Niveau d'ambition
Un utilisateur. Perdre les données serait gênant : d'où la sauvegarde. Le contenu est intime : rien ne quitte l'appareil.

## Approches envisagées
- **Questionnaire guidé et retour dans le temps (retenu)** : simple, gratuit, privé.
- **Conseiller par IA** : plus souple, mais payant, et les réponses quitteraient l'appareil.
- **Tableau à points** : rapide, mais donne une fausse précision et décide à la place de la personne.

## Stack
HTML, CSS et JavaScript sans build ni dépendance ; données en `localStorage` ; hors-ligne par service worker. Coût : 0 €.

## Design
Carte marine : eau blanche, hauts-fonds bleus, terre sable, rose des vents et annotations magenta. Polices Alegreya et Alegreya Sans, hébergées avec l'app. Mode nuit. Téléphone d'abord.
