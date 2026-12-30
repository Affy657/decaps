# 0079 The logo of a brewery, on its beer mat

- Status: Accepted, completes [0077](0077-a-wall-of-breweries.md)
- Date: 2026-12-30

## Context

The wall presents each brewery by its initials. Adrien asked for the logos of the breweries, and chose to show those of all of them, each one removed as soon as someone asks.

## Decision

**A brewery can have one logo, a square picture of 400 px, that an admin removes in one gesture.**

- **A logo comes from the site of the brewery, or of the group that owns it.** Its address is noted when the batch is prepared. Never from Open Food Facts, see [0020](0020-no-open-food-facts-data.md), nor from a library of logos.
- **The picture is square and carries its own background**, white in most cases, dark for a logo that is only drawn in white. So the beer mat shows it as it is, in both themes.
- It is stored next to the photos, under a name of its own, and the brewery keeps that name. Correcting a brewery, from its form, a batch or a chat, never touches its logo.
- **`GET /breweries/{brewery}/logos/{logo}` asks for a session** and only answers for the logo that the brewery has now. The phones keep it for a day in the browser and a week in the app, and stop asking for it as soon as the brewery has another one, or none.
- **`DELETE /admin/breweries/{brewery}/logo` erases the picture first, then its name.** A failure in between leaves a logo that the admin still sees and can remove again. It asks for the second check of the day, not for a recent one: a logo comes back with a batch, unlike a beer of the members.
- The storage keeps what is erased for 7 more days, out of reach of the app, as it does for the photos.
- The logos come online with the batches of the catalog, in the list `logos` of `publication.json`. A new logo erases the former one, and a batch that fails erases those that it had just stored. When the storage refuses, the batch says which names are left to erase.
- Without a logo, or when the picture does not come, the beer mat shows the initials.

## Alternatives ruled out

- **Addresses of the sites of the breweries**: each site would learn who opens the app, and a logo would disappear with a redesign.
- **The files in the repository**: it is public, and a logo would stay in its history after it is removed.
- **A tool that gives a logo from a chat**: the server would have to download any address that it receives, for a need that comes with each batch.

## Consequences

- A brewery added later shows its initials until the next batch.
