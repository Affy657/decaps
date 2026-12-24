# Décaps': development plan

> Reviewed with Adrien on 2026-12-23 and 2026-12-24. No code before his approval. The technical choices are in [ARCHITECTURE.md](ARCHITECTURE.md), the screens in [ART-DIRECTION.md](ART-DIRECTION.md).

## Where we stand

| Topic | Status |
|---|---|
| Idea, product rules, vocabulary | Done |
| Full mockup and art direction | Done, 96 screens approved |
| Code foundation (repository, quality, tests, one route, one scan screen) | Done on 2026-11-06 |
| Scanning on Android | Validated |
| Scanning on iPhone | Never tried on a real one. Its engine reads 20 codes out of 24 on photos |
| Catalog | Ours is to be created, in parallel with the code. The 604 Open Food Facts beers are used for tests |
| Going online, accounts, collection, friends, admin | Nothing |

## How we move forward

- **Foundations first.** What would be expensive to change comes before what is pretty.
- **Online early.** The empty app is online from stage 3, then every stage reaches production.
- **One stage = something you use.** No "the whole server, then all the screens".
- **Every delivery has its number** and its line in the changelog, from stage 0.
- **A stage is finished when** the full verification passes, it is online, and you have tried it on your phone.

---

## Before the first line of code

**Nothing is blocking.** Here is what remains, and when to do it.

