# 0007 Pas d'IA dans l'appli

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Claude Haiku reconnaît bien les étiquettes : 136 bonnes réponses sur 141. Mais chaque nouvelle fiche est de toute façon vérifiée par nous.

## Décision

Devant une bière inconnue, le membre donne une photo, un nom et un format. Le reste est complété dans nos sessions avec Claude.

## Alternatives écartées

- **Lire l'étiquette dans l'appli** : une clé, une facture, un quota et quatre écrans de plus, pour éviter de taper un nom.

## Conséquences

- Le membre tape un peu plus. L'appli propose les bières connues pendant qu'il écrit.
- L'essai reste dans `tools/VisionTest` si la saisie devient pénible.
