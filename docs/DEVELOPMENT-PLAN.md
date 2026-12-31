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
| Catalog | Ours, started from zero. Real beers and breweries are online, entered from public sources, see [0038](adr/0038-entries-from-public-sources.md), and members add the rest. The tests use invented beers |
| Going online (stage 3) | Online at [decaps.web.app](https://decaps.web.app), with numbered deployments, a backup restored for real twice a day, and error tracking |
| Accounts (stage 3) | Sign-in with Google, an email code or a passkey, on invitation |
| Scan, collection, unknown beer (stage 4) | Built. Trials 4 and 5 are to be done |
| Back office (stage 5) | Built. Trial 6 is to be done |
| Friends, leaderboard, activity (stage 6) | Built. Trial 7 is to be done |
| Beta (stage 7) | Settings, installation, account deletion, Privacy and Legal notice are built. The full pass and the rehearsal are to be done |
| What came on top of the stages | Online: albums, breweries and their map, cans that are not beers, notifications, tools, leaderboard of the world. Each one is in the [changelog](../CHANGELOG.md) |

## How we move forward

- **Foundations first.** What would be expensive to change comes before what is pretty.
- **Online early.** The empty app is online from stage 3, then every stage reaches production.
- **One stage = something you use.** No "the whole server, then all the screens".
- **Every delivery has its number** and its line in the changelog, from stage 0.
- **You try early.** A few screens at a time, in the real app, before the next ones are built. See [the trials](#the-trials).
- **A stage is finished when** the full verification passes, it is online, and you have tried it on your phone.

### The trials

Eight moments when Adrien holds the app and says whether it goes in the right direction. The first two come before any account or server, because a look or a gesture that is wrong costs little to change on three screens and a lot on forty.

| Trial | When | What you do | What you judge |
|---|---|---|---|
| 1. A new beer | Start of stage 2 | Scan a beer, watch it join your collection | Is it "Foam and caps"? Is the animation a pleasure, and still one the tenth time? |
| 2. My collection | End of stage 2 | Scroll 200 beers, sort, open a page, rate, give a heart | Do you find a beer quickly? Can you do it with one thumb? Does it stay smooth? |
| 3. The app on my phone | End of stage 3 | Install it, sign in, create your profile | Is anything in the way before the first scan? |
| 4. Beers from the fridge | Stage 4, once scanning and the collection are connected | Scan real beers, at home and in a shop | Speed, poor light, cans, a code that does not read |
| 5. An unknown beer | End of stage 4 | Add one that is not in the catalog | Is it short enough to be done standing up? |
| 6. My evening as an admin | End of stage 5 | Handle a few entries from your phone | Is it quick, without a computer? |
| 7. With a friend | Stage 6, once following and the leaderboard work | Do it with one close friend, each on their phone | Does comparing make you want to come back? |
| 8. The rehearsal | Stage 7, before opening | Everything, on a real iPhone, by someone who has never seen it | Do they manage without an explanation? |

How a trial works:

- **It is the real app**, not another mockup: what is approved is kept. Trials 1 and 2 run on the invented beers of `catalogue`, and on our own photos as soon as there are some. Nothing comes from Open Food Facts.
- **A link to open on the phone.** Before stage 3, it is a private page, which cannot use the camera: a sample beer is scanned instead. The real camera is tried on the same Wi-Fi as the workstation, with `pnpm run dev:phone`. From stage 3 on, it is the online app.
- **The link comes with** what to try, at most three questions, and the known differences from the mockup. Every screen has been compared with the navigable mockup first, in light and dark.
- **The screens wait for the answer.** The next screens start once Adrien has answered and the corrections are in. Work that the answer cannot change continues, such as the API or the deployment.
- **What the trial teaches** goes to the art direction or to this plan, so that the following screens start from it.

---

## Before the first line of code

**Nothing is blocking.** Here is what remains, and when to do it.

| Topic | When |
|---|---|
| Commit the documents, handle Dependabot | Stage 0 |
| Number the current foundation `0.1.0` | Stage 0 |
| Take the Open Food Facts data out of the repository, and test with invented beers | Done on 2026-12-24 |
| The screens missing from the mockup | When their stage comes, drawn in two or three versions first, see [0069](adr/0069-adrien-chooses-each-screen.md). The list is in [ART-DIRECTION.md](ART-DIRECTION.md#what-the-mockup-lacks) |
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

The components are built with the screens that need them first, on invented beers. Stage 4 connects these screens to the real data.

1. Replace the design tokens: colors, Titan One, Rubik, shadows, in light and dark.
2. Dress the scan screen, and build "New beer" with its animation. They bring the crimped frame, the cap, the foam, the buttons and the stars. **Trial 1.**
3. Build the collection, as cards and as a list, and the beer page. They bring the foam band, the bottom bar, the sheet and the filling loader. The activity, friends and profile tabs lead to one waiting page until their stage. **Trial 2.**
4. Draw the 19 formats as small icons, and the app icon.
5. Write `docs/design-system.md`, and add the checks: every component on `/design`, contrasts, reference screenshots.

**Finished when**: trials 1 and 2 are approved, the `/design` page looks like the mockup, and 200 beers scroll without stutter on your OnePlus.

---

## Stage 3: the empty app, online

**You**: create the Google Cloud project with billing, and the Neon project, Frankfurt region. The app lives on the free Firebase address until there is a domain.

1. Terraform, deployment and rollback by version number, secrets, budget alert.
2. Sign-in with Google and with an email code, private beta, profile creation, 18+ checkbox, sign-out.
3. Server wake-up when the app opens, with its duration measured, and outage screens.
4. Nightly backup, and error tracking.

**Finished when**: you sign in from your home screen, online. **Trial 3.**

---

## Stage 4: scan, add, collect

This is the heart of the app. Adding an unknown beer is part of it, because the catalog starts almost empty.

1. Database: 19 formats, packs, members, collection, XP. The loader refuses to send the invented beers, whose codes start with `02`, to production.
2. Scanning, with the three iPhone safety nets: attempts on the tilted image, photo of the code, code typed by hand. All the answers: new beer, new format, already there, pack, which format. You also try the iPhone engine on your Android phone.
3. Unknown beer: photo, name with suggestions, format.
4. The queue of new entries, and the two commands of our batches: fetch, publish.
5. Collection connected to the real data, sorting, filters, XP and level. **Trial 4** as soon as a scanned beer stays in it.
6. Beer page connected to the real data, rating, heart, deletion with undo. The nightly job then also erases for good what was deleted the day before.

**Finished when**: you fill your real collection, in production, with beers we did not know. **Trial 5.**

**From here on, the data matters.** An import may only add.

---

## Stage 5: the back office

1. Queue of new entries: approve, correct, merge, reject.
2. "Not the right one?" and "Suggest a change".
3. Discovery and catalog help XP, given on approval.
4. Blocking a member's additions.

**Finished when**: you handle an entry and a change from your phone. **Trial 6.**

---

## Stage 6: friends

**You**: choose and register the domain name **before** this stage, then verify it in Resend. Until then, sign-in codes leave from `movie-picker.fr`. Changing the address of the app later forces everyone to reinstall.

1. Profile, favorites, statistics, profile picture.
2. Find, follow, unfollow, see who follows me.
3. Leaderboard, and activity feed with discoveries. **Trial 7.**
4. Profile link, invitation screen, preview in a conversation.
5. Report a profile, and its handling on the admin side.

**Finished when**: someone else follows you, and your leaderboard moves.

---

## Stage 7: the beta

1. Settings, installation, account deletion.
2. Privacy and Legal notice texts.
3. Full pass: accessibility, speed, security, permissions.
4. Restoring a backup, for real.
5. **Trial 8, on a real iPhone**, from installation to scanning. Rehearsal of a rollback.
6. Before version 1.0.0, remove the blue test flask, which only the admin sees: `features/simulations`, `shared/simulation` and what uses them, see [0034](adr/0034-simulated-cases.md).
7. Opening to 3 to 5 close friends, fixes, then to everyone around you.

**Finished when**: they use it without you explaining.

**Before opening to the public**: a member can block another since 2026-12-29, see [0056](adr/0056-block-a-member.md), and the others see the name of an added beer once it is checked, see [0060](adr/0060-hide-the-name-of-an-unchecked-beer.md).

---

## The final check

Once every stage is finished, and before Adrien looks at the whole app. Several agents each take one angle and look for what a member would notice, so that Adrien does not have to:

1. **Code review** of the whole repository, not only of the last pull requests.
2. **Missing screens**: every screen of the navigable mockup exists in the app, or its absence is written down with its reason.
3. **Faithful to the mockup**: each screen compared side by side, in light and dark, on a small and a large phone, in Chromium and WebKit.
4. **Every path tried for real**, with the empty, slow, offline and error states.

What they find is fixed first. Adrien then receives the result, with what remains and why.

---

## The extra ideas from the mockup

They are all kept. What remains is choosing when.

| Idea | Proposal | Why |
|---|---|---|
| "Stout" dark mode | MVP, stage 2 | Almost free at the start, expensive afterwards. |
| Icon and launch screen | MVP, stage 2 | A PWA needs them anyway. |
| Level gained | MVP, stage 4 | Reuses the building blocks of "New beer". |
| Link preview | MVP, stage 6 | Simple version: up-to-date title and figures, fixed image. The image with your beers comes later. |
| "You and Lucas" | Built | Opened from the profile of a member. |
| The collection of a member | Not in the mockup | Built like your own collection, opened from their profile or from "You and Lucas". |
| "Psst" sound and vibration of the cap | Done after 0.6.1 | With a setting for each. |

---

## The risks

| Risk | What happens | Answer |
|---|---|---|
| ZXing does not read well on iPhone | Friends on iPhone cannot scan | It reads 20 codes out of 24 on photos. Trial on your Android phone in stage 4, then photo of the code and typing by hand. |
| The screens drift from the mockup, or do not work in the hand | Many screens to redo | Eight [trials](#the-trials), the first after three screens. |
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
| Photos of the invented beers are bundled with the front | The API gives the address of each photo | 4 |
| `GET /codes/{gtin}` | `POST /me/scans` alone. Done after 0.6.1. Reading and adding are apart again since [0030](adr/0030-a-scan-reads-a-button-adds.md) | 4 |
