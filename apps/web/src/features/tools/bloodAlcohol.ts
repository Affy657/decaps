import { alcoholGramsIn } from '@/shared/domain/alcohol'
import type { DrunkBeer } from '@/shared/drinkLog'

export const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS
const DANGEROUS_LEVEL = 3
const SMALLEST_HIGHEST_LEVEL = 0.1
const ROUNDING_MARGIN = 1e-9
const CLOCK_TIME = /^(\d{2}):(\d{2})/

type Body = { readonly litersPerKilogram: number; readonly removedPerHour: number }

const LOWEST_AVERAGE: Body = { litersPerKilogram: 0.6, removedPerHour: 0.15 }
const HIGHEST_AVERAGE: Body = { litersPerKilogram: 0.5, removedPerHour: 0.1 }

export type TimedDrink = Omit<DrunkBeer, 'name' | 'choice'>

export type LevelRange = { readonly lowest: number; readonly highest: number }

type Weighing = { readonly weight: number; readonly now: number }

type Moment = { readonly level: number; readonly at: number }

function levelAfter(drinks: readonly TimedDrink[], { weight, now }: Weighing, body: Body): number {
  const wait = ({ level, at }: Moment, until: number) =>
    Math.max(0, level - (Math.max(0, until - at) / HOUR_MS) * body.removedPerHour)
  const last = drinks
    .toSorted((one, other) => one.drunkAt - other.drunkAt)
    .reduce<Moment>(
      (moment, drink) => ({
        level:
          wait(moment, drink.drunkAt) + alcoholGramsIn(drink) / (weight * body.litersPerKilogram),
        at: drink.drunkAt,
      }),
      { level: 0, at: 0 },
    )
  return wait(last, now)
}

const roundedDown = (level: number) => Math.floor(level * 10 + ROUNDING_MARGIN) / 10
const roundedUp = (level: number) => Math.ceil(level * 10 - ROUNDING_MARGIN) / 10

export function estimateFrom(
  drinks: readonly TimedDrink[],
  weight: number | null,
  now: number,
): LevelRange | null {
  if (weight === null || drinks.length === 0) return null
  const lowest = roundedDown(levelAfter(drinks, { weight, now }, LOWEST_AVERAGE))
  const highest = roundedUp(levelAfter(drinks, { weight, now }, HIGHEST_AVERAGE))
  return { lowest, highest: Math.max(highest, SMALLEST_HIGHEST_LEVEL) }
}

export const isDangerous = ({ highest }: LevelRange): boolean => highest > DANGEROUS_LEVEL

export const isStillRising = (drinks: readonly TimedDrink[], now: number): boolean =>
  drinks.some(({ drunkAt }) => now - drunkAt < HOUR_MS)

export function drunkAtIn(time: string, now: number): number | null {
  const [, hours, minutes] = CLOCK_TIME.exec(time) ?? []
  if (hours === undefined || minutes === undefined) return null
  const today = new Date(now).setHours(Number(hours), Number(minutes), 0, 0)
  return today > now ? new Date(now - DAY_MS).setHours(Number(hours), Number(minutes), 0, 0) : today
}

export function timeOf(moment: number): string {
  const date = new Date(moment)
  return [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':')
}
