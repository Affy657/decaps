import { exactAlcoholUnitsIn, type Drink } from '@/shared/domain/alcohol'

export function unitPriceOf(price: number, drink: Drink): number | null {
  const units = exactAlcoholUnitsIn(drink)
  return units === 0 ? null : price / units
}
