# 0002 Une API .NET 10 hexagonale, un projet par couche

- Statut : Acceptée
- Date : 2026-11-06, précisée le 2026-12-24

## Contexte

Les règles d'XP, de fusion et de vérification doivent rester justes pendant des années, et se tester sans base ni réseau. Adrien est développeur .NET.

## Décision

**Une architecture hexagonale.** Le métier est au centre et ne connaît ni la base, ni le web. Il déclare des **ports**, et le reste s'y branche par des **adaptateurs**.

| Projet | Rôle dans l'hexagone | Peut utiliser |
|---|---|---|
| `Decaps.Domain` | Le cœur : bières, collection, XP, codes, avec leurs règles | rien, aucun paquet |
| `Decaps.Application` | Les cas d'usage, et les ports qu'ils demandent | `Domain` |
| `Decaps.Infrastructure` | Les adaptateurs sortants : Postgres, photos, emails, Google | `Application` |
| `Decaps.Api` | L'adaptateur entrant : HTTP, et l'assemblage | `Application`, `Infrastructure` |

- **Une dépendance interdite ne compile pas.** Ce que le compilateur ne voit pas est tenu par des tests d'architecture : une route ne nomme jamais EF Core, et les deux projets du centre n'ajoutent pas de paquet technique.
- **Un cas d'usage par classe**, appelé directement par la route, avec une seule méthode `ExecuteAsync`.
- **Un port décrit un besoin** (`IBeerCatalog`), jamais une table. Pas de `IRepository<T>` générique.
- **Écrire passe par le domaine. Lire peut aller droit au but** : la collection, le classement et l'actualité sont des requêtes dédiées, derrière un port.
- **Dans chaque projet, un dossier par sujet** : `Beers`, `Collections`, `Members`, `Friends`, `Moderation`, `Accounts`.

## Alternatives écartées

- **MediatR ou un médiateur maison** : une indirection de plus entre la route et le code. Même choix que Movie Picker.
- **Un seul projet rangé en dossiers** : les frontières reposeraient sur la discipline. Movie Picker en est revenu le 22/12/2026.
- **Des microservices** : une seule équipe, une seule base, aucun besoin.
- **Supabase ou Firebase pour tout le serveur** : plus rapide au départ, mais les règles seraient dispersées.
- **Tout en TypeScript** : moins d'attente au réveil, mais il faudrait jeter le socle.
- **.NET 11** : son support finit le même jour que celui de .NET 10, le 14/11/2028.

## Conséquences

- Le socle a déjà cette forme. Il manque les tests d'architecture.
- Un cas d'usage se teste avec des doublures de ses ports, sans base ni requête HTTP.
- Le serveur s'endort quand personne ne l'utilise. L'appli le réveille dès son ouverture.