| Topic | When |
|---|---|
| Commit the documents, handle Dependabot | Stage 0 |
| Number the current foundation `0.1.0` | Stage 0 |
| Settle the list of beer styles, 24 today including some colors | Stage 1, you approve a short list |
| Settle the English vocabulary of the app | Stage 1, with [VOCABULARY.md](VOCABULARY.md) |
| Take the Open Food Facts data out of the repository, and test with invented beers | Stage 1 |
| The screens missing from the mockup | When their stage comes, directly in the code. The list is in [ART-DIRECTION.md](ART-DIRECTION.md#what-the-mockup-lacks) |
| Make the repository public: the `master` history has been clean since 2026-12-24, a forgotten secret remains to be searched for right before | End of stage 1 |
| Google Cloud, Neon, Resend, Sentry accounts | Stage 3 |
| Domain name | Before stage 6 |
| Legal texts | Stage 7 |

---

## Stage 0: tidy up

1. Commit the documents.
2. Handle the Dependabot updates: merge the ones that pass, rerun the one whose browser installation timed out, close the one that moves Docker to .NET 11.
3. Create `CHANGELOG.md`, the version command, and version `0.1.0`.

**Finished when**: the repository is clean, up to date, and carries its first number.

---

## Stage 1: the technical foundation

**Why first**: everything that follows relies on it. Each point costs little now and much more later.

1. **Code rules**: analyzers, dead code, duplication, architecture tests of the hexagon.
2. **CI** in parallel, with the security checks, and a quick hook before pushing.
3. **Languages**: French and English, styles and countries as codes, errors as codes, addresses in English.
4. **Neutral identifiers** for the beers.
5. **Access matrix**, with the only route that exists.
6. **A single command** to start everything, without a secret, and variables checked at startup.
7. **Claude**: rules per area, procedures, project and online environment.
8. **Code vocabulary**: `member` instead of `player`.

**You, whenever you like**: about ten beers photographed, with the front straight on and the barcode. I turn them into our first entries. The catalog then moves forward in parallel, in batches, up to about a hundred common beers before the beta.

**Finished when**: a new conversation starts the app with one command, the scan screen exists in French and in English, and the full CI is green.

---

## Stage 2: the design system

1. Replace the design tokens: colors, Titan One, Rubik, shadows, in light and dark.
2. Build the components on the `/design` page: crimped frame, cap, foam band, buttons, field, sheet, stars, bottom bar, filling loader.
3. Build the "New beer" animation, with test data.
4. Draw the 19 formats as small icons, and the app icon.
5. Write `docs/design-system.md`, and add the checks: every component on `/design`, contrasts, reference screenshots.

**Finished when**: the `/design` page looks like the mockup, and 200 beers scroll without stutter on your OnePlus.

---

## Stage 3: the empty app, online

**You**: create the Google Cloud project with billing, and the Neon project, Frankfurt region. The app lives on the free Firebase address until there is a domain.

1. Terraform, deployment and rollback by version number, secrets, budget alert.
2. Sign-in with Google and with an email code, private beta, profile creation, 18+ checkbox, sign-out.
3. Server wake-up when the app opens, with its duration measured, and outage screens.
4. Nightly backup, and error tracking.

**Finished when**: you sign in from your home screen, online.

---

## Stage 4: scan, add, collect

This is the heart of the app. Adding an unknown beer is part of it, because the catalog starts almost empty.

1. Database: 19 formats, packs, members, collection, XP. The Open Food Facts data stays on the workstation, and the loader refuses to send it to production.
2. Scanning, with the three iPhone safety nets: attempts on the tilted image, photo of the code, code typed by hand. All the answers: new beer, new format, already there, pack, which format. You also try the iPhone engine on your Android phone.
3. Unknown beer: photo, name with suggestions, format.
4. The queue of new entries, and the two commands of our batches: fetch, publish.
5. Collection as cards and as a list, sorting, filters, XP and level.
6. Beer page, rating, heart, deletion with undo.

**Finished when**: you fill your real collection, in production, with beers we did not know.

**From here on, the data matters.** An import may only add.

---

## Stage 5: the back office

1. Queue of new entries: approve, correct, merge, reject.
2. "Not the right one?" and "Suggest a change".
3. Discovery and catalog help XP, given on approval.
4. Blocking a member's additions.

**Finished when**: you handle an entry and a change from your phone.

---

## Stage 6: friends

**You**: choose and register the domain name **before** this stage, then verify it in Resend. Without it, sign-in codes only reach you, and changing the address later forces everyone to reinstall.

1. Profile, favorites, statistics, profile picture.
2. Find, follow, unfollow, see who follows me.
3. Leaderboard, and activity feed with discoveries.
4. Profile link, invitation screen, preview in a conversation.
5. Report a profile, and its handling on the admin side.

**Finished when**: someone else follows you, and your leaderboard moves.

---

## Stage 7: the beta

1. Settings, installation, account deletion.
2. Privacy and Legal notice texts.
3. Full pass: accessibility, speed, security, permissions.
4. Restoring a backup, for real.
5. **Trial on a real iPhone**, from installation to scanning. Rehearsal of a rollback.
6. Opening to 3 to 5 close friends, fixes, then to everyone around you.

**Finished when**: they use it without you explaining.

**Before opening to the public**, later: block a member, and only show an entry to others once it is checked.

---

## The extra ideas from the mockup

They are all kept. What remains is choosing when.

| Idea | Proposal | Why |
|---|---|---|
| "Stout" dark mode | MVP, stage 2 | Almost free at the start, expensive afterwards. |
| Icon and launch screen | MVP, stage 2 | A PWA needs them anyway. |
| Level gained | MVP, stage 4 | Reuses the building blocks of "New beer". |
| Link preview | MVP, stage 6 | Simple version: up-to-date title and figures, fixed image. The image with your beers comes later. |
| "You and Lucas" | Right after opening | Only useful once friends have a collection. |
| "Psst" sound and vibration of the cap | Right after opening | A small extra, with a setting to plan. |

---

## The risks

| Risk | What happens | Answer |
|---|---|---|
| ZXing does not read well on iPhone | Friends on iPhone cannot scan | It reads 20 codes out of 24 on photos. Trial on your Android phone in stage 4, then photo of the code and typing by hand. |
| The app installed on iPhone causes trouble | Camera cut off or session lost | Trial in stage 7, right before the beta. If it is blocking: the same code wrapped with Capacitor, and sign-in by code. |
| The catalog starts almost empty | The first members add many beers | Accepted: a beta between friends, discovery XP, and about a hundred common beers ready beforehand. |
| Photos too ugly | The collection loses its charm | Every photo is cut out and approved by Adrien. Result approved on 2026-12-23. |
| The animation stutters | The best moment is spoiled | Check on the OnePlus from stage 2. |
| The server takes time to wake up | Waiting at the first scan of the evening | Wake-up as soon as the app opens, and duration measured in stage 3. |

---

## What changes in the foundation

| Today | Tomorrow | Stage |
|---|---|---|
| 5 containers | 19 formats | 4 |
| A code without a format takes the beer's default container | The app asks the first member | 4 |
| Loading the catalog deletes the codes missing from the files | It only adds, as soon as a member exists | 4 |
| Nunito, old palette, texts down to 11 px | Titan One, Rubik, new palette, 14 px at least | 2 |
| `/` opens the scan | `/` is the home screen, the scan moves under `/app` | 3 |
| `/health` only | `/health/ready` as well, which wakes the database | 3 |
| `GET /codes/{gtin}` | `POST /me/scans` | 4 |
