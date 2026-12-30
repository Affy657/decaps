import type { SeriesCategory } from '@/shared/api/client'
import type { ShownCrate } from './crates'
import { missingShare } from './filledSeries'

const STARTED = 0
const COMPLETE = 1
const TO_START = 2

const SERIES_CATEGORIES = [
  'brand',
  'style',
  'region',
  'theme',
] as const satisfies readonly SeriesCategory[]

export const CRATE_CATEGORIES = [...SERIES_CATEGORIES, 'formats'] as const
export type CrateCategory = (typeof CRATE_CATEGORIES)[number]

export const SERIES_ORDERS = ['progress', 'newest', 'name', 'shortest'] as const
export type SeriesOrder = (typeof SERIES_ORDERS)[number]

type Crates = readonly ShownCrate[]

function stageOf({ found, isComplete }: ShownCrate): number {
  if (isComplete) return COMPLETE
  return found > 0 ? STARTED : TO_START
}

const SORTED: Record<SeriesOrder, (oldestFirst: Crates) => Crates> = {
  progress: (crates) =>
    crates.toSorted(
      (one, other) => stageOf(one) - stageOf(other) || missingShare(one) - missingShare(other),
    ),
  newest: (crates) => crates.toReversed(),
  name: (crates) => crates.toSorted((one, other) => one.title.localeCompare(other.title)),
  shortest: (crates) => crates.toSorted((one, other) => one.places.length - other.places.length),
}

export const sortCrates = (oldestFirst: Crates, order: SeriesOrder): Crates =>
  SORTED[order](oldestFirst)

export const countByCategory = (crates: Crates) =>
  CRATE_CATEGORIES.map((category) => ({
    category,
    held: crates.filter((one) => one.category === category),
  }))
    .filter(({ held }) => held.length > 0)
    .map(({ category, held }) => ({
      category,
      complete: held.filter(({ isComplete }) => isComplete).length,
    }))
