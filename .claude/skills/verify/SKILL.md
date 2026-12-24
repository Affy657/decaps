---
name: verify
description: Start Décaps' for real and check a change in Chromium and WebKit, scan included, without a phone or a camera. Use after a change that shows in the app or in an API response, before a pull request, or when asked to run, try or screenshot the app.
---

# Try the app for real

The tests prove the rules. This proves that the app works and looks right.

## 1. Start

Docker must be running. From the root:

```bash
pnpm install
docker compose up -d --wait
dotnet run --project apps/api/src/Decaps.Seed
```

The seed applies the migrations and loads the invented beers. Then start these two in the background and wait for both addresses to answer:

```bash
pnpm run dev:api
pnpm run dev:web
```

- <http://localhost:5080/health> answers `Healthy`.
- <http://localhost:5183> serves the app, and forwards `/api` to the API.

The ports are fixed. If one is taken, another copy of the project is running: do not stop a process you did not start.

## 2. Look at what changed

| Change | Check |
|---|---|
| Route or response | `curl` the success and each error, through `http://localhost:5183/api` |
| Component | `/design`, in light and dark |
| Screen | The path of a user, in Chromium and WebKit, at phone size |
| Scan | The script below |

**Scan without a camera**: the script replaces the camera with a drawn barcode, goes through the real reader and the real API, and takes a screenshot in both browsers.

```bash
node .claude/skills/verify/scan.mjs <screenshot folder>
node .claude/skills/verify/scan.mjs <screenshot folder> 3324020003504
```

The first reads a beer of the catalogue. The second reads a code that is not in it: the 404 in the console is expected. Any other EAN-13 code works. Keep the screenshots out of the repository.

**Open the screenshots.** Look for cut text, overlaps, poor contrast, a missing state. Also try the slow, empty, offline and error states that the change touches.

## 3. Stop and report

Stop the two servers you started, then `docker compose stop`. The data stays.

Say what was tried, in which browsers, and what was not. This does not replace a real phone: the camera, its focus, the vibration and the installed app can only be judged there.
