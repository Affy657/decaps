import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { toRating } from '@/shared/domain/rating'
import { countsIn } from '@/shared/test/counting'
import { keepShownNumber } from '@/shared/shownNumbers'
import { withApp } from '@/shared/test/withApp'
import type { CollectedBeer } from './collectedBeer'
import { CollectionPage } from './CollectionPage'
import { beerWith, collectionOf, formatWith } from './testBeers'
import { useCollection } from './useCollection'

vi.mock('./useCollection')

const BLONDE = beerWith({ id: 'blonde', name: 'Blonde Test', color: 'blonde', alcoholByVolume: 5 })
const RED = beerWith({
  id: 'red',
  name: 'Rouge Test',
  color: 'red',
  alcoholByVolume: 8,
  rating: toRating(4.5),
  liked: true,
  formats: [formatWith('can50'), formatWith('bottle75')],
})

const reading = (state: Partial<ReturnType<typeof useCollection>>) =>
  vi
    .mocked(useCollection)
    .mockReturnValue({ collection: undefined, readAt: 0, problem: null, retry, ...state })
const collect = (beers: readonly CollectedBeer[]) =>
  reading({ collection: { ...collectionOf(), beers } })
const retry = vi.fn()

const refuse = () => {
  throw new DOMException('Refused', 'SecurityError')
}

