import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'

export type ColorCount = { readonly color: BeerColor | null; readonly beerCount: number }
export type FormatCount = { readonly format: BeerFormat; readonly count: number }

function countEach<Value>(values: readonly Value[]): readonly (readonly [Value, number])[] {
  const counts = new Map<Value, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts]
}

export function countColors(beers: readonly CollectedBeer[]): readonly ColorCount[] {
  return countEach(beers.map(({ color }) => color)).map(([color, beerCount]) => ({
    color,
    beerCount,
  }))
}

export function rankColors(colors: readonly ColorCount[]): readonly ColorCount[] {
  const known = BEER_COLORS.map(
    (color) => colors.find((counted) => counted.color === color) ?? { color, beerCount: 0 },
  ).toSorted((one, other) => other.beerCount - one.beerCount)
  return [...known, ...colors.filter(({ color }) => color === null)]
}

export function countFormats(beers: readonly CollectedBeer[]): readonly FormatCount[] {
  return countEach(beers.flatMap(({ formats }) => formats.map(({ format }) => format)))
    .map(([format, count]) => ({ format, count }))
    .toSorted((one, other) => other.count - one.count || one.format.localeCompare(other.format))
}
