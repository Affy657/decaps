import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { strengthIn, type Drink } from '@/shared/domain/alcohol'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import { numberIn } from '@/shared/typedNumber'

const LARGEST_VOLUME = 5000

export type DrinkDraft = {
  readonly choice: string | null
  readonly volume: string
  readonly strength: string
}

export type BeerChoice = {
  readonly key: string
  readonly beer: CollectedBeer
  readonly format: BeerFormat
}

export const EMPTY_DRAFT: DrinkDraft = { choice: null, volume: '', strength: '' }

export function choicesIn(beers: readonly CollectedBeer[]): readonly BeerChoice[] {
  return beers
    .flatMap((beer) =>
      beer.formats.map(({ format, addedAt }) => ({
        addedAt: new Date(addedAt).getTime(),
        choice: { key: `${beer.id} ${format}`, beer, format },
      })),
    )
    .toSorted((one, other) => other.addedAt - one.addedAt)
    .map(({ choice }) => choice)
}

export const writtenChoice = (
  { key, beer, format }: BeerChoice,
  write: (number: number) => string,
): DrinkDraft => ({
  choice: key,
  volume: write(volumeOf(format)),
  strength: beer.alcoholByVolume === null ? '' : write(beer.alcoholByVolume),
})

export const writtenDrink = (
  { centiliters, alcoholByVolume }: Drink,
  write: (number: number) => string,
): DrinkDraft => ({
  choice: null,
  volume: write(centiliters),
  strength: write(alcoholByVolume),
})

export function volumeIn(typed: string): number | null {
  const centiliters = numberIn(typed, { decimals: 1, highest: LARGEST_VOLUME })
  return centiliters === 0 ? null : centiliters
}

export function drinkIn({ volume, strength }: DrinkDraft): Drink | null {
  const centiliters = volumeIn(volume)
  const alcoholByVolume = strengthIn(strength)
  return centiliters === null || alcoholByVolume === null ? null : { centiliters, alcoholByVolume }
}
