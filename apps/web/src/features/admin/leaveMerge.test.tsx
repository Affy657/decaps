import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AdditionToCheck, CatalogEntry } from '@/shared/api/client'
import { stubApi } from '@/shared/test/answers'
import { openAdminInBrowser } from './openAdmin'
import {
  addedBeerWith,
  additionWith,
  claimWith,
  entryWith,
  reviewsWith,
  wholeEntryWith,
} from './testReviews'

const KEPT = entryWith({ id: 'kept', name: 'Factice Gardée', memberCount: 9 })
const GONE = entryWith({ id: 'gone', name: 'Factice Doublon', memberCount: 2 })

const CATALOG = '/app/admin/beers'
const REVIEWS = '/app/admin/reviews'

const suggestionOf = ({ id, name }: CatalogEntry) => ({ ...claimWith().disputed, id, name })

function open(address: string, additions: readonly AdditionToCheck[] = []) {
  stubApi({
    'GET /admin/beers': () => Response.json([KEPT, GONE]),
    'GET /admin/beers/kept': () => Response.json(wholeEntryWith({ id: 'kept', name: KEPT.name })),
    'GET /admin/beers/gone': () => Response.json(wholeEntryWith({ id: 'gone', name: GONE.name })),
    'POST /admin/beers/merge': () => new Response(null, { status: 204 }),
    'GET /admin/reviews': () => Response.json(reviewsWith({ additions: [...additions] })),
  })
  return openAdminInBrowser(address).router
}

const goTo = (router: ReturnType<typeof open>, address: string) =>
  act(() => router.navigate(address))

const clickLink = async (name: RegExp | string) =>
  userEvent.click(await screen.findByRole('link', { name }))

async function choose(name: RegExp) {
  await userEvent.type(await screen.findByRole('searchbox', { name: 'Chercher une fiche' }), 'fact')
  await clickLink(name)
}

const confirm = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Fusionner les fiches' }))

const place = () => ({ address: window.location.pathname, position: window.history.state.idx })

describe('leaving a merge', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('returns to the beer page it started from', async () => {
    const router = open(CATALOG)
    await goTo(router, `${CATALOG}/kept`)
    await clickLink('Fusionner avec une autre')
    await choose(/^Factice Doublon/)
    await confirm()
    await waitFor(() => expect(place()).toEqual({ address: `${CATALOG}/kept`, position: 1 }))
  })

  it('returns to the list when the beer page it started from is gone', async () => {
    const router = open(CATALOG)
    await goTo(router, `${CATALOG}/gone`)
    await clickLink('Fusionner avec une autre')
    await choose(/^Factice Gardée/)
    await confirm()
    await waitFor(() => expect(place()).toEqual({ address: CATALOG, position: 0 }))
  })

  it('returns to the reviews from the beer that looked like a new one', async () => {
    const gone = { id: GONE.id, name: GONE.name }
    const addition = additionWith({ beer: addedBeerWith(gone), lookAlikes: [suggestionOf(KEPT)] })
    const router = open(REVIEWS, [addition])
    await goTo(router, `${REVIEWS}/addition-1`)
    await clickLink('Fusionner avec Factice Gardée')
    await confirm()
    await waitFor(() => expect(place()).toEqual({ address: REVIEWS, position: 0 }))
  })

  it('returns to the reviews when both beers were chosen on the way', async () => {
    const router = open(REVIEWS)
    await goTo(router, '/app/admin/merge')
    await choose(/^Factice Gardée/)
    await screen.findByRole('heading', { name: 'Fusionner avec' })
    await choose(/^Factice Doublon/)
    await confirm()
    await waitFor(() => expect(place()).toEqual({ address: REVIEWS, position: 0 }))
  })

  it('leaves nothing of the merge behind when a link led straight to it', async () => {
    open('/app/admin/merge')
    await choose(/^Factice Gardée/)
    await screen.findByRole('heading', { name: 'Fusionner avec' })
    await choose(/^Factice Doublon/)
    await confirm()
    await waitFor(() => expect(place()).toEqual({ address: REVIEWS, position: 0 }))
  })
})
