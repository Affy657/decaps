# Décisions d'architecture

Un fichier par décision qui structure Décaps' : pourquoi elle s'est posée, ce qui est choisi, ce qui est écarté, et ce que le choix coûte.

**Une décision qui change ne se réécrit pas.** Un nouveau fichier la remplace, et l'ancien passe au statut « Remplacée par ». Les choix de produit restent dans [PLAN.md](../PLAN.md).

| N° | Décision | Statut |
|---|---|---|
| [0001](0001-pwa-plutot-qu-appli-native.md) | Une PWA plutôt qu'une appli native | Acceptée |
| [0002](0002-api-dotnet-hexagonale.md) | Une API .NET 10 hexagonale, un projet par couche | Acceptée |
| [0003](0003-postgres-sur-neon.md) | Postgres sur Neon | Acceptée |
| [0004](0004-cloud-run-et-firebase-hosting.md) | Cloud Run et Firebase Hosting, sur la même adresse | Acceptée |
| [0005](0005-contrat-openapi-genere.md) | Un contrat OpenAPI généré, jamais écrit à la main | Acceptée |
| [0006](0006-catalogue-maison.md) | Un catalogue à nous, Open Food Facts seulement pour les tests | Acceptée |
| [0007](0007-pas-d-ia-dans-l-appli.md) | Pas d'IA dans l'appli | Acceptée |
| [0008](0008-connexion-geree-par-l-api.md) | Google ou un code par email, avec une session gérée par l'API | Acceptée |
| [0009](0009-plusieurs-langues-des-le-depart.md) | Plusieurs langues dès le départ | Acceptée |
| [0010](0010-design-system-dans-le-code.md) | Un design system dans le code, sans Storybook | Acceptée |
| [0011](0011-identifiants-neutres.md) | Un identifiant neutre pour chaque bière | Acceptée |
| [0012](0012-compteurs-calcules.md) | L'XP, le niveau et le classement calculés à la lecture | Acceptée |
| [0013](0013-environnement-local-aspire.md) | Un poste qui démarre en une commande, avec Aspire | Acceptée |
| [0014](0014-projet-claude-code.md) | Un projet Claude, avec les règles dans le dépôt | Acceptée |
| [0015](0015-regles-de-code-verifiees.md) | Des règles de code vérifiées par les outils | Acceptée |
| [0016](0016-ci-cd-github-actions.md) | Une CI complète, et un déploiement par bouton | Acceptée |
| [0017](0017-infrastructure-en-terraform.md) | Toute l'infrastructure en Terraform | Acceptée |
| [0018](0018-versions-numerotees.md) | Un numéro pour chaque version, dès le début | Acceptée |
| [0019](0019-matrice-des-droits.md) | Une matrice des droits rejouée par les tests | Acceptée |

## Format

```markdown
# NNNN Titre

- Statut : Proposée, Acceptée, ou Remplacée par [NNNN](NNNN-titre.md)
- Date : AAAA-MM-JJ

## Contexte
## Décision
## Alternatives écartées
## Conséquences
```
