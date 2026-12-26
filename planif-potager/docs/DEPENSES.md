# Mes dépenses (conception validée le 2026-12-26)

Demande de l'utilisateur : « ajouter le calcul des différentes dépenses pour le potager, et amortir sur une certaine période tout ce qui va durer dans le temps ». But : savoir si le potager fait vraiment économiser.

## Ce qui est décidé

- Une carte « Mes dépenses » dans l'onglet Récoltes, année par année, propre à chaque potager.
- L'utilisateur tape ce qu'il a payé : l'app ne propose aucun prix.
- Ce qui s'use dans l'année compte en entier l'année de l'achat. Ce qui dure est divisé en parts égales dès l'année de l'achat, puis ne coûte plus rien. L'app propose une durée, modifiable.
- En face : la valeur des récoltes notées ; si rien n'est noté cette année, l'estimation du plan, et c'est écrit.

## Façons de faire envisagées

1. **Tout calculer depuis les achats** (retenu) : un achat noté une fois se répartit seul sur les années.
2. Saisir un total par an : plus court à faire, mais c'est à l'utilisateur de répartir la serre.
3. Prix moyens proposés d'après le plan : plus rapide, moins juste ; écarté par l'utilisateur.

## Choix de réalisation

- `depenses.js` ; données dans `S.depenses = [{ id, t (type), p (prix en €), d (date), n? (nom), a? (années) }]`, relues par `nettoyerDepenses`. Champ absent = aucune dépense : pas de migration.
- Calcul en centimes ; les centimes qui ne se divisent pas vont aux premières années, donc la somme des parts redonne le prix exact.
- « Effacer tout le plan » garde les dépenses, comme le carnet. Une copie ou un nouveau potager part sans dépenses.
- Les durées proposées sont des ordres de grandeur, pas des données sourcées.

## Hors cadre

Prix proposés, revente, tickets en photo, export comptable, partage d'un même outil entre deux potagers.
