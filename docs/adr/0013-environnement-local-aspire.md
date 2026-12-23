# 0013 Un poste qui démarre en une commande, avec Aspire

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Lancer le projet demande trois gestes : la base, l'API, le front. Avec plusieurs sessions Claude en parallèle, les ports se marchent dessus.

## Décision

Un projet Aspire décrit la base, l'API, le front et une fausse boîte aux lettres. `pnpm dev` lance tout, avec un tableau de bord des journaux et des requêtes. **Aucun secret n'est nécessaire** : les codes de connexion arrivent dans la fausse boîte aux lettres, et les photos dans un dossier local.

## Alternatives écartées

- **Docker Compose pour tout** : il faudrait des images de développement et perdre le débogueur.
- **Rester à trois commandes** : simple, mais chaque session doit savoir quoi lancer et dans quel ordre.
- **Aspire jusqu'au déploiement** : Terraform s'en charge déjà.

## Conséquences

- Même choix que Movie Picker, donc rien de nouveau à apprendre.
- Aspire sait lancer plusieurs copies avec `--isolated`, chacune dans son dossier. À essayer avec nos sessions.
- Les tests gardent leur propre base jetable.
