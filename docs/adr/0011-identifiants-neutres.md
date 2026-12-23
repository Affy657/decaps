# 0011 Un identifiant neutre pour chaque bière

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Une bière est aujourd'hui repérée par son nom, comme `1664-blanc`. Si le nom est corrigé ou si deux fiches fusionnent, l'identifiant ment, et tout ce qui pointe dessus est à reprendre.

## Décision

Chaque bière reçoit un identifiant sans signification (UUID version 7), qui ne change jamais. Une fiche fusionnée laisse une redirection vers celle qui la remplace.

## Alternatives écartées

- **Garder le nom** : lisible, mais faux à la première correction.
- **Un simple numéro** : il laisse deviner la taille du catalogue, et deux bases ne peuvent plus se mélanger.

## Conséquences

- À faire maintenant : le catalogue de production n'existe pas encore, donc le changement est gratuit.
- Les fichiers de test gardent leur nom lisible, converti au chargement.
