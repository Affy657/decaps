# 0018 Un numéro pour chaque version, dès le début

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Adrien veut suivre ce qui change, garder un historique et revenir en arrière facilement. Aujourd'hui, rien n'est numéroté.

## Décision

**Chaque livraison porte un numéro `MAJEURE.MINEURE.CORRECTIF`.**

| Numéro | Quand |
|---|---|
| `0.1.0` | Le socle actuel, tout de suite |
| `0.2.0`, `0.3.0`... | Chaque nouveauté |
| `0.2.1` | Une correction |
| `1.0.0` | Le jour où la bêta ouvre à tes amis |

**Pour chaque version**

- un seul commit de `master`, dont la CI est verte ;
- un **tag Git** et une **release GitHub** ;
- une entrée dans `CHANGELOG.md`, en français et sans jargon ;
- une image Docker et un build du front, gardés avec ce numéro.

**Un seul numéro pour le front et l'API.** Il s'affiche dans les réglages, dans la réponse de `/health` et dans chaque erreur remontée.

**Déployer, c'est choisir un numéro. Revenir en arrière aussi** : même bouton, numéro précédent, sans rien reconstruire.

`pnpm run release` calcule le numéro et date le journal. `pnpm run release:publish` crée le tag et la release, seulement si la CI est verte.

## Alternatives écartées

- **Un numéro par date** : il ne dit pas si c'est une nouveauté ou une correction.
- **Un journal généré depuis les commits** : il serait en anglais et technique. Une ligne écrite à la main suffit.
- **Un numéro pour le front et un pour l'API** : deux historiques à recouper.
- **Numéroter seulement en production** : on perdrait l'historique des premières étapes.

## Conséquences

- **La base ne revient pas en arrière.** Une migration ajoute d'abord, et ne retire que dans une version suivante. La version d'avant marche donc toujours.
- Le front revient en arrière avant l'API, pour ne jamais appeler une route qui n'existe plus.
- L'API de la version N sert le front de la version N-1, qui reste installé quelque temps sur les téléphones.
- Le script de Movie Picker sert de modèle, en plus court.
