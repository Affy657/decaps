import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { Series } from '@/shared/api/client'
import { PATHS, seriesPath } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { AllSeriesPage } from './AllSeriesPage'
import { SeriesPage } from './SeriesPage'
import { seriesOf, shownBeerOf } from './testSeries'

const TRIO: Series = {
  ...seriesOf('trio', ['a', 'b', 'c']),
  title: { french: 'Les 8,6', english: 'The 8.6 family' },
  story: { french: 'Trois sœurs.', english: 'Three sisters.' },
}

const answering = (series: readonly Series[]) => () => Response.json(series)

function openAt(address: string, answer: () => Response, owned: readonly string[]) {
  stubApi({
    'GET /series': answer,
    'GET /me/collection': () =>
      Response.json(collectionOf(...owned.map((id) => ownedBeer({ id, name: `Bière ${id}` })))),
    'GET /me/wishes': () => Response.json([shownBeerOf('b')]),
  })
  const router = createMemoryRouter(
    [
      { path: PATHS.series, Component: AllSeriesPage },
      { path: seriesPath(':seriesId'), Component: SeriesPage },
    ],
    { initialEntries: [address] },
  )
  return render(withApp(<RouterProvider router={router} />))
}

describe('AllSeriesPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('tells how far each series is, the closest to the end first', async () => {
    const { container } = openAt(
      PATHS.series,
      answering([seriesOf('later', ['x', 'y']), seriesOf('full', ['a']), TRIO]),
      ['a', 'c'],
    )
    const list = within(await screen.findByRole('list', { name: 'Séries' }))
    expect(
      list.getAllByRole('link').map((link) => [link.ariaLabel, link.getAttribute('href')]),
    ).toEqual([
      ['Les 8,6, 2 sur 3', '/app/series/trio'],
      ['Série full, complète', '/app/series/full'],
      ['Série later, 0 sur 2', '/app/series/later'],
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that the first series are on their way', async () => {
    openAt(PATHS.series, answering([]), [])
    expect(
      await screen.findByRole('heading', { name: 'Les caisses sont vides' }),
    ).toBeInTheDocument()
  })

  it('finds a series in a long list', async () => {
    const many = Array.from({ length: 13 }, (_, place) => seriesOf(`${place}`, ['x', 'y']))
    openAt(PATHS.series, answering(many), [])
    await userEvent.type(await screen.findByRole('searchbox'), 'série 12')
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('reads the series again after a failure', async () => {
    let answer = refusal(500, 'unexpected')
    openAt(PATHS.series, () => answer(), [])
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    answer = answering([TRIO])
    await userEvent.click(retry)
    expect(await screen.findByRole('link', { name: 'Les 8,6, 0 sur 3' })).toBeInTheDocument()
  })
})

describe('SeriesPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the beers found and those to find in the order of the series', async () => {
    const { container } = openAt(seriesPath('trio'), answering([TRIO]), ['a'])
    expect(await screen.findByRole('heading', { name: 'Les 8,6' })).toHaveFocus()
    expect(screen.getByRole('heading', { name: 'Plus que 2' })).toBeInTheDocument()
    await screen.findByRole('link', { name: 'Bière b, à trouver, dans ta liste d’envies' })
    expect(
      screen.getAllByRole('link').map((link) => [link.ariaLabel, link.getAttribute('href')]),
    ).toEqual([
      [expect.stringMatching(/^Bière a/), '/app/collection/a'],
      ['Bière b, à trouver, dans ta liste d’envies', '/app/collection/b'],
      ['Bière c, à trouver', '/app/collection/c'],
    ])
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 sur 3')
    expect(screen.getByRole('heading', { name: 'Pourquoi celles-là ?' })).toBeInTheDocument()
    expect(screen.getByText('Trois sœurs.')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    [[], '3 bières à trouver'],
    [['a', 'b'], 'Plus qu’une'],
    [['a', 'b', 'c'], 'Caisse pleine !'],
  ])('says what remains with %j', async (owned, heading) => {
    openAt(seriesPath('trio'), answering([TRIO]), owned)
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it('leads to the others when the series is gone', async () => {
    openAt(seriesPath('gone'), answering([TRIO]), [])
    expect(await screen.findByRole('link', { name: 'Voir toutes les séries' })).toHaveAttribute(
      'href',
      '/app/series',
    )
  })
})
