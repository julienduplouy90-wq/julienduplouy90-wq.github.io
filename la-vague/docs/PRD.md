# Tiens la vague — document de conception

> Problème à résoudre : **passer le moment où l'envie de regarder du porno monte, puis comprendre ce qui la déclenche**, sans honte et sans livrer sa vie intime à un serveur.

**Nom de l'app : « Tiens la vague » [décidé]**. « La Vague » désigne la fonction 1. Document validé le 2026-12-25.

Légende : **[décidé]** = choisi par le porteur du projet ; **[proposé]** = choix de conception, à corriger à la relecture.

## 1. Intention

Aider des personnes qui n'arrivent pas à arrêter le porno. Deux fonctions seulement, dont une que l'on a envie de faire essayer aux autres.

Le constat de départ : le compteur de jours et le bouton panique existent déjà partout, et presque personne ne partage « j'arrête le porno ». La fonction à partager doit donc avoir du sens pour n'importe quelle envie et ne rien révéler de celui qui la partage.

### Objectifs
- Une personne en pleine envie lance une vague en un geste, sans compte ni paiement.
- Une personne qui reçoit le défi le commence en moins de dix secondes.
- Une personne qui achète le parcours connaît ses moments à risque et a un plan écrit au bout de six semaines.

### Hors objectifs
- Soigner, diagnostiquer ou remplacer un professionnel.
- Bloquer des sites.
- Retenir les gens dans l'app le plus longtemps possible.

### Ce qui en ferait un échec, même si tout marche
- Faire honte, ou remettre un compteur à zéro après une rechute.
- Mettre un paiement devant quelqu'un en pleine envie.
- Laisser fuir ou deviner qui utilise l'app et pourquoi.
- Promettre une guérison ou afficher de faux chiffres.

## 2. Utilisateurs

| Qui | Son problème | Ce que l'app lui apporte |
|---|---|---|
| Adulte qui veut arrêter le porno | L'envie gagne, souvent aux mêmes heures, puis vient la honte | Tenir trois minutes, repérer ses déclencheurs, suivre un parcours |
| Personne avec une autre envie (scroll, cigarette, sucre) | La même, sur un autre sujet | La Vague, gratuite |
| Personne qui reçoit le défi | Aucun, elle est curieuse | Un défi de trois minutes |

**Mineurs [proposé] :** La Vague est ouverte à tous et ne contient rien de sexuel. Le parcours est vendu aux adultes, avec une déclaration de majorité avant le paiement. La page d'aide mentionne Fil Santé Jeunes.

## 3. Approches étudiées

| | Principe | Avantage | Limite |
|---|---|---|---|
| **A. Vague gratuite, carnet payé une fois [décidé]** | Le lien partagé ouvre le défi ; un paiement unique débloque le carnet, par code, sans compte | Partage intact, anonymat, honnête | Il faut toujours de nouveaux acheteurs |
| B. Vague gratuite, carnet en abonnement | Paiement mensuel | Revenu plus régulier | On gagne plus quand la personne va mal longtemps ; résiliations à gérer |
| C. App Store et Play Store | Paiement intégré | On peut être trouvé par la recherche | Commission, validation, défi partagé moins direct |

A est retenue parce que l'app circule par le défi : un paiement à l'entrée l'arrêterait.

## 4. Fonction 1 : La Vague (gratuite)

### Déroulé
1. L'accueil montre la mer, une phrase (« Une envie monte ? Pose ton pouce. ») et rien d'autre à comprendre.
2. La personne pose le pouce **n'importe où** sur l'écran et le garde **trois minutes** [proposé].
3. La vague grossit (0:00 à 1:00), culmine (1:00 à 1:50), puis retombe (1:50 à 3:00). Une phrase courte change environ toutes les vingt secondes. Le temps restant est affiché.
4. À la fin, la mer est calme : « Tu as tenu. »

```
 Accueil               Pendant                Fin

 ~~~~~~~~~~~~~~        Ne lâche pas.          Tu as tenu.
                           ___
 Une envie monte ?      __/   \__             ~~~~~~~~~~~~~
 Pose ton pouce.     __/         \____
                          1:42                [ Envoyer le défi ]
     ( pouce )          ( pouce )             [ Encore une ]
                                              [ L'envie était pour… ]
 Besoin d'aide ?                              Besoin d'aide ?
```

