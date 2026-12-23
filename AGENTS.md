# AGENTS.md

Règles du dépôt. **C'est la source unique** : `CLAUDE.md` ne fait que pointer ici.

## Langue

- **En anglais** : code, identifiants, noms de fichiers, noms de tests, commits.
- **En français** : textes de l'interface, tous dans `apps/web/src/shared/i18n/fr.ts`, et documentation.
- **Typographie** : pas de tiret cadratin, de tiret demi-cadratin en ponctuation, de point médian, ni de flèche pour dire « vers ».

## Style de code

- **Aucun commentaire dans le code.** Les noms portent l'intention. Exception : directives fonctionnelles (`@ts-expect-error`, `oxlint-disable-*`).
- Commits au format Conventional Commits, `type(scope): subject`, à l'impératif. Le corps dit pourquoi.
- Pas de `any`, pas d'assertion non nulle, exports nommés uniquement.

## Workflow

- **Le test est écrit avant le code**, pour une fonctionnalité comme pour un correctif.
- **`pnpm run verify:local` passe avant tout push.** Le hook `pre-push` et la CI jouent la même vérification. Ne jamais contourner le hook.
- On pousse sur `master`. Pousser ne déploie rien.
- **Un changement visible ajoute sa ligne** sous `## [Non publié]` de `CHANGELOG.md`, en français et sans jargon, sous `Ajouté`, `Modifié`, `Corrigé` ou `Retiré`.
- **Publier une version** : `pnpm run release`, commit `chore(release): X.Y.Z`, push, puis `pnpm run release:publish` quand la CI est verte. Ne jamais créer un tag à la main.

## Front

Trois couches dans `apps/web/src`, avec des frontières vérifiées par `check:architecture` :

| Couche | Rôle | Peut importer |
|---|---|---|
| `app` | routes, pages générales, assemblage | tout |
| `features` | une fonctionnalité du produit | `shared`, et les features de `FEATURE_EDGES` |
| `shared` | composants, domaine, API, textes | `shared` |

- Une nouvelle dépendance entre features se déclare dans `FEATURE_EDGES` (`scripts/architecture-rules.mjs`).
- **Avant d'écrire un composant, chercher dans `shared/components`.** Réutiliser, puis ajouter une variante, et seulement ensuite créer.
- Toutes les primitives sont visibles sur `/design`, en clair et en sombre, en développement.
- Une valeur métier passe par son type : `Gtin`, `Rating`, `BeerColor`, `Container`.

## Design

- **Aucune valeur en dur dans les CSS modules** : tout passe par `apps/web/src/styles/tokens.css`. 1 px et 2 px restent des traits.
- **Deux niveaux de couleurs** : les primitives `--p-*` ne sortent jamais de `tokens.css`, les modules utilisent les rôles (`--color-*`).
- Le thème suit le téléphone. Chaque rôle se déclare une fois avec `light-dark()`.
- Toute cible tactile fait au moins `--tap-target-min`.
- Un `:hover` vit dans `@media (hover: hover)`.
- Un champ de saisie garde `--font-size-input`, sinon Safari zoome.

## API

Quatre projets dans `apps/api/src`, et les références entre projets imposent le sens des dépendances :

| Projet | Rôle | Dépend de |
|---|---|---|
| `Decaps.Domain` | entités et valeurs | rien |
| `Decaps.Application` | cas d'usage et ports | `Domain` |
| `Decaps.Infrastructure` | EF Core, Postgres, adaptateurs | `Application` |
| `Decaps.Api` | routes HTTP, assemblage | `Application`, `Infrastructure` |

- Une route ne contient pas de règle métier : elle traduit HTTP vers un cas d'usage.
- Les erreurs sortent en `ProblemDetails`.
- Un changement de schéma passe par une migration EF Core.
- `Decaps.Seed` synchronise le catalogue : il valide tout, puis applique les différences en une seule sauvegarde. Il ne supprime jamais une bière, car les données des membres y font référence.
- Les paquets se versionnent dans `Directory.Packages.props`.

## Contrat

`dotnet build` écrit `contracts/decaps-api.json`, et `pnpm run openapi:types` en génère les types du front dans `apps/web/src/shared/api/generated`. On ne modifie jamais ces fichiers à la main. La vérification échoue s'ils ont dérivé.

## Portes de qualité

`pnpm run verify:local` enchaîne : règles d'architecture, formatage, lint, types, tests web avec seuils de couverture, build, formatage et build de l'API, contrat, tests de l'API sur un vrai Postgres, image Docker de l'API, tests navigateur sur Chromium et WebKit, en développement et sur le build final. Docker est requis.

Le lint et les types couvrent aussi `e2e`, `scripts` et `playwright.config.ts`.

## Documents

- **[Reprendre le projet](docs/REPRISE.md)** : où on en est et par où continuer.
- [Plan du produit](docs/PLAN.md), dont le [socle](docs/PLAN.md#12-le-socle).
- [Architecture](docs/ARCHITECTURE.md), [décisions](docs/adr/README.md) et [plan de développement](docs/PLAN-DEV.md).
- [Direction artistique et maquette](docs/DA.md), [vocabulaire de l'interface](docs/VOCABULAIRE.md), [backlog](docs/BACKLOG.md).
