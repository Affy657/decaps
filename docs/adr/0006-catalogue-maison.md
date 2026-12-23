# 0006 Un catalogue à nous, Open Food Facts seulement pour les tests

- Statut : Acceptée
- Date : 2026-12-23

## Contexte

Open Food Facts connaît beaucoup de bières, mais ses fiches sont inégales, et s'en servir en production oblige à le citer et à partager la base aux mêmes conditions.

## Décision

Les fiches et les photos de production sont faites par nous. Les données d'Open Food Facts restent sur le poste et dans les tests, et le chargement refuse de les envoyer en production.

## Alternatives écartées

- **Open Food Facts en production** : plus de bières tout de suite, mais des erreurs, des photos inégales et une licence à suivre.
- **Une détection automatique des photos derrière l'appli** : les photos se préparent par salves dans nos sessions, avec un œil humain.

## Conséquences

- Le catalogue part presque vide : ajouter une bière inconnue est aussi important que scanner.
- Le catalogue tiré d'Open Food Facts est sorti du dépôt et de son historique le 24/12/2026. `catalogue/` ne contient que des bières inventées, avec des codes internes qui ne désignent aucun vrai produit.