function open(address = '/app/collection') {
  const router = createMemoryRouter([{ path: '/app/collection', Component: CollectionPage }], {
    initialEntries: [address],
  })
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

const shownBeers = () =>
  screen.queryAllByRole('link').map((link) => link.getAttribute('aria-label')?.split(',')[0])

const sortBy = (order: string) =>
  userEvent.selectOptions(screen.getByRole('combobox', { name: 'Trier par' }), order)

describe('CollectionPage', () => {
  beforeEach(() => {
    localStorage.clear()
    collect([BLONDE, RED])
  })

  afterEach(() => vi.restoreAllMocks())

  it('says that it shows the beers from memory when the server cannot be read', async () => {
    vi.setSystemTime(new Date(2026, 11, 28, 14))
    const lastNight = new Date(2026, 11, 27, 21, 40).getTime()
    reading({
      collection: { ...collectionOf(), beers: [BLONDE] },
      readAt: lastNight,
      problem: 'offline',
    })
    const { container } = open()
    expect(screen.getByRole('status')).toHaveTextContent('Pas de réseauDe mémoire : hier à 21:40')
    expect(shownBeers()).toEqual(['Blonde Test'])
    vi.useRealTimers()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it('says it for an empty collection too, and nothing when all is well', () => {
    reading({ collection: { ...collectionOf(), beers: [] }, readAt: 0, problem: 'serverDown' })
    const { unmount } = open()
    expect(screen.getByRole('status')).toHaveTextContent('Le serveur nous ignore')
    unmount()
    collect([BLONDE])
    open()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('counts the count when a beer was added since the last visit', () => {
    keepShownNumber('beers', 1)
    open()
    const title = screen.getByRole('heading', { level: 1, name: '2 bières' })
    expect(countsIn(title)).toEqual(['1 bière'])
  })

  it('counts every format next to the beers', () => {
    open()
    expect(within(screen.getByRole('banner')).getByText('3 formats')).toBeInTheDocument()
  })

  it('announces the count, and what each card shows', () => {
    open()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('2 bières')
    expect(screen.queryByText(/XP/)).not.toBeInTheDocument()
    const card = screen.getByRole('link', {
      name: 'Rouge Test, Rouge, note 4,5 sur 5, aimée, 2 formats',
    })
    expect(card).toHaveAttribute('href', '/app/collection/red')
  })

  it.each(['cards', 'list'])('stacks and counts the formats of a beer, as %s', (layout) => {
    open(`/app/collection?layout=${layout}`)
    const several = within(screen.getByRole('link', { name: /^Rouge Test.*, 2 formats$/ }))
    expect(several.getByText('2')).toBeInTheDocument()
    const single = within(screen.getByRole('link', { name: /^Blonde Test.*, 1 format$/ }))
    expect(single.queryByText('1')).not.toBeInTheDocument()
  })

  it.each(['cards', 'list'])('shows a beer whose color nobody knows yet, as %s', (layout) => {
    collect([beerWith({ id: 'new', name: 'Nouvelle Test', color: null })])
    open(`/app/collection?layout=${layout}`)
    const beer = screen.getByRole('link', { name: 'Nouvelle Test, 1 format' })
    expect(beer).not.toHaveTextContent('undefined')
    expect(screen.queryByRole('button', { name: /^Blondes/ })).not.toBeInTheDocument()
  })

  it('keeps the beers of a tapped color, then shows them all again', async () => {
    const { router } = open()
    await userEvent.click(screen.getByRole('button', { name: 'Rouges 1' }))
    expect(shownBeers()).toEqual(['Rouge Test'])
    expect(router.state.location.search).toBe('?layout=cards&order=newest&filters=red')
    await userEvent.click(screen.getByRole('button', { name: 'Toutes' }))
    expect(shownBeers()).toHaveLength(2)
  })

  it('filters the liked beers and those without alcohol before the colors', async () => {
    collect([BLONDE, RED, beerWith({ id: 'sober', name: 'Sobre Test', alcoholByVolume: 0 })])
    const { router } = open()
    const shortcuts = within(screen.getByRole('group', { name: 'Filtres rapides' }))
    expect(shortcuts.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'Toutes',
      'Aimées 1',
      'Sans alcool 1',
      'Blondes 2',
      'Rouges 1',
    ])
    await userEvent.click(shortcuts.getByRole('button', { name: 'Aimées 1' }))
    expect(shownBeers()).toEqual(['Rouge Test'])
    expect(router.state.location.search).toBe('?layout=cards&order=newest&filters=liked')
    expect(shortcuts.getByRole('button', { name: 'Toutes' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await userEvent.click(shortcuts.getByRole('button', { name: 'Toutes' }))
    await userEvent.click(shortcuts.getByRole('button', { name: 'Sans alcool 1' }))
    expect(shownBeers()).toEqual(['Sobre Test'])
  })

  it('draws a heart on the liked beers, which leaves its place to the check', async () => {
    open()
    const liked = screen.getByRole('button', { name: 'Aimées 1' })
    const drawing = () => liked.querySelector('svg')?.outerHTML
    const heart = drawing()
    expect(heart).toBeDefined()
    await userEvent.click(liked)
    expect(drawing()).toContain('lucide-check')
    await userEvent.click(liked)
    expect(drawing()).toBe(heart)
  })

  it('keeps the other filters of the sheet when all the beers are asked for', async () => {
    const { router } = open('/app/collection?filters=liked,red,bottle75')
    await userEvent.click(screen.getByRole('button', { name: 'Toutes' }))
    expect(router.state.location.search).toBe('?layout=cards&order=newest&filters=bottle75')
  })

  it('sorts and changes the layout from the sheet', async () => {
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    await sortBy('Degré le plus fort')
    expect(shownBeers()).toEqual(['Rouge Test', 'Blonde Test'])
    await sortBy('Degré le plus léger')
    expect(shownBeers()).toEqual(['Blonde Test', 'Rouge Test'])
    await userEvent.click(screen.getByRole('radio', { name: 'Liste' }))
    expect(screen.getByText('Rouge')).toBeInTheDocument()
  })

  it('keeps both choices when two taps follow each other closely', async () => {
    const { router } = open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    act(() => {
      screen.getByRole('radio', { name: 'Liste' }).click()
      fireEvent.change(screen.getByRole('combobox', { name: 'Trier par' }), {
        target: { value: 'name' },
      })
    })
    expect(router.state.location.search).toBe('?layout=list&order=name')
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    act(() => {
      screen.getByRole('button', { name: 'Blondes 1' }).click()
      screen.getByRole('button', { name: 'Rouges 1' }).click()
    })
    expect(shownBeers()).toEqual(['Blonde Test', 'Rouge Test'])
  })

  it('remembers the layout and the order, not the filters', async () => {
    const { unmount } = open('/app/collection?filters=red')
    await userEvent.click(screen.getByRole('button', { name: /^Trier et filtrer/ }))
    await userEvent.click(screen.getByRole('radio', { name: 'Liste' }))
    await sortBy('Nom, de A à Z')
    unmount()
    open()
    expect(screen.getByText('Blonde')).toBeInTheDocument()
    expect(shownBeers()).toEqual(['Blonde Test', 'Rouge Test'])
  })

  it('does not remember the layout of an address when only a color is tapped', async () => {
    const { unmount } = open('/app/collection?layout=list')
    await userEvent.click(screen.getByRole('button', { name: 'Rouges 1' }))
    unmount()
    open()
    expect(screen.queryByText('Rouge')).not.toBeInTheDocument()
  })

  it('still works when the browser refuses to remember', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Liste' }))
    expect(screen.getByText('Rouge')).toBeInTheDocument()
  })

  it('goes back to the cards after the list was remembered', async () => {
    localStorage.setItem('collection-view', 'layout=list&order=name')
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Cartes' }))
    expect(screen.queryByText('Blonde, 1 format')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(shownBeers()).toEqual(['Blonde Test', 'Rouge Test'])
  })

  it('keeps a chosen color in sight when no beer has it any more', () => {
    open('/app/collection?filters=red,light')
    expect(screen.getByRole('button', { name: 'Rouges 0' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('writes how many filters are active on their button', () => {
    open('/app/collection?filters=red,liked')
    expect(
      screen.getByRole('button', { name: 'Trier et filtrer, 2 filtres actifs' }),
    ).toHaveTextContent('2')
  })

  it('counts the result in the filter sheet and names the active filters', async () => {
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    const sheet = within(screen.getByRole('dialog'))
    await userEvent.click(sheet.getByRole('button', { name: 'Aimées' }))
    await userEvent.click(sheet.getByRole('button', { name: 'Voir 1 bière' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Trier et filtrer, 1 filtre actif' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Toutes' })).toBeInTheDocument()
  })

  it('clears every filter from the sheet, which stays open', async () => {
    open('/app/collection?filters=red,liked')
    await userEvent.click(
      screen.getByRole('button', { name: 'Trier et filtrer, 2 filtres actifs' }),
    )
    const sheet = within(screen.getByRole('dialog'))
    await userEvent.click(sheet.getByRole('button', { name: 'Tout effacer' }))
    expect(sheet.getByRole('button', { name: 'Voir 2 bières' })).toBeInTheDocument()
  })

  it('offers to clear filters that keep nothing', async () => {
    open('/app/collection?filters=black')
    expect(screen.getByRole('heading', { name: 'Aucune bière à l’horizon' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tout effacer' }))
    expect(shownBeers()).toHaveLength(2)
  })

  it('finds a beer by its name, and shows them all again once the search is closed', async () => {
    const { router } = open()
    await userEvent.click(screen.getByRole('button', { name: 'Chercher une bière' }))
    const field = screen.getByRole('searchbox', { name: 'Chercher une bière' })
    expect(field).toHaveFocus()
    await userEvent.type(field, 'rou')
    expect(field).toHaveValue('rou')
    expect(shownBeers()).toEqual(['Rouge Test'])
    expect(screen.getByText('1 résultat')).toHaveAttribute('aria-live', 'polite')
    expect(router.state.location.search).toBe('?layout=cards&order=newest&search=rou')
    await userEvent.click(screen.getByRole('button', { name: 'Fermer la recherche' }))
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(shownBeers()).toHaveLength(2)
    expect(router.state.location.search).toBe('?layout=cards&order=newest')
  })

  it('suggests how to go on, and shows every beer of the chosen text', async () => {
    const { router } = open()
    await userEvent.click(screen.getByRole('button', { name: 'Chercher une bière' }))
    await userEvent.keyboard('rou')
    await userEvent.click(screen.getByRole('button', { name: 'Rouge Test, 1 résultat' }))
    expect(shownBeers()).toEqual(['Rouge Test'])
    expect(screen.queryByRole('list', { name: 'Suggestions' })).not.toBeInTheDocument()
    expect(new URLSearchParams(router.state.location.search).get('search')).toBe('Rouge Test')
  })

  it('suggests only among the filtered beers', async () => {
    open('/app/collection?filters=blonde&search=rou')
    await userEvent.click(screen.getByRole('searchbox'))
    expect(screen.queryByRole('list', { name: 'Suggestions' })).not.toBeInTheDocument()
  })

  it('finds the search again on the way back, without opening the keyboard', () => {
    open('/app/collection?search=rouge')
    expect(screen.getByRole('searchbox')).toHaveValue('rouge')
    expect(screen.getByRole('searchbox')).not.toHaveFocus()
    expect(shownBeers()).toEqual(['Rouge Test'])
  })

  it('closes the search when the tab of the collection is tapped again', async () => {
    const { router } = open('/app/collection?search=rouge')
    await act(async () => router.navigate('/app/collection'))
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(shownBeers()).toHaveLength(2)
  })

  it('finds the search again after a tap on the tab, then on the way back', async () => {
    const { router } = open()
    await userEvent.click(screen.getByRole('button', { name: 'Chercher une bière' }))
    await userEvent.type(screen.getByRole('searchbox'), 'rou')
    await act(async () => router.navigate('/app/collection'))
    expect(shownBeers()).toHaveLength(2)
    await act(async () => router.navigate(-1))
    expect(screen.getByRole('searchbox')).toHaveValue('rou')
    expect(screen.getByRole('searchbox')).not.toHaveFocus()
    expect(shownBeers()).toEqual(['Rouge Test'])
  })

  it.each([
    [
      'its button',
      () => userEvent.click(screen.getByRole('button', { name: 'Fermer la recherche' })),
    ],
    ['Escape', () => userEvent.keyboard('{Escape}')],
  ])('gives the focus back to the search button when %s closes the field', async (_, close) => {
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Chercher une bière' }))
    await close()
    expect(screen.getByRole('button', { name: 'Chercher une bière' })).toHaveFocus()
  })

  it('searches among the filtered beers, and clears both at once', async () => {
    open('/app/collection?filters=blonde&search=rouge')
    expect(
      screen.getByRole('button', { name: 'Trier et filtrer, 1 filtre actif' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Aucune bière à l’horizon' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tout effacer' }))
    expect(shownBeers()).toHaveLength(2)
  })

  it('shows a chosen format next to the colors, and drops it at a tap', async () => {
    const { router } = open('/app/collection?filters=bottle75')
    expect(shownBeers()).toEqual(['Rouge Test'])
    const formats = within(screen.getByRole('group', { name: 'Format' }))
    await userEvent.click(formats.getByRole('button', { name: 'Bouteille 75 cl', pressed: true }))
    expect(shownBeers()).toHaveLength(2)
    expect(router.state.location.search).toBe('?layout=cards&order=newest')
    expect(screen.queryByRole('group', { name: 'Format' })).not.toBeInTheDocument()
  })

  it('shows a format once when the address repeats it', () => {
    open('/app/collection?filters=bottle75,bottle75')
    expect(
      within(screen.getByRole('group', { name: 'Format' })).getAllByRole('button'),
    ).toHaveLength(1)
  })

  it('names a chosen format in the filter sheet, which can drop it too', async () => {
    open('/app/collection?filters=bottle75')
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer, 1 filtre actif' }))
    const sheet = within(screen.getByRole('dialog'))
    const formats = within(sheet.getByRole('group', { name: 'Format' }))
    await userEvent.click(formats.getByRole('button', { name: 'Bouteille 75 cl', pressed: true }))
    expect(sheet.queryByRole('group', { name: 'Format' })).not.toBeInTheDocument()
    expect(sheet.getByRole('button', { name: 'Voir 2 bières' })).toBeInTheDocument()
  })

  it('offers the styles of the collection as filters', async () => {
    collect([BLONDE, { ...RED, style: 'ipa' }])
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    const styles = within(screen.getByRole('group', { name: 'Style' }))
    expect(styles.getAllByRole('button').map((chip) => chip.textContent)).toEqual(['Lager', 'IPA'])
    await userEvent.click(styles.getByRole('button', { name: 'IPA' }))
    expect(screen.getByRole('button', { name: 'Voir 1 bière' })).toBeInTheDocument()
  })

  it('filters the beers without alcohol', async () => {
    collect([BLONDE, beerWith({ id: 'sober', name: 'Sobre Test', alcoholByVolume: 0 })])
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    const strengths = within(screen.getByRole('group', { name: 'Degré' }))
    await userEvent.click(strengths.getByRole('button', { name: 'Sans alcool' }))
    await userEvent.click(screen.getByRole('button', { name: 'Voir 1 bière' }))
    expect(shownBeers()).toEqual(['Sobre Test'])
  })

  it('offers the sizes of the collection as filters, and no other', async () => {
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    const sizes = within(screen.getByRole('group', { name: 'Taille' }))
    expect(sizes.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      '33 cl',
      '50 cl',
      '75 cl',
    ])
    await userEvent.click(sizes.getByRole('button', { name: '33 cl' }))
    expect(sizes.getByRole('button', { name: '33 cl' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('filters by units of alcohol, whatever the format that holds them', async () => {
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    const units = within(screen.getByRole('group', { name: 'Unités d’alcool' }))
    await userEvent.click(units.getByRole('button', { name: 'Plus de 2 unités' }))
    await userEvent.click(screen.getByRole('button', { name: 'Voir 1 bière' }))
    expect(shownBeers()).toEqual(['Rouge Test'])
  })

  it('leaves the styles out when no beer has one yet', async () => {
    collect([{ ...BLONDE, style: null }])
    open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    expect(screen.queryByRole('group', { name: 'Style' })).not.toBeInTheDocument()
  })

  it('says how to start when it is empty', () => {
    collect([])
    open()
    expect(screen.getByRole('heading', { name: 'Ça sonne creux ici' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Trier et filtrer' })).not.toBeInTheDocument()
  })

  it('says that it is loading', () => {
    reading({})
    open()
    expect(screen.getByRole('status')).toHaveTextContent('Ta collection arrive')
  })

  it('says when there is no network, and reads again on demand', async () => {
    reading({ problem: 'offline' })
    const { container } = open()
    expect(screen.getByRole('alert')).toHaveTextContent('Pas de réseau')
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it('keeps the beers it already has when the network goes away', () => {
    reading({
      collection: { ...collectionOf(), beers: [BLONDE] },
      problem: 'offline',
    })
    open()
    expect(screen.getByRole('heading', { name: '1 bière' })).toBeInTheDocument()
  })

  it.each([
    '/app/collection',
    '/app/collection?layout=list',
    '/app/collection?filters=black',
    '/app/collection?search=rouge',
  ])('is accessible at %s', async (address) => {
    const { container } = open(address)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has an accessible sheet', async () => {
    const { container } = open()
    await userEvent.click(screen.getByRole('button', { name: 'Trier et filtrer' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
