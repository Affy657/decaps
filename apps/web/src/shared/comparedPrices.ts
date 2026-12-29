import type { Drink } from './domain/alcohol'
import { keptDrinkIn } from './keptDrink'
import { forget, keep, readKeptData } from './storage'

const COMPARED_PRICES = 'compared-prices'
export const MOST_COMPARED_PRICES = 20

export type ComparedPrice = Drink & { readonly name: string | null; readonly price: number }

export const lineOf = ({ name, centiliters, alcoholByVolume, price }: ComparedPrice): string =>
  JSON.stringify([name, centiliters, alcoholByVolume, price])

function comparedPriceIn(kept: unknown): ComparedPrice | null {
  const drink = keptDrinkIn(kept)
  if (drink === null || typeof kept !== 'object' || kept === null) return null
  if (!('name' in kept) || !('price' in kept)) return null
  const { name, price } = kept
  return typeof price === 'number' && (name === null || typeof name === 'string')
    ? { ...drink, name, price }
    : null
}

export function readComparedPrices(): readonly ComparedPrice[] {
  const kept = readKeptData(COMPARED_PRICES)
  if (!Array.isArray(kept)) return []
  const prices: readonly unknown[] = kept
  return prices.map((price) => comparedPriceIn(price)).filter((price) => price !== null)
}

export const withPrice = (
  prices: readonly ComparedPrice[],
  added: ComparedPrice,
): readonly ComparedPrice[] =>
  [added, ...prices.filter((price) => lineOf(price) !== lineOf(added))].slice(
    0,
    MOST_COMPARED_PRICES,
  )

export const writtenComparedPrices = (prices: readonly ComparedPrice[]) => ({
  [COMPARED_PRICES]: JSON.stringify(prices),
})

export const keepComparedPrices = (prices: readonly ComparedPrice[]) =>
  keep(COMPARED_PRICES, JSON.stringify(prices))

export const forgetComparedPrices = () => forget(COMPARED_PRICES)
