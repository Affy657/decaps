# Décaps': backlog

> Ideas kept for after the MVP. Nothing here is decided.

## Tools area (idea of 2026-11-06)

A place in the app that gathers small tools. The idea comes from the old beer project: these are calculations young people often look for.

- **Estimate your blood alcohol level.** I note what I drank (a beer from my collection, the quantity, the time) and the app estimates my alcohol level.
- **Prevention.** Reference points and advice around this calculation.
- **Booze for the buck.** Compare how cost-effective a beer is: its price against its amount of alcohol.

To be settled before building it:

1. **Blood alcohol level.** The result remains an estimate. The app must never suggest that someone can drive.
2. **Cost-effectiveness.** This calculation goes against the "nothing that encourages drinking" rule. The French Évin law also regulates communication about alcohol. This is an assumption to be checked, not legal advice.
3. **Data.** Weight and consumption relate to health. Assumption: the calculation stays on the phone, and nothing is sent to the server.
4. **Price.** The catalog has no prices. We have to ask the member, or find a source.

## Encouraging people to enrich the catalog (idea of 2026-11-06)

> The discovery bonus and the corrections suggested by members moved to the [plan](PLAN.md#2-decisions-made) on 2026-12-23.

Find a system that makes people want to add new beers to the catalog and enter the right information.

To be settled before building it:

1. **Quality.** We must value a correct entry, not just an added one, otherwise we will get sloppy entries.
2. **Control.** How to know that an entry is correct: the admin, or confirmation by other members.
3. **Basic rule.** Reward variety, never the quantity drunk.

## Achievements (idea of 2026-12-23)

Give XP for a first time, like the first scan or the first friend followed. Adrien is not sure about the idea: to be reconsidered after trying the scale. The rule stays the same, nothing that encourages drinking.

## Storing and moderating beer photos (decision of 2026-12-23)

> Settled the same day: we make the catalog photos ourselves, see [ARCHITECTURE.md](ARCHITECTURE.md#7-the-photos).

**Decided**: the app shows real beer photos, from the catalog or from members. So they have to be stored, although the plan was to keep no beer photo.

The format, the size, the cost and the visibility now have a proposed answer in [ARCHITECTURE.md](ARCHITECTURE.md#7-the-photos). Large-scale moderation is left for later. The original questions:

1. **Format and size.** Choose an image format, a maximum size and the number of versions kept (thumbnail, large photo).
2. **Cost.** Find storage that costs little, with a spending limit.
3. **Sorting the catalog.** The Open Food Facts photos are uneven. Out of 141 beers looked at by eye, about 4 in 10 first have a photo of a pack.
4. **Moderation.** Check, report and remove a member's photo.
5. **Visibility.** Decide whether friends see the member's photo or the catalog's.
6. **License.** Nothing from Open Food Facts in production any more. Logos and labels still belong to the brands.
