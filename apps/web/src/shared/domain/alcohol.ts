import { numberIn } from '../typedNumber'
import { volumeOf, type BeerFormat } from './format'

const GRAMS_PER_CENTILITER_OF_ALCOHOL = 8
const GRAMS_PER_UNIT = 10
const PERCENT = 100

export type Drink = { readonly centiliters: number; readonly alcoholByVolume: number }

const toOneDecimal = (value: number) => Math.round(value * 10) / 10

export const strengthIn = (typed: string) => numberIn(typed, { decimals: 1, highest: PERCENT })

export const percentageIn = (typed: string) => strengthIn(typed.trim().replace(/%$/, ''))

export const alcoholGramsIn = ({ centiliters, alcoholByVolume }: Drink) =>
  (centiliters * alcoholByVolume * GRAMS_PER_CENTILITER_OF_ALCOHOL) / PERCENT

export const exactAlcoholUnitsIn = (drink: Drink) => alcoholGramsIn(drink) / GRAMS_PER_UNIT

export function alcoholUnitsIn(format: BeerFormat, alcoholByVolume: number | null): number | null {
  if (alcoholByVolume === null) return null
  return toOneDecimal(exactAlcoholUnitsIn({ centiliters: volumeOf(format), alcoholByVolume }))
}
