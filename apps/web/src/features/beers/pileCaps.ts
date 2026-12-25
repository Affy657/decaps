import type { Pile } from '@/shared/api/client'
import type { BeerColor } from '@/shared/domain/beer'

const TALLEST_PILE = 20
const FROM_TOP_TO_BOTTOM = ['blonde', 'amber', 'white', 'red', 'brown', 'black', null] as const

export function pileCaps(
  colors: readonly Pile['colors'][number][],
  tallestBeerCount: number,
  tallestPile = TALLEST_PILE,
): (BeerColor | null)[] {
  const beers = FROM_TOP_TO_BOTTOM.flatMap((color) =>
    colors
      .filter((counted) => counted.color === color)
      .flatMap(({ beerCount }) => Array.from({ length: beerCount }, () => color)),
  )
  if (beers.length === 0) return []
  const beersPerCap = Math.max(1, tallestBeerCount / tallestPile)
  const height = Math.max(1, Math.round(beers.length / beersPerCap))
  return Array.from({ length: height }, (_, position) =>
    beers.at(Math.floor(((position + 0.5) * beers.length) / height)),
  ).filter((color) => color !== undefined)
}
