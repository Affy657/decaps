import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { formatPlacesOf, type FormatPlace } from '@/features/collection/formatPlaces'
import { beerPath } from '@/shared/paths'
import type { CrateCategory } from './arrangedCrates'
import { fill, type CratePlace, type FilledSeries, type Filling } from './filledSeries'

export type ShownCrate = Filling & {
  readonly id: string
  readonly category: CrateCategory
  readonly title: string
  readonly path: string
}

export const seriesCrate = (
  { id, category, places, found, isComplete }: FilledSeries,
  title: string,
  shelves: string,
): ShownCrate => ({ id, category, title, path: `${shelves}/${id}`, places, found, isComplete })

const cratePlaceIn =
  (beer: CollectedBeer) =>
  ({ format, isOwned }: FormatPlace): CratePlace => {
    const collected = beer.formats.find((one) => one.format === format)
    return {
      beer: { id: format, format },
      owned: isOwned && collected ? { ...beer, formats: [collected] } : undefined,
    }
  }

const formatCrate = (beer: CollectedBeer): ShownCrate => ({
  id: beer.id,
  category: 'formats',
  title: beer.name,
  path: beerPath(beer.id),
  ...fill(formatPlacesOf(beer).map(cratePlaceIn(beer))),
})

export const formatCrates = (beers: readonly CollectedBeer[]): readonly ShownCrate[] =>
  beers
    .toSorted((one, other) => one.addedAt.localeCompare(other.addedAt))
    .map(formatCrate)
    .filter(({ places }) => places.length > 1)
