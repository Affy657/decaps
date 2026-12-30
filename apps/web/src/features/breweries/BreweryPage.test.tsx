import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { Brewery } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openBreweries } from './openBreweries'

const ADDRESS = '/app/breweries/factice'

const FACTICE: Brewery = {
  id: 'factice',
  name: 'Brasserie de la Factice',
  country: 'be',
  city: 'Faussebourg',
  foundedIn: 1897,
  story: { french: 'Trois sœurs et un rideau rouge.', english: 'Three sisters and a red curtain.' },
  beers: ['blonde', 'amber', 'white'],
  logo: null,
}

const answerWith = (brewery: Partial<Brewery> = {}) =>
  stubApi({
    'GET /me/collection': () =>
      Response.json(
        collectionOf(
          ownedBeer({ id: 'blonde', name: 'La Factice Blonde' }),
          ownedBeer({ id: 'pipeau', name: 'Pipeau' }),
        ),
      ),
    'GET /breweries/factice': () => Response.json({ ...FACTICE, ...brewery }),
  })

describe('BreweryPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('tells where the brewery is, since when, and its story', async () => {
    answerWith()
    const { container } = openBreweries(ADDRESS)
    expect(
      await screen.findByRole('heading', { name: 'Brasserie de la Factice', level: 1 }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Faussebourg, Belgique')).toBeInTheDocument()
    expect(screen.getByText('Depuis 1897')).toBeInTheDocument()
    expect(screen.getByText('Trois sœurs et un rideau rouge.')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('opens on its initials, next to where it is', async () => {
    answerWith({ name: 'Abbaye des Trois Bobards' })
    openBreweries(ADDRESS)
    expect(await screen.findByText('TB')).toBeInTheDocument()
  })

  it('opens on its logo when it has one', async () => {
    answerWith({ logo: '/api/breweries/factice/logos/0a1b' })
    const { container } = openBreweries(ADDRESS)
    await screen.findByText('Faussebourg, Belgique')
    expect(container.querySelector('main img')).toHaveAttribute(
      'src',
      '/api/breweries/factice/logos/0a1b',
    )
  })

  it('shows my beers of this brewery, and how many of all I have', async () => {
    answerWith()
    openBreweries(ADDRESS)
    expect(await screen.findByRole('progressbar', { name: 'Tes bières' })).toHaveAttribute(
      'aria-valuetext',
      '1 sur 3',
    )
    const beers = screen.getAllByRole('link')
    expect(beers.map((beer) => beer.getAttribute('href'))).toEqual(['/app/collection/blonde'])
  })

  it('explains what the total counts to who asks', async () => {
    answerWith()
    openBreweries(ADDRESS)
    await userEvent.click(
      await screen.findByRole('button', { name: 'En savoir plus : Tes bières' }),
    )
    expect(screen.getByText(/bières de cette brasserie/)).toBeInTheDocument()
  })

  it('shows the place alone when the rest is unknown', async () => {
    answerWith({ city: null, foundedIn: null, story: null })
    openBreweries(ADDRESS)
    expect(await screen.findByText('Belgique')).toBeInTheDocument()
    expect(screen.queryByText(/Depuis/)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Son histoire' })).not.toBeInTheDocument()
  })

  it('says that I have none of its beers yet', async () => {
    answerWith({ beers: ['amber'] })
    openBreweries(ADDRESS)
    expect(await screen.findByText('Aucune pour l’instant')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('counts nothing when the catalog has none of its beers', async () => {
    answerWith({ beers: [] })
    openBreweries(ADDRESS)
    expect(await screen.findByText('Faussebourg, Belgique')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('reads the brewery again when it did not arrive', async () => {
    const answers = [refusal(400, 'unexpected')()]
    stubApi({
      'GET /me/collection': () => Response.json(collectionOf()),
      'GET /breweries/factice': () => answers.shift() ?? Response.json(FACTICE),
    })
    openBreweries(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByText('Faussebourg, Belgique')).toBeInTheDocument()
  })

  it('goes back to my collection when it is the first screen opened', async () => {
    answerWith()
    const { router } = openBreweries(ADDRESS)
    await screen.findByText('Faussebourg, Belgique')
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/collection')
  })

  it('folds my beers when they are many, so that the story stays in reach', async () => {
    const beers = Array.from({ length: 14 }, (_, place) => `beer-${place}`)
    stubApi({
      'GET /me/collection': () =>
        Response.json(collectionOf(...beers.map((id) => ownedBeer({ id })))),
      'GET /breweries/factice': () => Response.json({ ...FACTICE, beers }),
    })
    openBreweries(ADDRESS)
    const more = await screen.findByRole('button', { name: 'Voir les 5 autres' })
    expect(screen.getAllByRole('link')).toHaveLength(9)
    await userEvent.click(more)
    expect(screen.getAllByRole('link')).toHaveLength(14)
  })
})
