# Reprendre le projet

> Écrit le 24/12/2026 pour la conversation qui prend la suite. À supprimer quand l'étape 1 est finie : tout ce qui dure est dans les autres documents.

## Où on en est

- **L'étude est finie.** Le produit, la maquette, l'architecture et 19 décisions sont validés.
- **L'étape 0 est finie** : dépôt rangé, mises à jour intégrées, version `0.1.0`.
- **La suite est l'étape 1**, le [socle technique](PLAN-DEV.md#étape-1--le-socle-technique). Rien n'en est commencé.

**À lire, dans cet ordre** : [AGENTS.md](../AGENTS.md), [PLAN-DEV.md](PLAN-DEV.md), [les décisions](adr/README.md), puis [ARCHITECTURE.md](ARCHITECTURE.md). [PLAN.md](PLAN.md) et [DA.md](DA.md) servent dès qu'on touche au produit ou à un écran.

## L'étape 1, avec ce que je sais du code

L'ordre est un conseil. Chaque ligne se livre seule.

| Chantier | Ce qu'il faut savoir |
|---|---|
| Règles de code | `oxlint` tourne sans les types : ajouter `oxlint-tsgolint`. `SonarAnalyzer.CSharp`, Knip et jscpd ne sont pas installés. L'hexagone existe, sans test d'architecture. |
| CI | Un seul job, `verify`, 4 à 5 minutes. SonarCloud analyse déjà chaque pull request tout seul. L'installation des navigateurs a déjà dépassé son temps une fois. |
| Hook | `pre-push` rejoue tout, environ 3 minutes sur le PC. Il devient rapide quand la CI couvre tout. Mettre à jour `AGENTS.md` en même temps. |
| Langues | `fr.ts` est importé directement par 6 fichiers. `Beer.Style` est un texte français. Les erreurs de l'API n'ont pas encore de code stable. |
| Identifiants | `Beer.Id` est un nom, comme `1664-blanc`. |
| Champs à retirer | `LabelColor` et `CapColor`, qui servaient aux bières dessinées. |
| Vocabulaire | `shared/domain/player.ts` devient `member`. « Potes » reste dans un texte de la page `/design`. |
| Données de test | `catalogue/` contient 8 bières inventées, lues par défaut par `Decaps.Seed`. Reste à retirer `tools/CatalogImport` et `tools/catalog-clean`, qui servaient à Open Food Facts. |
| Lancement | Reprendre l'AppHost Aspire de Movie Picker en plus simple. Essayer `--isolated` avec deux copies du dépôt. |

## Ce qui attend Adrien

1. **Choisir comment rendre le dépôt public.** L'historique de `master` est propre depuis le 24/12/2026 : ni email personnel, ni catalogue d'Open Food Facts. Mais les anciens commits restent lisibles par les anciennes pull requests, dans des références `refs/pull` [en lecture seule](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). **Ne pas rendre ce dépôt public tel quel** : pousser l'historique propre dans un dépôt neuf, et garder l'ancien privé.
2. **Valider la liste des styles de bière.** Il y en a 24 aujourd'hui, dont des couleurs. Lui proposer une liste courte.
3. **Prendre une dizaine de bières en photo**, quand il veut.

À ne pas relancer : le nom de domaine, à régler avant l'étape 6, et l'essai sur iPhone, juste avant la bêta.

## L'environnement en ligne

Relevé dans la documentation de Claude le 24/12/2026. **Rien n'a été essayé.**

- Déjà là : Docker, Node 22 et 24 avec pnpm, `git` et `gh`. **Le SDK .NET 10 est à installer** par le script de démarrage, et le projet demande Node 24.
- À autoriser dans le réseau : `cdn.playwright.dev`, pour les navigateurs de test.
- `.claude/settings.json` n'y est pas lu, `AGENTS.md` et `.claude/rules` le sont.
- Un travail non commité peut être perdu entre deux échanges : commiter et pousser sa branche souvent.
- **Aucun secret** dans les variables, le script ou les instructions. Le projet n'en a besoin d'aucun pour tourner.

**Premier essai à faire** : `pnpm install`, puis `pnpm run verify:local`. S'il passe, l'environnement est bon.

## Ce qui n'existe que sur le PC d'Adrien

Le dossier `data/`, ignoré par Git. Une conversation en ligne ne le voit pas.

| Dossier | Contenu |
|---|---|
| `data/essai-photos-2026-12-23` | L'essai des 21 photos détourées, dont Adrien a validé le rendu, et ses scripts |
| `data/essai-lecteur-2026-12-24` | Les scripts qui ont comparé les lecteurs de code-barres |
| `data/catalogue` | Les 604 bières tirées d'Open Food Facts, pour essayer en local avec `dotnet run --project apps/api/src/Decaps.Seed -- data/catalogue` |
| `data/sauvegarde-historique` | La copie complète de l'historique d'avant le nettoyage du 24/12/2026. **À ne jamais pousser** |
| `data/off-bieres.jsonl`, `data/reserve.jsonl` | Les données brutes d'Open Food Facts, pour les tests |

**La méthode des photos**, à reprendre pour les salves : détourage avec BiRefNet lite, un modèle libre qui tourne sur le PC, environ 22 secondes par photo. Un doigt sur la bière abîme le bord : on le reconstruit par une enveloppe convexe ou une copie verticale, sinon on refait la photo. Une bière pèse 95 Ko en deux tailles.

**Les photos, les essais sur téléphone et le déploiement se font donc sur le PC.**

## Des pièges déjà rencontrés

- `verify:local` demande que Docker Desktop soit lancé.
- Le lecteur ZXing ne lisait pas en vidéo sur le OnePlus le 04/11/2026, alors qu'il lit 20 codes sur 24 en photo. Le détail est dans la [décision 0001](adr/0001-pwa-plutot-qu-appli-native.md).
- `Decaps.Seed` supprime les codes absents des fichiers : à corriger avant qu'un membre existe.
- Une mise à jour .NET proposée par Dependabot mélangeait .NET 10 et .NET 11. Les versions majeures sont maintenant ignorées.
- Movie Picker est le modèle pour la CI, Terraform, la connexion et les versions. On en reprend les leçons, pas le volume.
