import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import {
  addedBeerWith,
  additionWith,
  beerToCompleteWith,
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

  it('says how many beers are left beyond the list', async () => {
    const gaps = { ...gapsWith({ beers: [beerToCompleteWith()] }), beerCount: 1240 }
    stubApi({ 'GET /admin/catalog-gaps': () => Response.json(gaps) })
    openAdmin('/app/admin/queues/incompleteBeers')
    expect(await screen.findByText('Les 1 premières sur 1 240')).toBeInTheDocument()
  })

  it.each(['incompleteBreweries', 'claims', 'unknown'])(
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
