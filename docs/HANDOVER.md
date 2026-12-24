# Picking the project up

> Written on 2026-12-24 for the conversation that takes over. To be deleted when stage 1 is finished: everything that lasts is in the other documents.

## Where we stand

- **The study is finished.** The product, the mockup, the architecture and 19 decisions are approved.
- **Stage 0 is finished**: repository tidied up, updates merged, version `0.1.0`.
- **Next is stage 1**, the [technical foundation](DEVELOPMENT-PLAN.md#stage-1-the-technical-foundation). The code rules, the CI, the quick hook, the move of the repository to English and the [access matrix](access-matrix.md) are done.

**To read, in this order**: [AGENTS.md](../AGENTS.md), [DEVELOPMENT-PLAN.md](DEVELOPMENT-PLAN.md), [the decisions](adr/README.md), then [ARCHITECTURE.md](ARCHITECTURE.md). [PLAN.md](PLAN.md) and [ART-DIRECTION.md](ART-DIRECTION.md) are useful as soon as you touch the product or a screen.

## Stage 1, with what I know about the code

The order is a suggestion. Each line ships on its own.

| Task | What you need to know |
|---|---|
| Languages | `fr.ts` is imported directly by 6 files. `Beer.Style` is a French text. The API errors have no stable code yet. |
| Identifiers | `Beer.Id` is a name, like `1664-blanc`. |
| Fields to remove | `LabelColor` and `CapColor`, which were used by the drawn beers. |
| Vocabulary | `shared/domain/player.ts` becomes `member`. "Potes" remains in a text of the `/design` page. The keys and the color codes of `catalogue/` are still in French, like the seeder and the tools that read them. |
| Test data | `catalogue/` holds 8 invented beers, read by default by `Decaps.Seed`. `tools/CatalogImport` and `tools/catalog-clean`, which were used for Open Food Facts, remain to be removed. |
| Startup | Reuse the Aspire AppHost of Movie Picker, in a simpler form. Try `--isolated` with two copies of the repository. |

## What is waiting for Adrien

1. **Making the repository public**, when he decides. He keeps this very repository, knowing that the old pull requests still show the history from before the cleanup: do not raise the subject again. Search for a forgotten secret right before.
2. **Approving the list of beer styles.** There are 24 today, including some colors. Suggest a short list to him.
3. **Photographing about ten beers**, whenever he likes.

Not to be raised again: the domain name, to be settled before stage 6, and the iPhone trial, right before the beta.

## The online environment

Taken from the Claude documentation on 2026-12-24. **Nothing has been tried.**

- Already there: Docker, Node 22 and 24 with pnpm, `git` and `gh`. **The .NET 10 SDK has to be installed** by the startup script, and the project requires Node 24.
- To allow in the network settings: `cdn.playwright.dev`, for the test browsers.
- `.claude/settings.json` is not read there, `AGENTS.md` and `.claude/rules` are.
- Uncommitted work can be lost between two exchanges: commit and push your branch often.
- **No secret** in the variables, the script or the instructions. The project needs none to run.

**First thing to try**: `pnpm install`, then `pnpm run verify:local`. If it passes, the environment is good.

## What only exists on Adrien's PC

The `data/` folder, ignored by Git. An online conversation cannot see it.

| Folder | Content |
|---|---|
| `data/essai-photos-2026-12-23` | The trial of the 21 cut-out photos, whose result Adrien approved, and its scripts |
| `data/essai-lecteur-2026-12-24` | The scripts that compared the barcode readers |
| `data/catalogue` | The 604 beers taken from Open Food Facts, to try locally with `dotnet run --project apps/api/src/Decaps.Seed -- data/catalogue` |
| `data/sauvegarde-historique` | The full copy of the history from before the cleanup of 2026-12-24. **Never to be pushed** |
| `data/off-bieres.jsonl`, `data/reserve.jsonl` | The raw Open Food Facts data, for the tests |

**The photo method**, to be reused for the batches: cutting out with BiRefNet lite, a free model that runs on the PC, about 22 seconds per photo. A finger on the beer damages the edge: we rebuild it with a convex hull or a vertical copy, otherwise we retake the photo. A beer weighs 95 KB in two sizes.

**Photos, phone trials and deployment therefore happen on the PC.**

## Traps already met

- `verify:local` requires Docker Desktop to be running.
- The ZXing reader did not read video on the OnePlus on 2026-11-04, although it reads 20 codes out of 24 on photos. The details are in [decision 0001](adr/0001-pwa-rather-than-native-app.md).
- `Decaps.Seed` deletes the codes missing from the files: to be fixed before a member exists.
- A .NET update suggested by Dependabot mixed .NET 10 and .NET 11. Major versions are now ignored.
- Movie Picker is the model for the CI, Terraform, sign-in and versions. We reuse its lessons, not its volume.
