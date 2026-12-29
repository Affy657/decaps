import { describe, expect, it } from 'vitest'
import { ownedBeerOf, seriesOf } from './testSeries'
import { advancedBy, crateOf, fillAll, fillSeries, holding } from './filledSeries'

const beersOf = (count: number, start = 0) =>
  Array.from({ length: count }, (_, place) => `beer-${start + place}`)

const owning = (...ids: string[]) => ids.map((id) => ownedBeerOf(id))

describe('fillSeries', () => {
  it('puts each beer of the collection at its place, and keeps the missing ones', () => {
    const filled = fillSeries(seriesOf('trio', ['a', 'b', 'c']), owning('c', 'a', 'z'))

    expect(filled.places.map(({ beer, owned }) => [beer.id, owned?.id])).toEqual([
      ['a', 'a'],
      ['b', undefined],
      ['c', 'c'],
    ])
    expect(filled).toMatchObject({ found: 2, isComplete: false })
  })

  it('is complete once every beer is found', () => {
    expect(fillSeries(seriesOf('duo', ['a', 'b']), owning('a', 'b')).isComplete).toBe(true)
  })
})

describe('fillAll', () => {
  it('starts with the closest to the end, then the complete ones, then those to start', () => {
    const series = [
      seriesOf('to-start', ['x', 'y']),
      seriesOf('full', ['a', 'b']),
      seriesOf('half', ['a', 'x']),
      seriesOf('nearly', ['a', 'b', 'x']),
      seriesOf('also-half', ['b', 'y']),
    ]

    expect(fillAll(series, owning('a', 'b')).map(({ id }) => id)).toEqual([
      'nearly',
      'half',
      'also-half',
      'full',
      'to-start',
    ])
  })
})

describe('crateOf', () => {
  it('shows a short series as it is', () => {
    const { places } = fillSeries(seriesOf('trio', ['a', 'b', 'c']), owning('b'))
    expect(crateOf(places)).toEqual(places)
  })

  it.each([
    [0, 0],
    [1, 1],
    [12, 4],
    [23, 7],
    [24, 8],
  ])('keeps the look of a long series with %i beers found', (found, shown) => {
    const { places } = fillSeries(seriesOf('long', beersOf(24)), owning(...beersOf(found)))
    const crate = crateOf(places)
    expect(crate).toHaveLength(8)
    expect(crate.filter(({ owned }) => owned !== undefined)).toHaveLength(shown)
  })
})

describe('holding', () => {
  it('finds the series that a beer belongs to', () => {
    const series = [seriesOf('other', ['x', 'y']), seriesOf('mine', ['x', 'new'])]

    expect(holding(ownedBeerOf('new'), series).map(({ id }) => id)).toEqual(['mine'])
  })
})

describe('advancedBy', () => {
  it('counts a new beer even before the collection knows it, the closest to the end first', () => {
    const series = [seriesOf('half', ['a', 'new', 'x', 'y']), seriesOf('full', ['a', 'new'])]

    expect(
      advancedBy(ownedBeerOf('new'), series, owning('a')).map(({ id, found }) => [id, found]),
    ).toEqual([
      ['full', 2],
      ['half', 2],
    ])
  })
})
