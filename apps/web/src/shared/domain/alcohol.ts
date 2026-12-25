import { volumeOf, type BeerFormat } from './format'

const GRAMS_PER_CENTILITER_OF_ALCOHOL = 8
const GRAMS_PER_UNIT = 10
const PERCENT = 100

const toOneDecimal = (value: number) => Math.round(value * 10) / 10

export function alcoholUnitsIn(format: BeerFormat, alcoholByVolume: number | null): number | null {
  if (alcoholByVolume === null) return null
  const grams = (volumeOf(format) * alcoholByVolume * GRAMS_PER_CENTILITER_OF_ALCOHOL) / PERCENT
  return toOneDecimal(grams / GRAMS_PER_UNIT)
}
