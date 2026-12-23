# 0017 Toute l'infrastructure en Terraform

- Statut : Acceptée
- Date : 2026-12-24

## Contexte

Une infrastructure cliquée à la main ne se relit pas, ne se refait pas, et personne ne sait qui a changé quoi.

## Décision

Un projet Google Cloud à part, séparé de Movie Picker, décrit dans `infra/terraform`.

| Module | Contenu |
|---|---|
| `cloud-run-api` | le service de l'API, ses limites, son compte |
| `web-hosting` | le site Firebase Hosting |
| `photos` | l'espace public des photos, l'espace privé des originaux |
| `secrets` | les emplacements des secrets, jamais leurs valeurs |
| `artifact-registry` | les images Docker et leur durée de vie |
| `github-identity` | la connexion de GitHub sans clé, avec un compte par usage |
| `monitoring` | disponibilité, erreurs, budget |

- **Terraform décrit la forme, le pipeline livre la version.** Le numéro de version en ligne n'est jamais dans Terraform.
- **On lit le plan avant d'appliquer**, et on applique par un bouton.
- **L'état** est dans un espace privé, avec historique.
- **À la main, une seule fois** : le projet Google Cloud, la base Neon et les valeurs des secrets.

## Alternatives écartées

- **Des scripts `gcloud`** : ils créent, mais ne disent pas ce qui a dérivé.
- **Pulumi en C#** : séduisant, mais Adrien pratique Terraform et les modules de Movie Picker existent.
- **Neon dans Terraform** : le fournisseur n'est pas maintenu par HashiCorp, pour une seule base qui ne bouge pas.

## Conséquences

- Les modules de Movie Picker se reprennent en les simplifiant.
- Un seul environnement, la production. Un second se crée avec les mêmes modules s'il devient utile.
- Arrive à l'étape 3 : avant, il n'y a rien à héberger.
