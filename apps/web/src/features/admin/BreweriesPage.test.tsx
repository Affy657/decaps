import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { breweryWith } from './testReviews'

const ADDRESS = '/app/admin/breweries'

describe('BreweriesPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists the breweries, each leading to its form', async () => {
    stubApi({
      'GET /admin/breweries': () =>
        Response.json([
          breweryWith(),
          breweryWith({ id: 'fariboles', name: 'Les Fariboles', city: null, country: 'fr' }),
        ]),
    })
    const { container } = openAdmin(ADDRESS)
    const factice = await screen.findByRole('link', { name: /Brasserie de la Factice/ })
    expect(factice).toHaveAttribute('href', `${ADDRESS}/factice`)
    expect(factice).toHaveTextContent('Faussebourg, Belgique')
    expect(screen.getByRole('link', { name: /Les Fariboles/ })).toHaveTextContent('France')
    expect(screen.getByRole('link', { name: 'Ajouter une brasserie' })).toHaveAttribute(
      'href',
      `${ADDRESS}/new`,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('offers to add the first one', async () => {
    stubApi({ 'GET /admin/breweries': () => Response.json([]) })
    openAdmin(ADDRESS)
    expect(
      await screen.findByRole('heading', { name: 'Aucune brasserie pour l’instant' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ajouter une brasserie' })).toBeInTheDocument()
  })
})