### Règles [proposé]
- **Pouce levé :** deux secondes pour le reposer. Au-delà, la vague s'écrase : « Tu as tenu 1:12. On reprend ? » Aucun mot d'échec.
- **Pouce qui glisse :** sans conséquence tant qu'il touche l'écran.
- **Appel, notification ou changement d'app :** traité comme un pouce levé.
- **Ordinateur :** souris enfoncée ou barre d'espace.
- **Personnes qui ne peuvent pas appuyer longtemps :** un lien « Sans appuyer » lance la même vague ; il suffit de rester sur la page.
- **Animations réduites** demandées par l'appareil : version calme, sans grand mouvement.
- **Vibrations et sons :** aucun effet nécessaire ne passe par eux. Les vibrations ne sont pas disponibles sur iPhone.
- **Hors connexion :** La Vague marche après une première visite.

### L'envie était pour…
Question facultative après la vague : porno, scroll, cigarette, sucre, autre. La réponse reste sur le téléphone.
- « Porno » ouvre la présentation du parcours.
- Les autres réponses affichent « Ce parcours n'existe pas encore », avec un bouton « Il m'intéresserait », compté sans identité (voir section 7).

Le parcours n'est **jamais** proposé avant ou pendant une vague.

### Le partage
- Bouton « Envoyer le défi » : menu de partage du téléphone, sinon copie du lien.
- Texte : « J'ai tenu la vague. À toi. », le lien et une image (la vague et « 3:00 »).
- Le lien ouvre directement l'écran où poser le pouce. Il ne contient aucun identifiant de la personne.
- **Aucune mention du porno** dans l'accueil, l'aperçu du lien, l'image, l'adresse ou l'icône.

### Deux portes d'entrée [proposé]
| | Adresse | Parle du porno ? | On y arrive par |
|---|---|---|---|
| La Vague | l'accueil | non, jamais | le défi partagé, les vidéos « défi » |
| Le parcours | une page à part, trouvable sur les moteurs de recherche après le lancement | oui, clairement | les vidéos sur le sujet, une recherche, la réponse « porno » |

Partager le défi ne mène jamais à la page du parcours. En bas de l'accueil, un lien neutre « Mon carnet » sert à entrer son code, puis à rouvrir son carnet.

**Vidéos [décidé] :** sur la chaîne « Le cerveau expliqué », des vidéos sur l'envie et le cerveau qui mènent au défi, et quelques-unes consacrées au porno qui mènent à la page du parcours. Les vidéos « défi » ne parlent pas du porno.

## 5. Fonction 2 : le carnet et son parcours (19 €, une fois)

### Le carnet
- **Noter une envie** en trois touches : déclencheur (ennui, stress, solitude, fatigue, habitude, autre), résultat (tenue ou craqué), mot libre facultatif. L'heure est automatique, et une vague tenue est notée d'avance.
- **Moments à risque :** affichés à partir de cinq envies notées, par jour et par tranche horaire, avec le déclencheur le plus fréquent.
- **« J'ai craqué » :** deux minutes pour noter ce qui s'est passé et ce qu'on change demain. **Rien n'est remis à zéro.** On affiche des totaux, pas une série de jours.
- **Mon plan :** les décisions prises pendant le parcours (« téléphone au salon à 22 h »), toujours visibles.

### Le parcours
Six semaines, cinq séances d'environ cinq minutes par semaine, soit 30 séances [proposé]. Chacune contient une idée courte et un exercice. On avance à son rythme, dans l'ordre, sans pénalité de retard.

| Semaine | Thème | Ce que la personne en retire |
|---|---|---|
| 1 | Observer sans se juger | Son point de départ et sa raison d'arrêter |
| 2 | Tes déclencheurs | Ses heures et situations à risque |
| 3 | Laisser passer l'envie | Une façon de vivre l'envie sans lui obéir |
| 4 | Changer le décor | Deux ou trois règles concrètes (téléphone, soirée, chambre) |
| 5 | Ce qui compte pour toi | Des activités et des liens à remettre à la place |
| 6 | Tenir dans la durée | Un plan écrit en cas de rechute |

Les exercices s'inspirent des thérapies comportementales et cognitives et de l'acceptation, comme le programme en ligne « Hands-off » (voir Sources). **L'app ne peut pas revendiquer les résultats de cette étude.** Aucune étude trouvée ne porte sur La Vague ni sur ce format.

**Rédaction [proposé] :** Claude rédige les 30 séances, le porteur du projet les corrige semaine par semaine.

**Condition de vente [proposé] :** elles sont relues par un professionnel (psychologue ou addictologue) avant le premier paiement réel. Les essais gratuits de la phase 2 peuvent se faire avant, en prévenant les testeurs que le texte n'est pas encore relu. 

