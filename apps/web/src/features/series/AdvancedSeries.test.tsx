import { QueryClient } from '@tanstack/react-query'
import { act, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { COLLECTION_KEY } from '@/features/collection/collectionCache'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { Series } from '@/shared/api/client'
import { stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { withTexts } from '@/shared/test/withTexts'
import { AdvancedSeries } from './AdvancedSeries'
import { seriesOf } from './testSeries'
import { SERIES_KEY } from './useSeries'

function renderAfterAdding(series: readonly Series[] | undefined, isOwned = true) {
  const client = new QueryClient()
  const { beers, ...rest } = collectionOf(ownedBeer({ id: 'owned' }))
  client.setQueryData(COLLECTION_KEY, { ...rest, beers: beers.map(toCollectedBeer) })
  client.setQueryData(SERIES_KEY, series)
  const Client = withClient(client)
  render(
    <MemoryRouter>
      <Client>
        {withTexts(
          <main>
            <AdvancedSeries beerId="new" isOwned={isOwned} />
          </main>,
        )}
      </Client>
    </MemoryRouter>,
  )
  return client
}

const advances = (name: string) =>
  within(screen.getByRole('list', { name }))
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')])

describe('AdvancedSeries', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('names the series that the beer fills, the closest to the end first', async () => {
    renderAfterAdding([
      seriesOf('elsewhere', ['x', 'y']),
      seriesOf('long', ['x', 'y', 'new']),
      seriesOf('full', ['new', 'owned']),
    ])
    expect(advances('Tes albums avancent')).toEqual([
      ['Série full Album complet !', '/app/series/full'],
      ['Série long 1 sur 3', '/app/series/long'],
    ])
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('leads nowhere before the beer is added', () => {
    renderAfterAdding([seriesOf('second', ['new', 'a'])], false)
    expect(screen.getByRole('listitem')).toHaveTextContent('Série second 1 sur 2')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('names three series at most', () => {
    renderAfterAdding([
      seriesOf('fifth', ['new', 'a', 'b', 'c', 'd']),
      seriesOf('fourth', ['new', 'a', 'b', 'c']),
      seriesOf('third', ['new', 'a', 'b']),
      seriesOf('second', ['new', 'a']),
    ])
    expect(advances('Tes albums avancent').map(([, address]) => address)).toEqual([
      '/app/series/second',
      '/app/series/third',
      '/app/series/fourth',
    ])
  })

  it('speaks of a single series', () => {
    renderAfterAdding([seriesOf('second', ['new', 'a'])])
    expect(advances('Ton album avance')).toHaveLength(1)
  })

  it('says nothing when no series holds the beer', () => {
    renderAfterAdding([seriesOf('elsewhere', ['x', 'y'])])
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('asks for nothing, and pushes nothing when the series arrive too late', async () => {
    const requests = stubApi({})
    const client = renderAfterAdding(undefined)
    await act(async () => {
      client.setQueryData(SERIES_KEY, [seriesOf('second', ['new', 'a'])])
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(requests).toEqual([])
  })
})
