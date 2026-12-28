import type { Drink } from './domain/alcohol'
import { forget, keep, readKept } from './storage'

const DRINK_LOG = 'drink-log'
const LIFETIME_MS = 172_800_000

export type DrunkBeer = Drink & {
  readonly name: string | null
  readonly choice: string | null
  readonly drunkAt: number
}

export type DrinkLog = { readonly weight: number | null; readonly drinks: readonly DrunkBeer[] }

export const EMPTY_LOG: DrinkLog = { weight: null, drinks: [] }

const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null

function isDrunkBeer(value: unknown): value is Omit<DrunkBeer, 'choice'> {
  if (!isObject(value) || !('name' in value) || !('drunkAt' in value)) return false
  if (!('centiliters' in value) || !('alcoholByVolume' in value)) return false
  const { name, ...figures } = value
  const { drunkAt, centiliters, alcoholByVolume } = figures
  return (
    (name === null || typeof name === 'string') &&
    [drunkAt, centiliters, alcoholByVolume].every((figure) => typeof figure === 'number')
  )
}

const choiceOf = (kept: object): string | null =>
  'choice' in kept && typeof kept.choice === 'string' ? kept.choice : null

function logIn(kept: unknown): DrinkLog {
  if (!isObject(kept) || !('weight' in kept) || !('drinks' in kept)) return EMPTY_LOG
  const { weight, drinks } = kept
  if ((weight !== null && typeof weight !== 'number') || !Array.isArray(drinks)) return EMPTY_LOG
  const readable: readonly unknown[] = drinks
  return {
    weight,
    drinks: readable
      .filter((drink) => isDrunkBeer(drink))
      .map((drink) => Object.assign(drink, { choice: choiceOf(drink) })),
  }
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export function readDrinkLog(): DrinkLog {
  const { weight, drinks } = logIn(parse(readKept(DRINK_LOG) ?? 'null'))
  return { weight, drinks: drinks.filter(({ drunkAt }) => Date.now() - drunkAt < LIFETIME_MS) }
}

export const writtenLog = (log: DrinkLog) => ({ [DRINK_LOG]: JSON.stringify(log) })

export const keepDrinkLog = (log: DrinkLog) => keep(DRINK_LOG, JSON.stringify(log))

export const forgetDrinkLog = () => forget(DRINK_LOG)

export function eraseOldDrinks(): void {
  if (readKept(DRINK_LOG) !== null) keepDrinkLog(readDrinkLog())
}