**Trouver le relecteur [proposé] :** personne n'est connu aujourd'hui. La recherche commence quand La Vague a atteint ses repères (section 9), par des messages personnalisés à des psychologues et des addictologues, avec la semaine 1 comme exemple. Le coût est demandé par devis et validé avant tout engagement. Sans relecteur, le parcours ne se vend pas ; La Vague, elle, reste en ligne.

## 6. Achat et accès

1. Page du parcours : ce qu'il contient, ce qu'il n'est pas, le prix, un extrait (la première séance complète).
2. La personne déclare être majeure et accepte les conditions de vente. Elle peut ajouter **un parcours offert** (19 € de plus) pour quelqu'un qui n'a pas les moyens **[décidé]**.
3. Paiement sur la page de Stripe. Libellé, reçu et nom du produit neutres : « Tiens la vague, parcours 6 semaines ».
4. Le code s'affiche et part par e-mail, avec un objet neutre et les conditions de vente.
5. La personne entre son code dans l'app, une fois par appareil.

**Règles [proposé]**
- Un code sert jusqu'à dix activations, pour les changements de téléphone et les réinstallations. Le porteur du projet peut le remettre à zéro.
- **Code perdu :** demande par e-mail, traitée à la main ; le code est retrouvé dans Stripe, où il est noté avec le paiement (notre serveur n'en garde que l'empreinte).
- **Remboursement :** quatorze jours, sur simple e-mail, sans justification. On n'a donc pas à faire renoncer l'acheteur à son droit de rétractation. Le code est alors désactivé pour les prochaines activations.
- **Parcours offerts :** chaque achat offert ajoute un parcours à une réserve commune. Un lien discret, « Je n'ai pas les moyens », donne un code si la réserve n'est pas vide, sans justificatif, dans la limite de cinq par jour au total. Un parcours offert n'entre dans la réserve qu'après les quatorze jours de remboursement : on ne reprend donc jamais un code déjà donné. Si elle est vide, la page le dit simplement. La réserve affichée est toujours la vraie.

## 7. Données et confidentialité

| Donnée | Où | Qui peut la voir |
|---|---|---|
| Envies, déclencheurs, notes, plan, séances | Sur l'appareil seulement | La personne |
| E-mail et paiement | Chez Stripe | Stripe et le porteur du projet |
| Codes (empreinte, parcours, origine, activations, date) | Serveur, hors du dossier public | Le porteur du projet, sans nom ni e-mail |
| Compteurs du jour : vagues lancées, tenues, partages, ouvertures par lien, pages du parcours vues, « Il m'intéresserait » par sujet | Serveur, totaux seulement | Le porteur du projet |

- Ni compte, ni publicité, ni outil de mesure d'un tiers.
- L'e-mail de l'acheteur sert à envoyer le code et n'est pas enregistré sur notre serveur.
- La page de confidentialité dit la vérité complète : l'hébergeur garde des journaux techniques, et l'achat est connu de Stripe. On n'écrit jamais « 100 % anonyme ».

### Ne pas perdre son carnet
Safari peut effacer les données d'un site après sept jours d'utilisation du navigateur sans visite. Sur iPhone, une app ajoutée à l'écran d'accueil a en plus son propre stockage, séparé de Safari. Donc :
- après l'achat, l'app guide l'ajout à l'écran d'accueil **avant** de demander le code ;
- elle propose une sauvegarde dans un fichier à la fin de chaque semaine, et le chargement de ce fichier ;
- elle prévient clairement que perdre le téléphone sans sauvegarde, c'est perdre le carnet.

## 8. Sécurité des personnes

« Besoin d'aide ? » est visible sur chaque écran, sauf pendant une vague pour ne pas faire lâcher. La page contient :
- **3114**, en cas d'idées suicidaires ;
- **CSAPA**, consultations d'addictologie gratuites et anonymes, et leur annuaire ;
- **Drogues Info Service**, 0 800 23 13 13 ;
- **Fil Santé Jeunes**, 0 800 235 236 ;
- le service **STOP**, pour les personnes attirées sexuellement par des enfants.

Chaque numéro et chaque horaire est vérifié sur le site officiel avant la mise en ligne. L'app rappelle qu'elle n'est pas un dispositif médical et ne remplace pas un soin.

**Ton :** tutoiement, phrases courtes, jamais de reproche, ni « addict » ni « rechute » dans les boutons.

## 9. Ordre de construction [proposé]

