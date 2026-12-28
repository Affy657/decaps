import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { exactAlcoholUnitsIn, strengthIn, type Drink } from '@/shared/domain/alcohol'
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
    .toSorted((one, other) => one.name.localeCompare(other.name))
    .flatMap((beer) =>
      beer.formats.map(({ format }) => ({ key: `${beer.id} ${format}`, beer, format })),
    )
}

export const writtenChoice = (
  { key, beer, format }: BeerChoice,
  write: (number: number) => string,
): DrinkDraft => ({
  choice: key,
  volume: write(volumeOf(format)),
  strength: beer.alcoholByVolume === null ? '' : write(beer.alcoholByVolume),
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

export function unitPriceOf(price: number, drink: Drink): number | null {
  const units = exactAlcoholUnitsIn(drink)
  return units === 0 ? null : price / units
}

export const nameIn = ({ choice }: DrinkDraft, beers: readonly CollectedBeer[]): string | null =>
  choicesIn(beers).find(({ key }) => key === choice)?.beer.name ?? null
