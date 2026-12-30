# Offres payantes : brouillons

Deux pages **pas en ligne** (ce dossier n'est pas envoyé par `deploy-hostinger.mjs`). Elles reprennent le style de `mister-potager/`.

- `pass.html` : pass d'un an à 29 €, un seul paiement, sans renouvellement automatique (idée de l'utilisateur, 2026-12-30).
- `ecoles.html` : pass collectif pour écoles, jardins partagés et communes. **79 € par lieu est une proposition**, pas encore validée.
- `demo/` : démo pour les écoles (en classe, l'enseignant, les parents, la pancarte), potager de septembre à juin, bacs vides l'été. L'espace parents et l'écran de l'enseignant ne sont pas construits dans l'application.
- `img/ciel-terrain.webp` : recadrage de `mister-potager/img/ciel-photo.webp` sur le terrain (mention « Photo aérienne : IGN » obligatoire).
- `img/` : pages de vrais dossiers fabriqués par l'application (potager d'exemple, et un jardin d'école créé pour la page).

## Lancement : un an offert aux 100 premiers

Demandé par l'utilisateur le 2026-12-30, nombre choisi par Claude. Fin au plus tard le 28 février 2027 au soir (validé par l'utilisateur), pour vendre le pass à 29 € dès le 1er mars. Sans carte bancaire. Les comptes gratuits déjà créés sont à compter dans les 100 (à confirmer).

- À construire : un vrai compteur côté serveur. Ne jamais afficher de « places restantes » inventées.
- À la 100e inscription, ou le 1er mars 2027, `pass.html` repasse au prix de 29 € avec la règle de remboursement : reprendre la version précédente dans l'historique Git (« Page du pass : remboursé 30 jours… »).

## Repères de prix (relevés le 2026-12-30)

- GrowVeg, planificateur britannique : 1 an sans renouvellement 35 £, ou 25 £ avec renouvellement ; à partir de 10 comptes, 23,80 £ par compte.
- Almanac, même éditeur, États-Unis : 50 $ sans renouvellement, 35 $ avec.
- GIY, Irlande : adhésion pour les écoles affichée à 150 € par an, avec plan et formations (disponibilité incertaine).

## À trancher ou à construire avant la mise en ligne

1. Prix validés. Choix du 2026-12-30 : tout payant. On voit son jardin, le plan proposé et la 3D, puis on paie pour garder, modifier et suivre. L'application est encore gratuite : cette limite est à construire, et le sort des comptes déjà créés à décider.
2. Après un an : la page promet que le plan reste consultable. À construire.
3. Prestataire de paiement, conditions de vente, droit de rétractation (voir `../PAIEMENT.md`). Sans renouvellement, le rappel annuel et le bouton de résiliation prévus là-bas sont à revoir.
4. Règle de remboursement choisie par l'utilisateur le 2026-12-30 : 30 jours, tant que le dossier complet n'a pas été téléchargé. À construire : aperçu du dossier (première page nette, les autres floutées), avertissement avec case à cocher, date du téléchargement gardée. À faire valider avec les conditions de vente : le délai légal de 14 jours et la renonciation pour un contenu numérique, car le pass mélange un document et un service d'un an.
5. Une facture à une commune ou à une école publique passe par Chorus Pro : à vérifier avant la première vente.
6. Pas de modification à plusieurs en même temps : la page des écoles le dit. Ne pas promettre le contraire.
