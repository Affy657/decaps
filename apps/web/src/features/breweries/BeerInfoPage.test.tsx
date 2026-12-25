import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { catalogBeerWith, collectionOf, friendWithBeer } from '@/features/collection/testBeers'
import type { CatalogBeer } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openBreweries } from './openBreweries'

const ADDRESS = '/app/collection/pipeau/info'
const BREWERY = { id: 'factice', name: 'Brasserie de la Factice', country: 'be' } as const
const STORY = { french: 'Née un soir de carnaval.', english: 'Born on a carnival night.' }

const answerWith = (beer: Partial<CatalogBeer>) =>
  stubApi({
    'GET /me/collection': () => Response.json(collectionOf()),
    'GET /beers/pipeau': () => Response.json(catalogBeerWith(beer)),
  })

describe('BeerInfoPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('tells who brews the beer, where, what it is and its story', async () => {
    answerWith({ style: 'tripel', info: { brewery: BREWERY, story: STORY } })
    const { container } = openBreweries(ADDRESS)
    expect(await screen.findByRole('heading', { name: 'Pipeau', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Brasserie de la Factice/ })).toHaveAttribute(
      'href',
      '/app/breweries/factice',
    )
    expect(screen.getByText('Belgique')).toBeInTheDocument()
    expect(screen.getByText('Ambrée')).toBeInTheDocument()
    expect(screen.getByText('Triple')).toBeInTheDocument()
    expect(screen.getByText('7,8 %')).toBeInTheDocument()
    expect(screen.getByText('Née un soir de carnaval.')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves out what nobody knows', async () => {
    answerWith({ color: null, alcoholByVolume: null, info: { brewery: null, story: STORY } })
    openBreweries(ADDRESS)
    expect(await screen.findByText('Née un soir de carnaval.')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByText('Pays')).not.toBeInTheDocument()
    expect(screen.queryByText('Couleur')).not.toBeInTheDocument()
  })

  it('shows the average taste, and no story when there is none', async () => {
    const tasteProfile = {
      members: 3,
      bitter: 4,
      sweet: null,
      sour: null,
      fruity: null,
      roasted: null,
    }
    answerWith({ tasteProfile, info: { brewery: BREWERY, story: null } })
    openBreweries(ADDRESS)
    expect(await screen.findByRole('progressbar', { name: 'Amère' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Son histoire' })).not.toBeInTheDocument()
  })

  it('shows the beer in the format of a friend', async () => {
    answerWith({
      catalogPhoto: { small: '/photos/small.webp', large: '/photos/large.webp' },
      friends: [friendWithBeer({ formats: ['can50'] })],
    })
    openBreweries(ADDRESS)
    expect(await screen.findByRole('img', { name: 'Canette de Pipeau' })).toBeInTheDocument()
  })

  it('reads the beer again when it did not arrive', async () => {
    const answers = [refusal(400, 'unexpected')()]
    stubApi({
      'GET /me/collection': () => Response.json(collectionOf()),
      'GET /beers/pipeau': () => answers.shift() ?? Response.json(catalogBeerWith()),
    })
    openBreweries(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { name: 'Pipeau', level: 1 })).toBeInTheDocument()
  })

  it('goes back to the beer when it is the first screen opened', async () => {
    answerWith({})
    const { router } = openBreweries(ADDRESS)
    await screen.findByRole('heading', { name: 'Pipeau', level: 1 })
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/collection/pipeau')
  })
})
