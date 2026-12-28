import type { Pile } from '@/shared/api/client'
import type { BeerColor } from '@/shared/domain/beer'

const TALLEST_PILE = 20
const FROM_TOP_TO_BOTTOM = ['blonde', 'amber', 'white', 'red', 'brown', 'black', null] as const

type CountedColor = Pile['colors'][number]

export function pileCaps(
  colors: readonly CountedColor[],
  tallestBeerCount: number,
  tallestPile = TALLEST_PILE,
): (BeerColor | null)[] {
  const layers = FROM_TOP_TO_BOTTOM.flatMap((color) =>
    colors.filter((counted) => counted.color === color),
  )
  const total = layers.reduce((sum, { beerCount }) => sum + beerCount, 0)
  if (total === 0) return []
  const colorAt = (beer: number) => {
    let beersAbove = 0
    return layers.find(({ beerCount }) => {
      beersAbove += beerCount
      return beer < beersAbove
    })?.color
  }
  const beersPerCap = Math.max(1, tallestBeerCount / tallestPile)
  const height = Math.max(1, Math.round(total / beersPerCap))
  return Array.from({ length: height }, (_, position) =>
    colorAt(((position + 0.5) * total) / height),
  ).filter((color) => color !== undefined)
}
