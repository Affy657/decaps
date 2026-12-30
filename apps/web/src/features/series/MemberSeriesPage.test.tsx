import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { memberBeerWith, profileWith } from '@/features/friends/testFriends'
import type { MemberBeer, Series } from '@/shared/api/client'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { memberSeriesPath, PATHS } from '@/shared/paths'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { MemberOneSeriesPage } from './MemberOneSeriesPage'
import { MemberSeriesPage } from './MemberSeriesPage'
import { seriesOf } from './testSeries'

const ADDRESS = memberSeriesPath('Lucas')
const FULL = seriesOf('full', ['a'])
const STARTED = seriesOf('started', ['a', 'b', 'x'])
const UNTOUCHED = seriesOf('untouched', ['x', 'y'])
const MANY = Array.from({ length: 9 }, (_, place) => seriesOf(`${place}`, ['a', 'x']))

const SEVERAL_FORMATS = (['bottle33', 'can50'] as const).map((format) => ({
  format,
  volumeCentiliters: null,
  addedAt: '2026-12-01T20:00:00Z',
}))

const LUCAS_BEERS = [
  memberBeerWith({ id: 'a', formats: SEVERAL_FORMATS }),
  memberBeerWith({ id: 'b' }),
]

const answering = (beers: readonly MemberBeer[]) => () => Response.json(beers)

function openAt(address: string, series: readonly Series[], answer = answering(LUCAS_BEERS)) {
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    ...Object.fromEntries(
      ['Lucas', 'lucas'].flatMap((name) => [
        [`GET /members/${name}`, () => Response.json(profileWith())],
        [`GET /members/${name}/collection`, answer],
      ]),
    ),
    'GET /series': () => Response.json(series),
    'GET /me/wishes': () => Response.json([]),
  })
  const router = createMemoryRouter(
    [
      {
        path: `${PATHS.members}/:username/series`,
        loader: loadPageTexts,
        Component: MemberSeriesPage,
      },
      {
        path: `${PATHS.members}/:username/series/:seriesId`,
        loader: loadPageTexts,
        Component: MemberOneSeriesPage,
      },
      { path: `${PATHS.members}/:username`, element: 'Profile of Lucas' },
    ],
    { initialEntries: [address] },
  )
  return render(withApp(<RouterProvider router={router} />))
}

const cratesIn = (name: string) =>
  within(screen.getByRole('list', { name }))
    .getAllByRole('link')
    .map(({ ariaLabel }) => ariaLabel)

describe('MemberSeriesPage', () => {
  beforeEach(() => keepLanguageChoice('fr'))
  afterEach(() => vi.unstubAllGlobals())

  it('shows only the series that the member has started, without the formats', async () => {
    const { container } = openAt(ADDRESS, [UNTOUCHED, FULL, STARTED])
    expect(await screen.findByRole('list', { name: 'Thèmes' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Albums de Lucas', level: 1 })).toBeInTheDocument()
    expect(cratesIn('Thèmes')).toEqual(['Série started, 2 sur 3', 'Série full, complète'])
    expect(screen.queryByRole('link', { name: /^Formats/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Thèmes/ })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('opens the rest of a shelf without leaving the member', async () => {
    openAt(ADDRESS, [...MANY, UNTOUCHED])
    const more = await screen.findByRole('link', { name: /^Thèmes/ })
    expect(more).toHaveAttribute('href', '/app/members/Lucas/series?category=theme')
    await userEvent.click(more)
    expect(await screen.findByRole('heading', { name: 'Thèmes', level: 1 })).toBeInTheDocument()
    expect(cratesIn('Séries')).toHaveLength(9)
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(await screen.findByRole('heading', { name: 'Albums de Lucas' })).toBeInTheDocument()
  })

  it('opens a series on the beers of the member, not on mine', async () => {
    const { container } = openAt(ADDRESS, [STARTED])
    await userEvent.click(await screen.findByRole('link', { name: 'Série started, 2 sur 3' }))
    expect(await screen.findByRole('heading', { name: 'La caisse de Lucas' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2 sur 3')
    expect(screen.getAllByRole('link', { name: /à trouver$/ })).toHaveLength(1)
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(await screen.findByRole('heading', { name: 'Albums de Lucas' })).toBeInTheDocument()
  })

  it('reads the collection once, however the address writes the name', async () => {
    const read = vi.fn(answering(LUCAS_BEERS))
    openAt(memberSeriesPath('lucas'), [FULL], read)
    expect(await screen.findByRole('list', { name: 'Thèmes' })).toBeInTheDocument()
    expect(read).toHaveBeenCalledTimes(1)
  })

  it('has no page for the formats of the member', async () => {
    openAt(`${ADDRESS}?category=formats`, [FULL])
    expect(await screen.findByRole('heading', { name: 'Albums de Lucas' })).toBeInTheDocument()
  })

  it('says that the member has started no series', async () => {
    openAt(ADDRESS, [UNTOUCHED])
    expect(await screen.findByRole('heading', { name: 'Pas encore d’album' })).toBeInTheDocument()
  })

  it('says that the collection of the member cannot be read', async () => {
    openAt(ADDRESS, [FULL], refusal(500, 'unexpected'))
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('goes back to the profile of the member', async () => {
    openAt(ADDRESS, [FULL])
    await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(await screen.findByText('Profile of Lucas')).toBeInTheDocument()
  })
})
