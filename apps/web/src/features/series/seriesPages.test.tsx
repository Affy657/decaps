import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { breweryIn } from '@/features/breweries/testBreweries'
import type { OwnedBeer, Series, SeriesCategory } from '@/shared/api/client'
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

const CATEGORIES: readonly SeriesCategory[] = ['brand', 'brand', 'region']
const MANY = Array.from({ length: 13 }, (_, place) => ({
  ...seriesOf(`${place}`, ['x', 'y']),
  category: CATEGORIES[place] ?? 'theme',
}))

const cratesIn = (name: string) => {
  const list = screen.queryByRole('list', { name })
  const crates = list === null ? [] : within(list).getAllByRole('link')
  return crates.map((link) => [link.ariaLabel, link.getAttribute('href')])
}
const titlesShown = () => cratesIn('Albums').map(([name]) => name?.replace(/, .*/, ''))

const answering = (series: readonly Series[]) => () => Response.json(series)

const collected = (facts: Partial<OwnedBeer> & { readonly id: string }) =>
  ownedBeer({ name: `Bière ${facts.id}`, ...facts })

const IN_SEVERAL_FORMATS = [
  collected({ id: 'a', knownFormats: ['bottle33', 'can50', 'bottle75'] }),
  collected({
    id: 'b',
    addedAt: '2026-12-02T20:00:00Z',
    formats: (['bottle33', 'can50'] as const).map((format) => ({
      format,
      volumeCentiliters: null,
      addedAt: '2026-12-02T20:00:00Z',
      correctableCode: null,
    })),
  }),
  collected({
    id: 'c',
    addedAt: '2026-12-03T20:00:00Z',
    knownFormats: ['bottle33', 'can50'],
  }),
  collected({ id: 'd' }),
]

function answerWith(
  answer: () => Response,
  owned: readonly string[] | readonly OwnedBeer[],
  breweries = [breweryIn('Lille', 'Fable'), breweryIn('Lyon', 'Leurre')],
) {
  stubApi({
    'GET /series': answer,
    'GET /me/collection': () =>
      Response.json(
        collectionOf(
          ...owned.map((beer) => (typeof beer === 'string' ? collected({ id: beer }) : beer)),
        ),
      ),
    'GET /me/wishes': () => Response.json([shownBeerOf('b')]),
    'GET /breweries': () => Response.json(breweries),
  })
}

function openPage(address: string) {
  const router = createMemoryRouter(
    [
      { path: PATHS.series, Component: AllSeriesPage },
      { path: seriesPath(':seriesId'), Component: SeriesPage },
      { path: PATHS.breweries, element: PATHS.breweries },
      { path: PATHS.map, element: PATHS.map },
      { path: PATHS.wishes, element: PATHS.wishes },
    ],
    { initialEntries: [address] },
  )
  return render(withApp(<RouterProvider router={router} />))
}

function openAt(
  address: string,
  answer: () => Response,
  owned: readonly string[] | readonly OwnedBeer[],
) {
  answerWith(answer, owned)
  return openPage(address)
}

