import type { SeriesCategory } from '@/shared/api/client'
import { missingShare, type FilledSeries } from './filledSeries'

const STARTED = 0
const COMPLETE = 1
const TO_START = 2

export const SERIES_CATEGORIES = [
  'brand',
  'style',
  'region',
  'theme',
] as const satisfies readonly SeriesCategory[]

export const SERIES_ORDERS = ['progress', 'newest', 'name', 'shortest'] as const
export type SeriesOrder = (typeof SERIES_ORDERS)[number]

type NameOf = (series: FilledSeries) => string

function stageOf({ found, isComplete }: FilledSeries): number {
  if (isComplete) return COMPLETE
  return found > 0 ? STARTED : TO_START
}

const SORTED: Record<
  SeriesOrder,
  (oldestFirst: readonly FilledSeries[], nameOf: NameOf) => readonly FilledSeries[]
> = {
  progress: (series) =>
    series.toSorted(
      (one, other) => stageOf(one) - stageOf(other) || missingShare(one) - missingShare(other),
    ),
  newest: (series) => series.toReversed(),
  name: (series, nameOf) =>
    series.toSorted((one, other) => nameOf(one).localeCompare(nameOf(other))),
  shortest: (series) => series.toSorted((one, other) => one.places.length - other.places.length),
}

export const sortSeries = (
  oldestFirst: readonly FilledSeries[],
  order: SeriesOrder,
  nameOf: NameOf,
): readonly FilledSeries[] => SORTED[order](oldestFirst, nameOf)

export const countByCategory = (series: readonly FilledSeries[]) =>
  SERIES_CATEGORIES.map((category) => ({
    category,
    count: series.filter((one) => one.category === category).length,
  })).filter(({ count }) => count > 0)
