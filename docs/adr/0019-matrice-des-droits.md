# 0019 Une matrice des droits rejouée par les tests

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

La plupart des failles d'une appli de ce type sont une route qui répond à la mauvaise personne : la collection d'un autre, une page d'admin, un profil bloqué.

## Décision

`docs/access-matrix.md` dit, route par route, ce que peut faire chacun : visiteur, membre, auteur de la donnée, admin. Un test lit ce tableau et rejoue chaque case contre la vraie API.

- Une route absente du tableau fait échouer la CI.
- La ligne s'écrit **avant** la route, avec la règle voulue.
- Un non-admin reçoit 404 sur les pages d'admin : elles ne se devinent pas.

## Alternatives écartées

- **Vérifier à la relecture** : un oubli ne se voit pas.
- **Tester chaque droit à la main dans chaque test de route** : les cas manquants ne se voient pas non plus.

## Conséquences

- Repris de Movie Picker, où il existe déjà.
- Coûte une ligne par route si on commence tout de suite, un gros rattrapage sinon.
