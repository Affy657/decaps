import { describe, expect, it } from 'vitest'
import type { SeriesCategory } from '@/shared/api/client'
import { countByCategory, sortCrates, type SeriesOrder } from './arrangedCrates'
import { PATHS } from '@/shared/paths'
import { seriesCrate } from './crates'
import { fillSeries } from './filledSeries'
import { ownedBeerOf, seriesOf } from './testSeries'

const OWNED = ['a', 'b'].map(ownedBeerOf)
const filled = (id: string, beers: readonly string[], category: SeriesCategory = 'theme') =>
  seriesCrate(fillSeries({ ...seriesOf(id, beers), category }, OWNED), id, PATHS.series)

describe('sortCrates', () => {
  const series = [
    filled('to-start', ['x', 'y']),
    filled('full', ['a', 'b']),
    filled('half', ['a', 'x', 'b', 'y', 'z', 'w']),
    filled('Écorce', ['a', 'b', 'x']),
    filled('also-half', ['b', 'x', 'y']),
  ]
  const idsBy = (order: SeriesOrder) => sortCrates(series, order).map(({ id }) => id)

  it.each<[SeriesOrder, readonly string[]]>([
    ['progress', ['Écorce', 'half', 'also-half', 'full', 'to-start']],
    ['newest', ['also-half', 'Écorce', 'half', 'full', 'to-start']],
    ['name', ['also-half', 'Écorce', 'full', 'half', 'to-start']],
    ['shortest', ['to-start', 'full', 'Écorce', 'also-half', 'half']],
  ])('sorts by %s', (order, expected) => {
    expect(idsBy(order)).toEqual(expected)
  })
})

describe('countByCategory', () => {
  it('counts the complete series of each category, and leaves out the empty categories', () => {
    const series = [
      filled('one', ['a', 'b'], 'theme'),
      filled('two', ['a', 'x'], 'brand'),
      filled('three', ['a'], 'theme'),
      filled('four', ['x', 'y'], 'theme'),
    ]
    expect(countByCategory(series)).toEqual([
      { category: 'brand', complete: 0 },
      { category: 'theme', complete: 2 },
    ])
  })
})
