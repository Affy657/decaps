import { numberIn } from '../typedNumber'
import { volumeOf, type BeerFormat } from './format'

const GRAMS_PER_CENTILITER_OF_ALCOHOL = 8
const GRAMS_PER_UNIT = 10
const PERCENT = 100
const ALCOHOL_FREE_AT_MOST = 1.2

export type Drink = { readonly centiliters: number; readonly alcoholByVolume: number }

const toOneDecimal = (value: number) => Math.round(value * 10) / 10

export const strengthIn = (typed: string) => numberIn(typed, { decimals: 1, highest: PERCENT })

export const percentageIn = (typed: string) => strengthIn(typed.trim().replace(/%$/, ''))

export const isAlcoholFree = (alcoholByVolume: number | null) =>
  alcoholByVolume !== null && alcoholByVolume <= ALCOHOL_FREE_AT_MOST

const ALCOHOL_FREE_WORDS = [
  'sans[ -]alcool',
  'z[ée]ro[ -]alcool',
  'd[ée]salcoolis[ée]e?s?',
  'alcohol[ -]?free',
  'alkohol[ -]?frei(?:e[rsmn]?)?',
  'alcoholvrije?',
  'non[ -]?alcoholic',
  'sin[ -]alcohol',
]
const ZERO = String.raw`(^|[^\d.,])0(?:[.,]0+(?!\d)(?:\s?[%°])?|\s?[%°])`
const ALCOHOL_FREE = new RegExp(
  String.raw`(^|[^\p{L}\p{N}])(?:${ALCOHOL_FREE_WORDS.join('|')})(?![\p{L}\p{N}])|${ZERO}`,
  'giu',
)

export const isSaidAlcoholFree = (words: string) => words.search(ALCOHOL_FREE) !== -1

export const withoutAlcoholFreeWords = (words: string) =>
  words.replaceAll(ALCOHOL_FREE, '$1$2').replaceAll(/\s+/g, ' ').trim()

export const alcoholGramsIn = ({ centiliters, alcoholByVolume }: Drink) =>
  (centiliters * alcoholByVolume * GRAMS_PER_CENTILITER_OF_ALCOHOL) / PERCENT

export const exactAlcoholUnitsIn = (drink: Drink) => alcoholGramsIn(drink) / GRAMS_PER_UNIT

export function alcoholUnitsIn(format: BeerFormat, alcoholByVolume: number | null): number | null {
  if (alcoholByVolume === null) return null
  return toOneDecimal(exactAlcoholUnitsIn({ centiliters: volumeOf(format), alcoholByVolume }))
}
