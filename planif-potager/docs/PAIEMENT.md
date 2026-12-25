# Paiement annuel : plan (étape 2, rien n'est construit)

Décisions de l'utilisateur (2026-12-25) : l'app devient payante pour tous, paiement sur le web (pas dans l'App Store ni Google Play), abonnement annuel, satisfait ou remboursé 30 jours, sans essai gratuit. Tant que le paiement n'existe pas, l'app reste ouverte et gratuite. **Aucun prix n'est affiché avant l'accord de l'utilisateur** (19 €/an est un prix de travail, non confirmé).

## Ce que l'utilisateur fait lui-même

1. Choisir le prestataire de paiement (voir plus bas) et y créer le compte à son nom : identité, SIRET, IBAN, adresse. Personne d'autre ne saisit ces informations.
2. Choisir et acheter le nom de domaine (le paiement et les e-mails partiront de cette adresse).
3. Créer une boîte e-mail Hostinger sur ce domaine (ex. `bonjour@…`) pour les codes de connexion, confirmations et rappels.
4. Faire valider les documents légaux, rédigés dans l'autre session : mentions légales, conditions générales de vente, « Vos données ».
5. Confirmer le prix.

## Prestataire

Deux familles, sans rien installer sur l'hébergement :

- **Prestataire classique** (Stripe, Mollie…) : page de paiement hébergée chez lui, abonnements, remboursements, portail client. L'utilisateur reste le vendeur : il déclare la TVA lui-même.
- **Revendeur** (Paddle, Lemon Squeezy…) : il vend à la place de l'utilisateur, encaisse et reverse la TVA de chaque pays, fait les factures. Plus cher par vente, beaucoup moins de démarches.

Recommandation : un revendeur tant que les ventes sont petites, pour ne pas gérer la TVA à la main. À trancher par l'utilisateur.

## Parcours prévu dans l'app

- Le compte (déjà construit, `compte.js`) devient la clé : l'abonnement est rattaché à l'adresse e-mail du compte.
- « S'abonner » ouvre la page de paiement du prestataire, avec l'e-mail prérempli. Au retour, l'app relit l'état du compte.
- `abonnement.php` (nouveau) reçoit les notifications signées du prestataire (paiement, renouvellement, remboursement, résiliation) et note dans le fichier du compte : actif jusqu'au …, date du premier achat. La clé de signature est rangée hors de `public_html`, jamais dans le dépôt.
- Sans abonnement actif, une fois le paiement en service : l'app reste lisible (on ne perd jamais l'accès à ses données, l'export reste possible), les modifications demandent l'abonnement. Règle exacte à valider.

## Obligations à couvrir (vente en ligne à des particuliers)

- **Bouton « Résilier votre contrat »** dans les Réglages, accessible, gratuit, en deux étapes au plus, puis **confirmation par e-mail** avec la date de fin.
- **Bouton « Me rétracter »** pendant le délai légal de 14 jours, gratuit, avec confirmation par e-mail. Si la personne utilise l'app tout de suite, recueillir avant le paiement son accord exprès pour commencer pendant le délai (case à cocher, texte gardé avec la date).
- **Satisfait ou remboursé 30 jours** après le premier achat : remboursement complet sur simple demande (bouton dans les Réglages, traité chez le prestataire).
- **Rappel par e-mail avant chaque renouvellement annuel**, envoyé entre trois mois et un mois avant l'échéance, avec le prix, la date et le lien pour résilier. À faire par une tâche planifiée Hostinger (cron) qui lit les comptes une fois par jour.
- **Factures** : faites par le prestataire, et retrouvables depuis les Réglages (lien vers son portail client).
- **Liens** dans l'app et sur la page de paiement : « Mentions légales », « Conditions », « Vos données ». Déjà prévus dans les Réglages (`#liensLegaux` dans `index.html`, à afficher quand les pages existent : `mentions-legales.html`, `conditions.html`, `vos-donnees.html`).
- Prix TTC affiché avant le paiement, durée, renouvellement automatique dit clairement.

## Ordre de construction (quand l'utilisateur aura fait sa part)

1. Pages légales en ligne et liens visibles.
2. Boîte e-mail du domaine branchée sur `compte.php` (`config-compte.php`, hors de `public_html`).
3. Paiement en mode test du prestataire : s'abonner, rembourser, résilier, se rétracter.
4. Rappel de renouvellement (cron), e-mails de confirmation.
5. Passage en mode réel, avec l'accord de l'utilisateur.
