import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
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

const cratesShown = () => {
  const list = screen.queryByRole('list', { name: 'Séries' })
  return list === null ? [] : within(list).getAllByRole('link')
}
const titlesShown = () => cratesShown().map(({ ariaLabel }) => ariaLabel?.replace(/, .*/, ''))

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

function openAt(
  address: string,
  answer: () => Response,
  owned: readonly string[] | readonly OwnedBeer[],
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

  it('keeps a short list free of tools', async () => {
    openAt(`${PATHS.series}?category=brand`, answering([TRIO]), [])
    expect(await screen.findByRole('link', { name: 'Les 8,6, 0 sur 3' })).toBeInTheDocument()
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Trier' })).not.toBeInTheDocument()
  })

  it('shows the series of a category, then all of them again', async () => {
    const { container } = openAt(PATHS.series, answering(MANY), [])
    const chips = within(await screen.findByRole('group', { name: 'Catégories' }))
    expect(chips.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'Toutes 13',
      'Marques 2',
      'Voyages 1',
      'Thèmes 10',
    ])
    expect(await axe(container)).toHaveNoViolations()

    await userEvent.click(chips.getByRole('button', { name: 'Marques 2' }))
    expect(chips.getByRole('button', { name: 'Marques 2', pressed: true })).toBeInTheDocument()
    expect(titlesShown()).toEqual(['Série 0', 'Série 1'])

    await userEvent.click(chips.getByRole('button', { name: 'Marques 2' }))
    expect(chips.getByRole('button', { name: 'Toutes 13', pressed: true })).toBeInTheDocument()
    expect(titlesShown()).toHaveLength(13)
  })

  it('opens on the category and the order of its address', async () => {
    openAt(`${PATHS.series}?category=brand&order=newest`, answering(MANY), [])
    await screen.findByRole('group', { name: 'Catégories' })
    expect(titlesShown()).toEqual(['Série 1', 'Série 0'])
  })

  it('ignores an address that means nothing', async () => {
    openAt(`${PATHS.series}?category=nowhere&order=sideways`, answering(MANY), [])
    await screen.findByRole('group', { name: 'Catégories' })
    expect(titlesShown()).toHaveLength(13)
  })

  it('shows every series when no series is left in the category of its address', async () => {
    openAt(`${PATHS.series}?category=style`, answering(MANY), [])
    const chips = within(await screen.findByRole('group', { name: 'Catégories' }))
    expect(chips.getByRole('button', { name: 'Toutes 13', pressed: true })).toBeInTheDocument()
    expect(titlesShown()).toHaveLength(13)
  })

  it('searches in every category, and goes back to the chosen one', async () => {
    openAt(`${PATHS.series}?category=brand`, answering(MANY), [])
    await userEvent.click(await screen.findByRole('button', { name: 'Chercher une série' }))
    expect(screen.getByRole('searchbox')).toHaveFocus()
    expect(titlesShown()).toHaveLength(2)
    await userEvent.type(screen.getByRole('searchbox'), 'série 12')
    expect(titlesShown()).toEqual(['Série 12'])

    await userEvent.type(screen.getByRole('searchbox'), '0000')
    expect(titlesShown()).toEqual([])
    expect(screen.getAllByText('Aucune série à ce nom')).not.toHaveLength(0)

    await userEvent.click(screen.getByRole('button', { name: 'Fermer la recherche' }))
    expect(titlesShown()).toEqual(['Série 0', 'Série 1'])
    expect(screen.getByRole('button', { name: 'Chercher une série' })).toHaveFocus()
  })

  it('sorts the series', async () => {
    openAt(PATHS.series, answering(MANY), [])
    await userEvent.click(await screen.findByRole('button', { name: 'Trier' }))
    const orders = within(screen.getByRole('dialog', { name: 'Trier' }))
    expect(orders.getByRole('radio', { name: 'Plus avancées' })).toBeChecked()
    await userEvent.click(orders.getByRole('radio', { name: 'Plus récentes' }))
    await userEvent.click(orders.getByRole('button', { name: 'Fermer' }))
    expect(titlesShown().slice(0, 2)).toEqual(['Série 12', 'Série 11'])
  })

  it('shows my beers that exist in several formats, and what is left to find', async () => {
    const { container } = openAt(PATHS.series, answering(MANY), IN_SEVERAL_FORMATS)
    const chips = within(await screen.findByRole('group', { name: 'Catégories' }))
    expect(chips.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'Toutes 13',
      'Marques 2',
      'Voyages 1',
      'Thèmes 10',
      'Formats 3',
    ])
    expect(titlesShown()).toHaveLength(13)

    await userEvent.click(chips.getByRole('button', { name: 'Formats 3' }))
    expect(cratesShown().map((link) => [link.ariaLabel, link.getAttribute('href')])).toEqual([
      ['Bière c, 1 sur 2', '/app/collection/c'],
      ['Bière a, 1 sur 3', '/app/collection/a'],
      ['Bière b, tous les formats', '/app/collection/b'],
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('searches among the beers once their formats are shown', async () => {
    openAt(`${PATHS.series}?category=formats&order=newest`, answering(MANY), IN_SEVERAL_FORMATS)
    await userEvent.click(await screen.findByRole('button', { name: 'En savoir plus : Séries' }))
    expect(screen.getByText(/bières qui existent en plusieurs formats/)).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('button', { name: 'Chercher une bière' }))
    expect(titlesShown()).toEqual(['Bière c', 'Bière b', 'Bière a'])
    await userEvent.type(screen.getByRole('searchbox'), 'b')
    await userEvent.type(screen.getByRole('searchbox'), 'ière a')
    expect(titlesShown()).toEqual(['Bière a'])
    await userEvent.type(screen.getByRole('searchbox'), '0000')
    expect(screen.getAllByText('Aucune bière à ce nom')).not.toHaveLength(0)
  })

  it('offers no formats when none of my beers has several', async () => {
    openAt(`${PATHS.series}?category=formats`, answering(MANY), ['a'])
    await screen.findByRole('group', { name: 'Catégories' })
    expect(screen.queryByRole('button', { name: /Formats/ })).not.toBeInTheDocument()
    expect(titlesShown()).toHaveLength(13)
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