describe('AllSeriesPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('puts the series on one shelf for each category, the closest to the end first', async () => {
    const { container } = openAt(
      PATHS.series,
      answering([
        seriesOf('later', ['x', 'y']),
        seriesOf('full', ['a']),
        TRIO,
        { ...seriesOf('eights', ['a', 'x']), category: 'brand' },
      ]),
      ['a', 'c'],
    )
    expect(await screen.findByRole('list', { name: 'Marques' })).toBeInTheDocument()
    expect(cratesIn('Marques')).toEqual([['Série eights, 1 sur 2', '/app/series/eights']])
    expect(cratesIn('Thèmes')).toEqual([
      ['Les 8,6, 2 sur 3', '/app/series/trio'],
      ['Série full, complet', '/app/series/full'],
      ['Série later, 0 sur 2', '/app/series/later'],
    ])
    expect(screen.queryByRole('link', { name: /^Styles/ })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('counts what I completed on each shelf, and never how much there is', async () => {
    openAt(
      PATHS.series,
      answering([
        { ...seriesOf('one', ['a']), category: 'brand' },
        { ...seriesOf('two', ['a', 'c']), category: 'brand' },
        { ...seriesOf('started', ['a', 'x']), category: 'brand' },
        TRIO,
      ]),
      ['a', 'c', 'fable blonde'],
    )
    expect(await screen.findByRole('link', { name: 'Marques, 2 complets' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Brasseries, 1 trouvée' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Envies 1' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Albums', level: 1 })).toBeInTheDocument()
    const shelves = screen.getAllByRole('heading', { level: 2 })
    expect(shelves.map((shelf) => shelf.textContent)).toEqual([
      'Marques 2',
      'Thèmes',
      'Envies 1',
      'Brasseries 1',
      'Carte des brasseries',
    ])
  })

  it('shows the first series of a long shelf, whose name leads to them all', async () => {
    openAt(PATHS.series, answering(MANY), [])
    await userEvent.click(await screen.findByRole('link', { name: 'Thèmes' }))
    expect(await screen.findByRole('heading', { name: 'Thèmes', level: 1 })).toBeInTheDocument()
    expect(titlesShown()).toHaveLength(10)
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(await screen.findByRole('heading', { name: 'Albums', level: 1 })).toBeInTheDocument()
    expect(cratesIn('Thèmes')).toHaveLength(8)
  })

  it('ends with the beers that I would like to taste', async () => {
    openAt(PATHS.series, answering([TRIO]), [])
    expect(await screen.findByRole('link', { name: 'Envies 1' })).toHaveAttribute(
      'href',
      '/app/wishes',
    )
    expect(cratesIn('Liste d’envies')).toEqual([['Bière b', '/app/collection/b']])
  })

  it('shows the first breweries on a shelf, those found first', async () => {
    openAt(PATHS.series, answering([TRIO]), ['leurre blonde'])
    expect(await screen.findByRole('link', { name: 'Brasseries, 1 trouvée' })).toHaveAttribute(
      'href',
      '/app/breweries',
    )
    expect(cratesIn('Brasseries')).toEqual([
      ['Leurre, 1 bière', '/app/breweries/leurre'],
      ['Fable, à trouver', '/app/breweries/fable'],
    ])
  })

  it('stops the shelf of the breweries at eight', async () => {
    const many = Array.from({ length: 12 }, (_, place) => breweryIn('Lille', `Fable ${place}`))
    answerWith(answering([TRIO]), [], many)
    openPage(PATHS.series)
    expect(await screen.findByRole('list', { name: 'Brasseries' })).toBeInTheDocument()
    expect(cratesIn('Brasseries')).toHaveLength(8)
  })

  it('ends with the map of the breweries', async () => {
    openAt(PATHS.series, answering([TRIO]), [])
    expect(await screen.findByRole('link', { name: 'Carte des brasseries' })).toHaveAttribute(
      'href',
      '/app/map',
    )
    expect(await screen.findAllByText('?')).toHaveLength(2)
  })

  it.each([
    ['Carte des brasseries', PATHS.map],
    ['Liste d’envies', PATHS.wishes],
  ])('leads to « %s » from the top of the page', async (name, address) => {
    openAt(PATHS.series, answering([]), [])
    await userEvent.click(await screen.findByRole('button', { name }))
    expect(await screen.findByText(address)).toBeInTheDocument()
  })

  it('says that the first series are on their way', async () => {
    openAt(PATHS.series, answering([]), [])
    expect(await screen.findByRole('heading', { name: 'Pas encore d’album' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Albums', level: 1 })).toBeInTheDocument()
  })

  it('opens on the category and the order of its address', async () => {
    openAt(`${PATHS.series}?category=brand&order=newest`, answering(MANY), [])
    await screen.findByRole('list', { name: 'Albums' })
    expect(titlesShown()).toEqual(['Série 1', 'Série 0'])
  })

  it('shows every shelf for an address that means nothing', async () => {
    openAt(`${PATHS.series}?category=nowhere&order=sideways`, answering(MANY), [])
    expect(await screen.findByRole('list', { name: 'Marques' })).toBeInTheDocument()
  })

  it('searches in every category, and goes back to the chosen one', async () => {
    openAt(`${PATHS.series}?category=brand`, answering(MANY), [])
    await screen.findByRole('list', { name: 'Albums' })
    await userEvent.click(screen.getByRole('button', { name: 'Chercher un album' }))
    expect(screen.getByRole('searchbox')).toHaveFocus()
    expect(titlesShown()).toHaveLength(2)
    await userEvent.type(screen.getByRole('searchbox'), 'série 1')
    await userEvent.click(screen.getByRole('button', { name: 'Série 12, 1 résultat' }))
    expect(titlesShown()).toEqual(['Série 12'])

    await userEvent.type(screen.getByRole('searchbox'), '0000')
    expect(titlesShown()).toEqual([])
    expect(screen.getAllByText('Aucun album de ce nom')).not.toHaveLength(0)

    await userEvent.click(screen.getByRole('button', { name: 'Fermer la recherche' }))
    expect(titlesShown()).toEqual(['Série 0', 'Série 1'])
    expect(screen.getByRole('button', { name: 'Chercher un album' })).toHaveFocus()
  })

  it('sorts the series of a category', async () => {
    const { container } = openAt(`${PATHS.series}?category=theme`, answering(MANY), [])
    await userEvent.click(await screen.findByRole('button', { name: 'Trier' }))
    const orders = within(screen.getByRole('dialog', { name: 'Trier' }))
    expect(orders.getByRole('radio', { name: 'Plus avancées' })).toBeChecked()
    await userEvent.click(orders.getByRole('radio', { name: 'Plus récentes' }))
    await userEvent.click(orders.getByRole('button', { name: 'Fermer' }))
    expect(titlesShown().slice(0, 2)).toEqual(['Série 12', 'Série 11'])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows my beers that exist in several formats, and what is left to find', async () => {
    openAt(PATHS.series, answering(MANY), IN_SEVERAL_FORMATS)
    await userEvent.click(await screen.findByRole('link', { name: 'Formats, 1 complet' }))
    await screen.findByRole('heading', { name: 'Formats', level: 1 })
    expect(cratesIn('Albums')).toEqual([
      ['Bière c, 1 sur 2', '/app/collection/c'],
      ['Bière a, 1 sur 3', '/app/collection/a'],
      ['Bière b, tous les formats', '/app/collection/b'],
    ])
  })

  it('explains on the shelves what a series and a format to complete are', async () => {
    openAt(PATHS.series, answering([TRIO]), IN_SEVERAL_FORMATS)
    await userEvent.click(await screen.findByRole('button', { name: 'En savoir plus : Thèmes' }))
    expect(screen.getByText(/^Un album, ce sont des bières/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'En savoir plus : Formats' }))
    expect(screen.getByText(/bières qui existent en plusieurs formats/)).toBeInTheDocument()
  })

  it('searches among the beers once their formats are shown', async () => {
    openAt(`${PATHS.series}?category=formats&order=newest`, answering(MANY), IN_SEVERAL_FORMATS)
    await userEvent.click(await screen.findByRole('button', { name: 'Chercher une bière' }))
    expect(titlesShown()).toEqual(['Bière c', 'Bière b', 'Bière a'])
    await userEvent.type(screen.getByRole('searchbox'), 'bière a')
    expect(screen.queryByRole('button', { name: /^Série/ })).not.toBeInTheDocument()
    expect(titlesShown()).toEqual(['Bière a'])
    await userEvent.type(screen.getByRole('searchbox'), '0000')
    expect(screen.getAllByText('Aucune bière de ce nom')).not.toHaveLength(0)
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

  it('puts a question mark on the beers that nobody found yet, and on no other', async () => {
    const beers = [shownBeerOf('a'), shownBeerOf('b'), { ...shownBeerOf('c'), isToFind: true }]
    openAt(seriesPath('trio'), answering([{ ...TRIO, beers }]), ['a'])
    expect(await screen.findByRole('link', { name: 'Bière c, à trouver' })).toHaveTextContent('?')
    expect(screen.getAllByText('?')).toHaveLength(1)
  })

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
    [['a', 'b', 'c'], 'Album complet !'],
  ])('says what remains with %j', async (owned, heading) => {
    openAt(seriesPath('trio'), answering([TRIO]), owned)
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it('leads to the others when the series is gone', async () => {
    openAt(seriesPath('gone'), answering([TRIO]), [])
    expect(await screen.findByRole('link', { name: 'Voir tous les albums' })).toHaveAttribute(
      'href',
      '/app/series',
    )
  })
})
