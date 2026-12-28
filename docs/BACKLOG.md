# Décaps': backlog

> Ideas kept for after the MVP. Nothing here is decided.

## Tools area (idea of 2026-11-06)

The area exists since 2026-12-25, opened from the profile, with the [facts about alcohol](ART-DIRECTION.md#screens-added-after-the-canvas). The price of a unit of alcohol exists since 2026-12-28. One tool remains, on a page of its own.

- **Estimate your blood alcohol level.** I note what I drank (a beer from my collection, the quantity, the time) and the app estimates my alcohol level.

To be settled before building it:

1. **Blood alcohol level.** The result remains an estimate. The app must never suggest that someone can drive.
2. **Data.** Weight and consumption relate to health. Assumption: the calculation stays on the phone, and nothing is sent to the server.
3. **The law.** The French Évin law regulates communication about alcohol. Nobody checked yet what it says of the calculators, the one of the price included. To be read before opening to the public.

## Encouraging people to enrich the catalog (idea of 2026-11-06)

> The discovery bonus and the corrections suggested by members moved to the [plan](PLAN.md#2-decisions-made) on 2026-12-23.

Find a system that makes people want to add new beers to the catalog and enter the right information.

To be settled before building it:

1. **Quality.** We must value a correct entry, not just an added one, otherwise we will get sloppy entries.
2. **Control.** How to know that an entry is correct: the admin, or confirmation by other members.
3. **Basic rule.** Reward variety, never the quantity drunk.

## Achievements (idea of 2026-12-23)

The first beer of a color, a style or a brand gives more XP since 2026-12-25, see [the scale](PLAN.md#xp-and-levels). The rest stays an idea: XP for the first scan or the first friend followed. The rule stays the same, nothing that encourages drinking.

## Storing and moderating beer photos (decision of 2026-12-23)

> Settled the same day: we make the catalog photos ourselves, see [ARCHITECTURE.md](ARCHITECTURE.md#7-the-photos).

**Decided**: the app shows real beer photos, from the catalog or from members. So they have to be stored, although the plan was to keep no beer photo.

The format, the size, the cost and the visibility now have a proposed answer in [ARCHITECTURE.md](ARCHITECTURE.md#7-the-photos). Large-scale moderation is left for later. The original questions:

1. **Format and size.** Choose an image format, a maximum size and the number of versions kept (thumbnail, large photo).
2. **Cost.** Find storage that costs little, with a spending limit.
3. **Sorting the catalog.** Settled: we start from zero with our own entries and photos.
4. **Moderation.** Check, report and remove a member's photo.
5. **Visibility.** Decide whether friends see the member's photo or the catalog's.
6. **License.** Nothing from Open Food Facts any more. Logos and labels still belong to the brands.
