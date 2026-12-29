import type { Drink } from './domain/alcohol'

export function keptDrinkIn(kept: unknown): Drink | null {
  if (typeof kept !== 'object' || kept === null) return null
  if (!('centiliters' in kept) || !('alcoholByVolume' in kept)) return null
  const { centiliters, alcoholByVolume } = kept
  return typeof centiliters === 'number' && typeof alcoholByVolume === 'number'
    ? { centiliters, alcoholByVolume }
    : null
}
