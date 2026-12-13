# Faire du site le point d'arrivée des vidéos

Principe : chaque vidéo montre une construction, et renvoie vers **une seule** page du site où le spectateur refait la même chose chez lui (plan calculé, liste de matériel). C'est sur cette page qu'il s'inscrit à la lettre : la lettre est l'audience qui t'appartient, YouTube ne fait que l'amener.

## Quelle vidéo renvoie vers quelle page

| Vidéo | Page d'arrivée | Ce que le spectateur y trouve |
|---|---|---|
| Démonter une palette sans casser les planches | `/blog/demonter-palette-scie-sabre/` | la méthode écrite, puis le lien vers le configurateur |
| Une jardinière sur mesure avec les planches qu'on a | `/configurateur/` | ses propres dimensions, la feuille de découpe, la vue 3D, le mode atelier |
| Le composteur 3 bacs en une après-midi | `/plans/composteur/` | le calcul pour 1 à 4 bacs, la quincaillerie |
| Le poulailler, épisode par épisode | `/plans/poulailler/` puis `/plans/poulailler/plans-cotes/` | le plan, les cotes, la liste de débit |
| La serre à tomates (printemps) | `/plans/serre-tomates/` | le plan et le matériel |

Une vidéo sans page correspondante n'est pas un problème : renvoyer vers `/plans/`.

## Le lien à mettre partout

Ajouter `?ref=yt` à la fin de l'adresse, par exemple `https://ton-domaine/plans/composteur/?ref=yt`.
Le site compte alors l'arrivée comme « youtube » dans `api/stats.php` (une fois par visite, sans cookie). Les visiteurs venant de youtube.com sans ce paramètre sont aussi comptés quand le navigateur transmet la provenance.

## Modèle de description (les 3 premières lignes sont les seules visibles sans cliquer)

```
Le plan calculé pour tes dimensions, gratuit : https://ton-domaine/configurateur/?ref=yt
<Une phrase sur ce qu'on construit, avec les mots que les gens tapent : « jardinière en palette », « composteur palette »…>

Dans la vidéo
0:00 Le projet
0:40 Le matériel
…

Matériel utilisé : <seulement ce que tu utilises vraiment ; si un lien est affilié, l'écrire>
La lettre (un mail quand un plan sort, c'est tout) : https://ton-domaine/plans/?ref=yt
```

## Commentaire épinglé

> Le plan avec tes propres dimensions (et la liste de coupe à suivre sur le téléphone à l'atelier) est ici : https://ton-domaine/configurateur/?ref=yt. Dis-moi en commentaire ce que tu aimerais que je construise ensuite.

Les réponses à « ce que tu aimerais » donnent les prochaines vidéos et les prochains plans.

## Dans la vidéo elle-même

- Montrer l'écran du configurateur 10 secondes au moment où tu mesures : c'est la meilleure publicité possible, et la vue 3D se filme bien (bouton lecture).
- À la fin, une phrase : « le plan pour tes dimensions est dans la description ». Pas plus.

## Chaque mois, regarder

Dans `api/stats.php` : arrivées « youtube », inscriptions, utilisations du mode atelier et de la 3D. Une vidéo qui amène des arrivées mais pas d'inscriptions veut dire que la page d'arrivée ne correspond pas assez à la vidéo.
