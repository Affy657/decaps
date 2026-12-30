import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { breweryIn } from '@/features/breweries/testBreweries'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { MappedBrewery } from '@/shared/api/client'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { MapPage } from './MapPage'

const BREWERIES = [
  breweryIn('Lille', 'Fable'),
  breweryIn('Lille', 'Ruse', { beers: ['ruse blonde', 'ruse brune', 'ruse rousse'] }),
  breweryIn('Lyon', 'Leurre'),
  breweryIn('Liège', 'Mirage', { country: 'be' }),
  breweryIn(null, 'Songe', { country: 'be' }),
  breweryIn('Dublin', 'Bobard', { country: 'ie' }),
]
const MINE = ['ruse blonde', 'ruse brune', 'ruse rousse', 'songe blonde']

type Opening = {
  readonly address?: string
  readonly answer?: () => Response
}

function openMap(
  breweries: readonly MappedBrewery[] = BREWERIES,
  { address = PATHS.map, answer = () => Response.json(breweries) }: Opening = {},
) {
  stubApi({
    'GET /breweries': () => answer(),
    'GET /me/collection': () => Response.json(collectionOf(...MINE.map((id) => ownedBeer({ id })))),
  })
  keepLanguageChoice('fr')
  const router = createMemoryRouter(
    [{ path: PATHS.map, loader: loadPageTexts, Component: MapPage }],
    {
      initialEntries: [address],
    },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

const pixelsOf = (place: HTMLElement) =>
  place.style.transform.match(/-?[\d.]+/g)?.map((pixels) => Math.round(Number(pixels)))

const cap = (name: string) => screen.findByRole('button', { name })
const heading = (name: string) => screen.findByRole('heading', { name, level: 2 })
const listed = () =>
  screen.getAllByRole('link').map((link) => [link.ariaLabel, link.getAttribute('href')])

describe('MapPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('counts the breweries that I found, on the map and by country', async () => {
    const { container } = openMap()
    expect(await heading('2 brasseries sur 6')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lille, 1 sur 2' })).toHaveTextContent('1')
    expect(screen.getByRole('button', { name: 'Lyon, 0 sur 1' })).toHaveTextContent('?')
    expect(screen.getByRole('button', { name: 'France, 1 sur 3' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Belgique, 1 sur 2' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the breweries of a cap, those found first', async () => {
    const { container, router } = openMap()
    const lille = await cap('Lille, 1 sur 2')
    await userEvent.click(lille)
    expect(await heading('Lille')).toBeInTheDocument()
    expect(listed()).toEqual([
      ['Ruse, Lille, 3 bières', '/app/breweries/ruse'],
      ['Fable, Lille, à trouver', '/app/breweries/fable'],
    ])
    expect(lille).toHaveAttribute('aria-pressed', 'true')
    expect(router.state.location.search).toContain('brewery=fable')
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(lille)
    expect(await heading('2 brasseries sur 6')).toBeInTheDocument()
  })

  it('shows the breweries of a country, even those that nobody has placed', async () => {
    const { router } = openMap()
    await userEvent.click(await cap('Belgique, 1 sur 2'))
    expect(await heading('Belgique')).toBeInTheDocument()
    expect(listed()).toEqual([
      ['Songe, 1 bière', '/app/breweries/songe'],
      ['Mirage, Liège, à trouver', '/app/breweries/mirage'],
    ])
    await waitFor(() => expect(router.state.location.search).toMatch(/view=\d+,|view=\d+%2C/))
    await userEvent.click(screen.getByRole('button', { name: 'Revoir tous les pays' }))
    expect(await heading('2 brasseries sur 6')).toBeInTheDocument()
  })

  it('stays in place when I choose a cap that gathers two towns', async () => {
    openMap([
      breweryIn('Lille', 'Fable'),
      breweryIn('Roubaix', 'Ruse'),
      breweryIn('Lyon', 'Songe'),
      breweryIn('Liège', 'Mirage', { country: 'be' }),
    ])
    const north = await cap('Roubaix et alentours, 1 sur 2')
    const before = pixelsOf(north)
    await userEvent.click(north)
    expect(await heading('Roubaix et alentours')).toBeInTheDocument()
    expect(listed()).toHaveLength(2)
    expect(pixelsOf(north)).toEqual(before)
  })

  it('keeps the view of the chosen country without any animation', async () => {
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: true }))
    const { router } = openMap()
    await cap('Lyon, 0 sur 1')
    await userEvent.click(screen.getByRole('button', { name: 'Dézoomer' }))
    const before = new URLSearchParams(router.state.location.search).get('view')
    await userEvent.click(await cap('Belgique, 1 sur 2'))
    await heading('Belgique')
    const address = new URLSearchParams(router.state.location.search)
    expect(address.get('country')).toBe('be')
    expect(address.get('view')).not.toBe(before)
  })

  it('leaves the page where it is scrolled when the map moves', async () => {
    const { router } = openMap()
    await userEvent.click(await cap('Lille, 1 sur 2'))
    expect(router.state.preventScrollReset).toBe(true)
  })

  it('moves the focus to the panel when the button that I used goes away', async () => {
    openMap()
    await userEvent.click(await cap('Belgique, 1 sur 2'))
    expect(await heading('Belgique')).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Revoir tous les pays' }))
    expect(await heading('2 brasseries sur 6')).toHaveFocus()
  })

  it('comes back to the map as I left it', async () => {
    openMap(BREWERIES, { address: `${PATHS.map}?brewery=leurre` })
    expect(await heading('Lyon')).toBeInTheDocument()
  })

  it('forgets a choice that no longer exists', async () => {
    openMap(BREWERIES, { address: `${PATHS.map}?brewery=gone` })
    expect(await heading('2 brasseries sur 6')).toBeInTheDocument()
  })

  it('gathers the caps from afar, and parts them from close', async () => {
    openMap()
    await cap('Lyon, 0 sur 1')
    const farther = screen.getByRole('button', { name: 'Dézoomer' })
    await userEvent.click(farther)
    await userEvent.click(farther)
    await userEvent.click(farther)
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Lyon, 0 sur 1' })).not.toBeInTheDocument(),
    )
    const closer = screen.getByRole('button', { name: 'Zoomer' })
    await userEvent.click(closer)
    await userEvent.click(closer)
    await userEvent.click(closer)
    expect(await cap('Lyon, 0 sur 1')).toBeInTheDocument()
  })

  it('moves the map under a finger, without choosing the cap under it', async () => {
    const { router } = openMap()
    const lyon = await cap('Lyon, 0 sur 1')
    const before = lyon.style.transform
    fireEvent.pointerDown(lyon, { pointerId: 1, clientX: 100, clientY: 100, button: 0 })
    fireEvent.pointerMove(lyon, { pointerId: 1, clientX: 160, clientY: 100, buttons: 1 })
    fireEvent.pointerCancel(lyon, { pointerId: 1, clientX: 160, clientY: 100 })
    fireEvent.click(lyon, { detail: 1 })
    await waitFor(() => expect(router.state.location.search).toContain('view='))
    expect(lyon.style.transform).not.toBe(before)
    expect(await heading('2 brasseries sur 6')).toBeInTheDocument()
    lyon.focus()
    await userEvent.keyboard('{Enter}')
    expect(await heading('Lyon')).toBeInTheDocument()
  })

  it('keeps a long list short until I ask for the rest', async () => {
    const many = Array.from({ length: 12 }, (_, place) => breweryIn('Lille', `Fable ${place}`))
    openMap(many)
    await userEvent.click(await cap('Lille, 0 sur 12'))
    await heading('Lille')
    expect(listed()).toHaveLength(8)
    await userEvent.click(screen.getByRole('button', { name: /4/ }))
    expect(listed()).toHaveLength(12)
  })

  it('jokes about a map without any brewery', async () => {
    openMap([])
    expect(await heading('La carte est toute blanche')).toBeInTheDocument()
  })

  it('reads the breweries again after a failure', async () => {
    let answer = refusal(500, 'unexpected')
    openMap(BREWERIES, { answer: () => answer() })
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    answer = () => Response.json(BREWERIES)
    await userEvent.click(retry)
    expect(await heading('2 brasseries sur 6')).toBeInTheDocument()
  })
})
