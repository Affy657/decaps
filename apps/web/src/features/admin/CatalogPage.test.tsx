import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { CatalogEntry } from '@/shared/api/client'
import { stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { entryWith, wholeEntryWith } from './testReviews'

const ADDRESS = '/app/admin/beers'

const openCatalog = (entries: readonly CatalogEntry[], search = '') => {
  stubApi({
    'GET /admin/beers': () => Response.json(entries),
    'GET /admin/beers/beer-60': () => Response.json(wholeEntryWith({ id: 'beer-60' })),
    'GET /admin/breweries': () => Response.json([]),
    'GET /admin/reviews': () => new Promise<Response>(() => undefined),
  })
  return openAdmin(`${ADDRESS}${search}`)
}

const beers = (count: number) =>
  Array.from({ length: count }, (_, place) =>
    entryWith({ id: `beer-${place}`, name: `Canular ${place}` }),
  )

const catalog = async () => within(await screen.findByRole('list', { name: 'Bières' }))
const shownBeers = async () => (await catalog()).getAllByRole('link')

describe('CatalogPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists every beer without a search, each leading to its page', async () => {
    const { container } = openCatalog([
      entryWith({ id: 'canular-cerise', name: 'Canular Cerise', memberCount: 9, codeCount: 2 }),
      entryWith({ id: 'pipeau', name: 'Pipeau', memberCount: 0, codeCount: 1, toCheck: true }),
    ])
    expect(await screen.findByRole('heading', { name: 'Bières' })).toBeInTheDocument()
    const [first, second] = await shownBeers()
    expect(first).toHaveAttribute('href', `${ADDRESS}/canular-cerise`)
    expect(first).toHaveTextContent('Canular Cerise9 membres, 2 codes-barres')
    expect(second).toHaveTextContent('À vérifier')
    expect(screen.getByText('2 bières')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that the catalog is empty', async () => {
    openCatalog([])
    expect(
      await screen.findByRole('heading', { name: 'Aucune bière pour l’instant' }),
    ).toBeInTheDocument()
  })

  it('searches the whole catalog by name', async () => {
    openCatalog(beers(200))
    await userEvent.type(
      await screen.findByRole('searchbox', { name: 'Chercher une fiche' }),
      'canular 199',
    )
    expect(await shownBeers()).toHaveLength(1)
    expect(screen.getByText('1 bière')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox'), '9')
    expect(screen.getByRole('status')).toHaveTextContent('Aucune fiche avec ce nom')
  })

  it('shows a long catalog in steps, down to the last beer', async () => {
    openCatalog(beers(130))
    expect(await shownBeers()).toHaveLength(60)
    expect(screen.getByText('130 bières')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Voir les 60 suivantes' }))
    const shown = await shownBeers()
    expect(shown).toHaveLength(120)
    expect(shown[60]).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Voir les 10 suivantes' }))
    expect(await shownBeers()).toHaveLength(130)
    expect(screen.queryByRole('button', { name: /suivante/ })).not.toBeInTheDocument()
  })

  it('comes back from a beer to the same length of list', async () => {
    const { router } = openCatalog(beers(61))
    await screen.findByRole('list', { name: 'Bières' })
    await userEvent.click(screen.getByRole('button', { name: 'Voir la suivante' }))
    await userEvent.click(screen.getByRole('link', { name: /^Canular 60/ }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe(`${ADDRESS}/beer-60`))
    await router.navigate(-1)
    expect(await shownBeers()).toHaveLength(61)
  })

  it.each(['?shown=abc', '?shown=-3', '?shown=1.5'])(
    'starts with the first beers when the address says %s',
    async (search) => {
      openCatalog(beers(61), search)
      expect(await shownBeers()).toHaveLength(60)
    },
  )
})
