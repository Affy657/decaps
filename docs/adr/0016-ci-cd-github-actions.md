# 0016 Une CI complète, et un déploiement par bouton

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Une seule vérification existe aujourd'hui, en un seul bloc de 4 à 5 minutes. Movie Picker montre où elle mène : une douzaine de workflows, dont un déploiement de plus de 1 000 lignes. On reprend ses leçons, pas son volume.

## Décision

**À chaque push et chaque pull request**, en parallèle :

| Groupe | Vérifie |
|---|---|
| Règles | architecture, formatage, lint, types, code mort, duplication |
| Tests web | composants et logique, avec un plancher de couverture |
| Tests API | domaine, cas d'usage, routes sur un vrai Postgres, matrice des droits |
| Contrat | types à jour, et rien de retiré par rapport à la version en ligne |
| Navigateur | Chromium et WebKit, accessibilité, captures de `/design`, poids de l'appli |
| Sécurité | secrets oubliés, paquets vulnérables, image Docker, workflows |
| Infrastructure | formatage, validité et réglages dangereux de Terraform |

**Régulièrement**

| Quand | Quoi |
|---|---|
| Chaque nuit | Sauvegarde de la base, puis restauration d'essai |
| Chaque semaine | Tests de mutation, analyse de ce qui est en ligne, écart entre Terraform et la réalité |
| Chaque mois | Mises à jour groupées de Dependabot, jamais une version de moins de 7 jours |

**Par bouton** : déployer une version, revenir à une version, appliquer Terraform.

- **Les mêmes commandes** sur le poste et en CI.
- **Avant un push, seulement les contrôles rapides**, en moins d'une minute. La CI joue tout, et un déploiement exige qu'elle soit verte.
- **Objectif : moins de 10 minutes** par push.
- **Chaque action est épinglée** sur une empreinte exacte, et GitHub se connecte à Google Cloud sans clé.

## Alternatives écartées

- **Garder toute la vérification dans le hook** : elle prend déjà 4 à 5 minutes en CI et va grossir, et on finirait par vouloir le contourner.
- **Déployer à chaque push** : tu veux choisir le moment.
- **Copier tout Movie Picker** : signature des images, inventaire des paquets, OpenSSF Scorecard, scan ZAP, recette permanente. Utile sur un gros projet public, trop lourd ici. Chaque pièce peut s'ajouter plus tard.

## Conséquences

- La règle actuelle « `verify:local` passe avant tout push » change : elle devient « la CI est la porte ».
- Le dépôt deviendra public. D'ici là : 2 000 minutes gratuites par mois, et pas de CodeQL. SonarQube Cloud est gratuit dans les deux cas à cette taille.
- Les contrôles arrivent à l'étape 1, le déploiement à l'étape 3.
