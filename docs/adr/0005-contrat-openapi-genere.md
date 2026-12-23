# 0005 Un contrat OpenAPI généré, jamais écrit à la main

- Statut : Acceptée
- Date : 2026-11-06

## Contexte

Le front et l'API sont dans deux langages. Deux descriptions des mêmes données finissent par se contredire.

## Décision

L'API publie `contracts/decaps-api.json` à la compilation, et les types TypeScript en sont générés. La vérification échoue s'ils ont dérivé.

## Alternatives écartées

- **Types recopiés à la main** : faux à la première modification oubliée.
- **GraphQL** : une couche de plus, sans besoin réel.

## Conséquences

- Une ancienne version du front reste installée quelque temps : l'API ajoute des champs, elle n'en retire pas d'un coup.
