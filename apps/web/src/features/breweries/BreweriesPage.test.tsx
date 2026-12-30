import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { MappedBrewery } from '@/shared/api/client'
import { PATHS } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { openBreweries } from './openBreweries'
import { breweryIn } from './testBreweries'

const BREWERIES = [
  breweryIn('Lille', 'Bobard'),
  breweryIn('Lyon', 'Ruse', { beers: ['ruse blonde', 'ruse brune', 'ruse rousse'] }),
  breweryIn(null, 'Songe', { country: 'be' }),
  breweryIn('Liège', 'Trois Mirages', { country: 'be' }),
]

type Opening = {
  readonly address?: string
  readonly mine?: readonly string[]
  readonly answer?: () => Response
}

function openWall(
  breweries: readonly MappedBrewery[] = BREWERIES,
  {
    address = PATHS.breweries,
    mine = ['ruse blonde', 'ruse brune', 'songe blonde'],
    answer = () => Response.json(breweries),
  }: Opening = {},
) {
  stubApi({
    'GET /breweries': () => answer(),
    'GET /me/collection': () => Response.json(collectionOf(...mine.map((id) => ownedBeer({ id })))),
  })
  return openBreweries(address)
}

const listed = (name: string) =>
  within(screen.getByRole('list', { name }))
    .getAllByRole('link')
    .map((link) => [link.ariaLabel, link.getAttribute('href')])

describe('BreweriesPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the breweries that I found, then those still to find', async () => {
    const { container } = openWall()
    expect(await screen.findByRole('heading', { name: 'Trouvées', level: 2 })).toBeInTheDocument()
    expect(listed('Trouvées')).toEqual([
      ['Ruse, 2 bières', '/app/breweries/ruse'],
      ['Songe, 1 bière', '/app/breweries/songe'],
    ])
    expect(listed('À trouver')).toEqual([
      ['Bobard, à trouver', '/app/breweries/bobard'],
      ['Trois Mirages, à trouver', '/app/breweries/trois mirages'],
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the initials of each brewery, and how many of its beers I have', async () => {
    openWall()
    expect(await screen.findByRole('link', { name: 'Ruse, 2 bières' })).toHaveTextContent('R2Ruse')
    expect(screen.getByRole('link', { name: 'Trois Mirages, à trouver' })).toHaveTextContent(
      'TMTrois Mirages',
    )
  })

  it('shows the logo of a brewery instead of its initials', async () => {
    openWall([breweryIn('Lille', 'Ruse', { logo: '/api/breweries/ruse/logos/0a1b' })])
    const tile = await screen.findByRole('link', { name: 'Ruse, 1 bière' })
    expect(within(tile).getByAltText('')).toHaveAttribute('src', '/api/breweries/ruse/logos/0a1b')
    expect(tile).toHaveTextContent('1Ruse')
  })

  it('goes back to the initials when the logo does not come', async () => {
    openWall([breweryIn('Lille', 'Ruse', { logo: '/api/breweries/ruse/logos/0a1b' })])
    const tile = await screen.findByRole('link', { name: 'Ruse, 1 bière' })
    fireEvent.error(within(tile).getByAltText(''))
    expect(tile).toHaveTextContent('R1Ruse')
    expect(within(tile).queryByAltText('')).not.toBeInTheDocument()
  })

  it('has no empty section when I found none, or all of them', async () => {
    const { unmount } = openWall(BREWERIES, { mine: [] })
    expect(await screen.findByRole('heading', { name: 'À trouver' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Trouvées' })).not.toBeInTheDocument()
    unmount()
    openWall([breweryIn('Lille', 'Ruse')])
    expect(await screen.findByRole('heading', { name: 'Trouvées' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'À trouver' })).not.toBeInTheDocument()
  })

  it('searches a brewery by its name, and keeps the search in the address', async () => {
    const { router } = openWall()
    await userEvent.click(await screen.findByRole('button', { name: 'Chercher une brasserie' }))
    await userEvent.type(screen.getByRole('searchbox'), 'mirage')
    expect(screen.getAllByRole('link').map((link) => link.ariaLabel)).toEqual([
      'Trois Mirages, à trouver',
    ])
    expect(router.state.location.search).toBe('?search=mirage')
    await userEvent.type(screen.getByRole('searchbox'), ' perdu')
    expect(screen.getAllByText('Aucune brasserie de ce nom')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Fermer la recherche' }))
    expect(screen.getAllByRole('link')).toHaveLength(4)
  })

  it('suggests the breweries that start like the search', async () => {
    openWall()
    await userEvent.click(await screen.findByRole('button', { name: 'Chercher une brasserie' }))
    await userEvent.keyboard('mir')
    await userEvent.click(screen.getByRole('button', { name: 'Trois Mirages, 1 résultat' }))
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('comes back to the search that I left', async () => {
    openWall(BREWERIES, { address: `${PATHS.breweries}?search=ruse` })
    expect(await screen.findByRole('searchbox')).toHaveValue('ruse')
    expect(await screen.findAllByRole('link')).toHaveLength(1)
  })

  it('leads to the map', async () => {
    const { router } = openWall()
    await userEvent.click(await screen.findByRole('button', { name: 'Carte des brasseries' }))
    expect(router.state.location.pathname).toBe('/app/map')
  })

  it('goes back to the series when it is the first screen opened', async () => {
    const { router } = openWall()
    await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/series')
  })

  it('jokes about a catalog without any brewery', async () => {
    openWall([])
    expect(
      await screen.findByRole('heading', { name: 'Pas une brasserie à l’horizon' }),
    ).toBeInTheDocument()
  })

  it('reads the breweries again after a failure', async () => {
    let answer = refusal(500, 'unexpected')
    openWall(BREWERIES, { answer: () => answer() })
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    answer = () => Response.json(BREWERIES)
    await userEvent.click(retry)
    expect(await screen.findByRole('heading', { name: 'Trouvées' })).toBeInTheDocument()
  })
})
