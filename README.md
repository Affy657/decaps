# Décaps'

Une PWA entre amis : tu scannes le code-barres d'une bière, elle rejoint ta collection, tu la notes, et tu te compares aux gens que tu suis.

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

- Appli : <http://localhost:5183>.
- Composants : <http://localhost:5183/design>.
- API : <http://localhost:5080>, contrat sur `/openapi/v1.json`.

La commande `Decaps.Seed` charge les bières inventées du dossier `catalogue`. Elle se relance sans risque : elle met le catalogue à jour et ne supprime aucune bière. Un autre dossier se donne en argument.

## Tester sur un téléphone

La caméra demande HTTPS dès qu'on sort de `localhost`.

```bash
pnpm run dev:phone
```

Ouvre l'adresse `Network` affichée, sur le même Wi-Fi, et accepte le certificat local.

## Vérifier

Les contrôles rapides, joués aussi avant chaque push :

```bash
pnpm run verify:quick
```

Tout, comme la CI :

```bash
pnpm run verify:local
```

Les règles du dépôt sont dans [AGENTS.md](AGENTS.md), et le produit dans [docs/PLAN.md](docs/PLAN.md).
