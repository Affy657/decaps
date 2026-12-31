import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import {
  addedBeerWith,
  additionWith,
  beerToCompleteWith,
  claimWith,
  gapsWith,
  reviewsWith,
} from './testReviews'

const ADDITIONS = Array.from({ length: 7 }, (_, index) =>
  additionWith({ id: `beer-${index}`, beer: addedBeerWith({ name: `Pipeau ${index}` }) }),
)

describe('QueuePage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists everything of one kind that waits', async () => {
    stubApi({ 'GET /admin/reviews': () => Response.json(reviewsWith({ additions: ADDITIONS })) })
    const { container } = openAdmin('/app/admin/queues/newBeers')
    const beers = await screen.findByRole('list', { name: 'Nouvelles fiches' })
    expect(within(beers).getAllByRole('link')).toHaveLength(7)
    expect(screen.getByRole('heading', { level: 1, name: 'Nouvelles fiches' })).toBeInTheDocument()
    expect(screen.queryByText(/premières sur/)).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('points out what looks like a duplicate, and a code that looks misread', async () => {
    const known = { ...claimWith().disputed, name: 'Pipeau' }
    const additions = [
      additionWith({ id: 'both', lookAlikes: [known], similarCode: { gtin: '', beer: known } }),
      additionWith({ id: 'none', beer: addedBeerWith({ name: 'Sornette' }) }),
    ]
    stubApi({ 'GET /admin/reviews': () => Response.json(reviewsWith({ additions })) })
    openAdmin('/app/admin/queues/newBeers')
    const doubtful = within(await screen.findByRole('link', { name: /Canular Cerise/ }))
    expect(doubtful.getByText('Doublon possible')).toBeInTheDocument()
    expect(doubtful.getByText('Code douteux')).toBeInTheDocument()
    const sure = within(screen.getByRole('link', { name: /Sornette/ }))
    expect(sure.queryByText(/Doublon|douteux/)).not.toBeInTheDocument()
  })

  it('says how many beers are left beyond the list', async () => {
    const gaps = { ...gapsWith({ beers: [beerToCompleteWith()] }), beerCount: 1240 }
    stubApi({ 'GET /admin/catalog-gaps': () => Response.json(gaps) })
    openAdmin('/app/admin/queues/incompleteBeers')
    expect(await screen.findByText('Les 1 premières sur 1 240')).toBeInTheDocument()
  })

  it('lists the beers to find', async () => {
    const gaps = { ...gapsWith({ toFind: [beerToCompleteWith()] }), toFindCount: 563 }
    stubApi({ 'GET /admin/catalog-gaps': () => Response.json(gaps) })
    openAdmin('/app/admin/queues/beersToFind')
    const beers = within(await screen.findByRole('list', { name: 'Bières à trouver' }))
    expect(beers.getByRole('link')).toHaveAttribute('href', '/app/admin/beers/toc-pils')
    expect(screen.getByText('Les 1 premières sur 563')).toBeInTheDocument()
  })

  it.each(['incompleteBreweries', 'beersToFind', 'claims', 'unknown'])(
    'leads back to the board when nothing waits in %s',
    async (queue) => {
      stubApi({
        'GET /admin/reviews': () => Response.json(reviewsWith()),
        'GET /admin/catalog-gaps': () => Response.json(gapsWith()),
      })
      openAdmin(`/app/admin/queues/${queue}`)
      expect(await screen.findByRole('link', { name: 'Voir la liste' })).toHaveAttribute(
        'href',
        '/app/admin/reviews',
      )
      expect(screen.getByRole('heading', { name: 'Tout est à jour' })).toBeInTheDocument()
    },
  )
})
