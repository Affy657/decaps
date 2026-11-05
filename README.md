# Décaps'

Une PWA entre potes : tu scannes le code-barres d'une bière, elle rejoint ta collection, tu la notes, et tu te compares aux gens que tu suis.

## Prérequis

Node 24 ou plus, pnpm 10, le SDK .NET 10, Docker.

## Démarrer

```bash
pnpm install
```

```bash
docker compose up -d
```

```bash
dotnet run --project apps/api/src/Decaps.Seed
```

```bash
pnpm run dev:api
```

```bash
pnpm run dev:web
```

- Appli : <https://localhost:5183>, aussi accessible depuis un téléphone sur le même Wi-Fi.
- Composants : <https://localhost:5183/design>.
- API : <http://localhost:5080>, contrat sur `/openapi/v1.json`.

## Vérifier

```bash
pnpm run verify:local
```

Les règles du dépôt sont dans [AGENTS.md](AGENTS.md), et le produit dans [docs/PLAN.md](docs/PLAN.md).
