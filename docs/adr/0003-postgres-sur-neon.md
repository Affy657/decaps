# 0003 Postgres sur Neon

- Statut : Acceptée
- Date : 2026-11-05

## Contexte

Les données sont très liées entre elles : bières, codes, collections, abonnements. Le budget est proche de zéro.

## Décision

Postgres avec EF Core. En production sur Neon, région Francfort. Sur le poste et dans les tests, le même Postgres 18 dans Docker.

## Alternatives écartées

- **MongoDB**, comme Movie Picker : les fusions de fiches et le classement sont plus simples avec des tables liées.
- **Cloud SQL** : pas d'offre gratuite durable.

## Conséquences

- 100 heures de calcul gratuites par mois : `/health` ne touche jamais la base, sinon elle ne dort plus.
- Le retour en arrière gratuit est de 6 heures, d'où une sauvegarde chaque nuit.
