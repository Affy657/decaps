---
name: verify
description: Start Décaps' for real and check a change in Chromium and WebKit, scan included, without a phone or a camera. Use after a change that shows in the app or in an API response, before a pull request, or when asked to run, try or screenshot the app.
---

# Try the app for real

The tests prove the rules. This proves that the app works and looks right.

## 1. Start

Docker must be running. From the root, in the background:

```bash
pnpm dev
```

It installs the packages, starts Postgres, loads the invented beers, then the API and the app. Wait until <http://localhost:5183/api/health/ready> answers 200: that goes through all of them.

- <http://localhost:5183> serves the app, and forwards `/api` to the API, on <http://localhost:5080>.
- `pnpm aspire describe --format Json --non-interactive` gives the state and the address of each part. `pnpm aspire logs <part>` and `pnpm aspire otel traces api` take the same options.

**If another copy of the project is running**, do not stop a process you did not start. Start yours with `pnpm dev --isolated`, from its own folder, and read its addresses with `describe`. The scan script takes the one of the app in the variable `APP_URL`.

## 2. Look at what changed

| Change | Check |
|---|---|
| Route or response | `curl` the success and each error, through `http://localhost:5183/api` |
| Component | `/design`, in light and dark |
| Screen | The path of a user, in Chromium and WebKit, then the screen on every size of phone, see below |
| Sign-in | The invitation is `/?invitation=development-invitation`. No email leaves: `pnpm --silent aspire logs api --non-interactive --format Json` shows `Sign-in code: 123456 for` and the address |
| Scan | The script below |

**Every size of phone**: `e2e/phoneSizes.spec.ts` opens the screens of `e2e/screens.ts` and `e2e/admin.ts` with invented data. It fails when a page scrolls sideways or when a text is cut by the edge, and keeps a picture of each screen in `test-results`. It starts the app by itself. A new screen joins one of these two lists. The same check opens the screens of `e2e/extremes.ts` and `e2e/adminExtremes.ts` with the longest names, 400 beers and 150 friends: `-g "extremes"` runs those alone. A new screen joins them too.

```bash
pnpm exec playwright test phoneSizes -g "/app/friends"
```

| Width | Phone | Where |
|---|---|---|
| 320 px | The smallest iPhone, and a larger one with its display zoomed | `small-iphone` |
| 360 px | The narrow Android phones, such as a Galaxy S24 | `narrow-android` |
| 393 and 412 px | The usual ones, iPhone 15 and Pixel 7 | The other browser tests, and the scan script |
| 440 px | The largest iPhone, 17 Pro Max | `large-iphone`, not in the CI, where it would only add time |

Look at the short screens too: on a small phone, the main action stays reachable and nothing hides behind the bottom bar. **Open the page at the size to check, never resize it**: WebKit keeps the old size for some measures and shows faults that no phone has.

**Scan without a camera**: the script replaces the camera with a drawn barcode, goes through the real reader and the real API, and takes a screenshot in both browsers. Each phone signs up as a new member of the local database, with the code read in the logs.

```bash
node .claude/skills/verify/scan.mjs <screenshot folder>
node .claude/skills/verify/scan.mjs <screenshot folder> 2000000009902
```

The first reads a beer of the catalog, which stays out of the collection until "Ajouter à ma collection" is touched. The second reads a code that is not in it. `2000000000152` asks for the format on the screen of the beer, `2000000000169` is a pack. Any other EAN-13 code works. Keep the screenshots out of the repository.

**Open the screenshots.** Look for cut text, overlaps, poor contrast, a missing state. Also try the slow, empty, offline and error states that the change touches.

## 3. Stop and report

`pnpm aspire stop` stops the environment of this folder. The data stays.

Say what was tried, in which browsers, and what was not. This does not replace a real phone: the camera, its focus, the vibration and the installed app can only be judged there.
