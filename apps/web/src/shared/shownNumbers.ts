import type { Statistic } from './domain/statistic'
import { isNumber } from './guards'
import { forget, keep, readKeptData } from './storage'

const SHOWN_NUMBERS = 'shown-numbers'

export type RankingScope = 'friends' | 'world'

export type NumberName =
  | 'beers'
  | 'profileBeers'
  | 'profileFormats'
  | 'profileSeries'
  | 'profileExtras'
  | 'level'
  | 'experience'
  | `${RankingScope}${'Rank' | 'Score'}-${Statistic}`
  | 'friendsTileRank'
  | 'worldTileRank'

type ShownNumbers = Readonly<Partial<Record<NumberName, number>>>

function readShownNumbers(): object {
  const kept = readKeptData(SHOWN_NUMBERS)
  return typeof kept === 'object' && kept !== null ? kept : {}
}

export const NO_NUMBER = { [SHOWN_NUMBERS]: null }

export const writtenNumbers = (numbers: ShownNumbers) => ({
  [SHOWN_NUMBERS]: JSON.stringify(numbers),
})

export function readShownNumber(name: NumberName): number | null {
  const shown: unknown = Reflect.get(readShownNumbers(), name)
  return isNumber(shown) ? shown : null
}

export const keepShownNumber = (name: NumberName, value: number): void =>
  keep(SHOWN_NUMBERS, JSON.stringify({ ...readShownNumbers(), [name]: value }))

export const forgetShownNumbers = () => forget(SHOWN_NUMBERS)