| Phase | Contenu | On passe à la suite quand |
|---|---|---|
| 0. Essai | L'écran de La Vague seul, jetable | Trois minutes d'appui tiennent sur un vrai iPhone et un vrai Android, écran allumé |
| 1. La Vague | Nom et domaine, puis fonction 1, partage, aide, compteurs, en ligne | Testée par 2 ou 3 personnes, puis montrée en vidéo |
| 2. Le carnet | Fonction 2, codes d'essai créés à la main, semaine 1 d'abord, puis les cinq autres | Quelqu'un termine la première semaine sans aide |
| 3. L'achat | Relecture professionnelle, paiement d'essai, envoi des codes, parcours offerts, puis paiement réel | Les conditions de la section 11 sont remplies |

**Repères après les 300 premières vagues** (à ajuster, ce ne sont pas des normes) : au moins 4 vagues lancées sur 10 tenues jusqu'au bout, et au moins 1 vague tenue sur 10 suivie d'un partage. En dessous, on corrige La Vague avant de commencer la phase 2, deux fois au plus. Ensuite, le porteur du projet décide : continuer, changer ou arrêter.

**Nom et domaine avant la phase 1 :** le carnet, l'app installée et les liens partagés sont attachés à l'adresse. En changer après coup ferait perdre des carnets et casserait des partages. L'achat d'un domaine est accepté sur le principe **[décidé]** ; le nom exact et son prix sont validés avant l'achat.

## 10. Comment c'est fait [proposé]

- **App web** installable, HTML, CSS et JavaScript sans build, comme `planif-potager/`.
- **Serveur :** quelques fichiers PHP chez Hostinger, déjà payé : compteurs, création du paiement, réception de la confirmation Stripe, codes. Données dans un petit fichier SQLite rangé hors du dossier public, car la mise en ligne vide ce dossier.
- **Contenu payant :** les séances sont hors du dossier public. Le serveur les envoie contre un code valable, puis elles restent lisibles hors connexion.
- **Dépôt privé :** ce dépôt est public, donc les séances n'y sont **jamais** déposées. Le code de l'app et le contenu vont dans un dépôt privé.
- **Clés Stripe :** sur le serveur seulement, jamais dans un dépôt ni dans une conversation.
- **Évolutivité :** un code porte le nom de son parcours et son origine (achat, offert, lot), et les séances sont des fichiers de contenu. On peut donc ajouter un parcours ou vendre des lots plus tard. Rien d'autre n'est construit d'avance.
- **Coût :** 0 € par mois en plus de l'hébergement ; un nom de domaine par an ; les frais de Stripe sur chaque vente.

- **Pays et langue :** France et français pour commencer, comme les numéros d'aide.

**Laissé au constructeur :** le dessin de la vague, les couleurs, les phrases exactes, le découpage des fichiers, la limite d'essais de codes, la protection contre les robots.

**Avant la phase 1 :** les essais se font sur un sous-domaine gratuit, en `noindex`.

**À vérifier tôt :** l'écran reste-t-il allumé pendant l'appui dans l'app installée sur iPhone (un défaut y a été signalé) ; l'appui long ne déclenche ni loupe ni menu.

## 11. Avant le premier paiement réel

- [ ] Statut d'entreprise, mentions légales, conditions de vente, médiateur de la consommation
- [ ] Compte Stripe ouvert, activité décrite telle qu'elle est et acceptée (à demander dès la phase 1 : un refus changerait la phase 3)
- [ ] 30 séances relues par un professionnel
- [ ] Page de confidentialité relue : l'achat peut révéler une information sur la vie sexuelle
- [ ] Achat, code, remboursement et parcours offert testés de bout en bout

## 12. Hors cadre et suite

Les idées repoussées sont dans `BACKLOG.md`. Rien n'en sort sans accord.

## Sources

- Programme en ligne « Hands-off », essai sur 264 personnes : https://pmc.ncbi.nlm.nih.gov/articles/PMC8987418/
- Fuite de données de Quittr, contestée par son fondateur : https://www.404media.co/viral-quittr-porn-addiction-app-exposed-the-masturbation-habits-of-hundreds-of-thousands-of-users/
- Droit de rétractation : https://www.service-public.gouv.fr/particuliers/vosdroits/f10485
- Écran allumé dans une app installée sur iPhone : https://bugs.webkit.org/show_bug.cgi?id=254545
- Vibrations selon les navigateurs : https://caniuse.com/mdn-api_navigator_vibrate
- Informations sur les addictions : https://sante.gouv.fr/informations-sur-les-addictions-et-les-drogues
