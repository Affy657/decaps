import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'
import { stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { AdminLayout } from './AdminLayout'
import { CatalogPage } from './CatalogPage'
import {
  additionWith,
  beerToCompleteWith,
  claimWith,
  entryWith,
  gapsWith,
  reviewsWith,
  secondCheckWith,
} from './testReviews'

function openLayout(address: string) {
  keepLanguageChoice('fr')
  const router = createMemoryRouter(
    [
      {
        loader: loadPageTexts,
        Component: AdminLayout,
        children: [
          { path: PATHS.catalog, loader: loadPageTexts, Component: CatalogPage },
          { path: '*', Component: () => <h1>Écran</h1> },
        ],
      },
    ],
    { initialEntries: [address] },
  )
  const view = render(withApp(<RouterProvider router={router} />))
  return { ...view, address: () => router.state.location.pathname }
}

const NO_WORK = {
  'GET /admin/second-check': () => Response.json(secondCheckWith()),
  'GET /admin/reviews': () => Response.json(reviewsWith()),
  'GET /admin/catalog-gaps': () => Response.json(gapsWith()),
}

const linkTo = (name: RegExp) =>
  within(screen.getByRole('navigation', { name: 'Admin' })).getByRole('link', { name })

describe('AdminLayout', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('names every kind of work with its count, even at zero', async () => {
    stubApi({
      ...NO_WORK,
      'GET /admin/reviews': () =>
        Response.json(reviewsWith({ additions: [additionWith()], claims: [claimWith()] })),
      'GET /admin/catalog-gaps': () =>
        Response.json({
          ...gapsWith({ beers: [beerToCompleteWith()] }),
          beerCount: 1240,
          toFindCount: 563,
        }),
    })
    const { container } = openLayout('/app/admin/reviews')
    const work = within(await screen.findByRole('list', { name: 'À faire' }))
    await waitFor(() =>
      expect(work.getAllByRole('link').map((link) => link.textContent)).toEqual([
        'Tout voir',
        'Profils signalés0',
        'Nouvelles fiches1',
        'Nouveaux codes-barres0',
        'Photos envoyées0',
        'Nouvelles canettes0',
        'Codes contestés1',
        'Changements proposés0',
        'Retours des membres0',
        'Bières à compléter1\u202f240',
        'Brasseries à compléter0',
        'Bières à trouver563',
      ]),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('marks the page that is open, and leads to the others', async () => {
    stubApi(NO_WORK)
    const { address } = openLayout('/app/admin/beers/canular-cerise')
    await screen.findByRole('heading', { name: 'Écran' })
    expect(linkTo(/^Bières$/)).toHaveAttribute('aria-current', 'page')
    expect(linkTo(/^Tout voir/)).not.toHaveAttribute('aria-current')
    await userEvent.click(linkTo(/^Bières à compléter/))
    expect(address()).toBe('/app/admin/queues/incompleteBeers')
    expect(linkTo(/^Bières à compléter/)).toHaveAttribute('aria-current', 'page')
    await userEvent.click(linkTo(/^Ce qui sert$/))
    expect(address()).toBe('/app/admin/usage')
  })

  it('starts a new search from the menu', async () => {
    stubApi({
      ...NO_WORK,
      'GET /admin/beers': () =>
        Response.json(Array.from({ length: 13 }, (_, place) => entryWith({ id: `beer-${place}` }))),
    })
    openLayout('/app/admin/beers?search=canular')
    const field = await screen.findByRole('searchbox')
    expect(field).toHaveValue('canular')
    await userEvent.type(field, ' cerise')
    expect(screen.getByRole('searchbox')).toHaveValue('canular cerise')
    await userEvent.click(linkTo(/^Bières$/))
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveValue(''))
  })

  it('keeps the names while the counts are on their way', async () => {
    stubApi({
      ...NO_WORK,
      'GET /admin/reviews': () => new Promise<Response>(() => undefined),
      'GET /admin/catalog-gaps': () => new Promise<Response>(() => undefined),
    })
    openLayout('/app/admin/reviews')
    await screen.findByRole('heading', { name: 'Écran' })
    expect(linkTo(/Bières à compléter/)).toHaveTextContent(/^Bières à compléter$/)
  })
})
