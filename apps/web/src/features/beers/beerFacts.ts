import type { BeerColor, BeerStyle } from '@/shared/domain/beer'
import type { Texts } from '@/shared/i18n/texts'

export type DescribedBeer = {
  readonly color: BeerColor | null
  readonly style: BeerStyle | null
  readonly alcoholByVolume: number | null
}

export function factsOf({ color, style, alcoholByVolume }: DescribedBeer, texts: Texts): string {
  return [
    color === null ? null : texts.beer.colors[color],
    style === null ? null : texts.beer.styles[style],
    alcoholByVolume === null ? null : texts.beer.alcohol(alcoholByVolume),
  ]
    .filter((fact) => fact !== null)
    .join(', ')
}
