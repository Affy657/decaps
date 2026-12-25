import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, formatWith, ownedBeer } from '@/features/collection/testBeers'
import type { CollectionAnswer, OwnAddition, Profile } from '@/shared/api/client'
import { heldAnswer, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openProfile } from './testProfile'

const POSTICHE = ownedBeer({
  id: 'postiche',
  name: 'Postiche',
  rating: 4,
  formats: [
    { ...formatWith('bottle33'), volumeCentiliters: 33 },
    { ...formatWith('can50'), volumeCentiliters: 50 },
  ],
})
const PIPEAU = ownedBeer({ id: 'pipeau', name: 'Pipeau', color: 'brown', rating: 3 })

function answerWith(
  collection: Partial<CollectionAnswer>,
  profile: Partial<Profile> = {},
  additions: readonly OwnAddition[] = [],
) {
  return stubApi({
    'GET /me/additions': () => Response.json(additions),
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, ...profile }),
    'GET /me/collection': () => Response.json({ ...collectionOf(POSTICHE, PIPEAU), ...collection }),
  })
}

describe('ProfilePage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows my favorites, in the order that I chose', async () => {
    answerWith({ favorites: ['pipeau', 'postiche'] })
    openProfile()
    const favorites = within(await screen.findByRole('list', { name: 'Favoris' }))
    expect(favorites.getAllByRole('link').map((link) => link.getAttribute('aria-label'))).toEqual([
      'Pipeau',
      'Postiche',
      'Choisir mes favoris',
    ])
    expect(favorites.getByRole('link', { name: 'Pipeau' })).toHaveAttribute(
      'href',
      '/app/collection/pipeau',
    )
    expect(screen.getByRole('link', { name: 'Changer' })).toHaveAttribute(
      'href',
      '/app/profile/favorites',
    )
  })

  it.each([
    ['a filled collection', {}],
    ['an empty collection', { beers: [] }],
  ])('sums up the beers that I sent, with %s', async (_, collection) => {
    const sent = {
      id: 'first',
      beerId: null,
      beerName: 'Postiche',
      isNewBeer: true,
      status: 'toCheck',
      addedAt: '2026-12-01T12:00:00Z',
    } as const satisfies OwnAddition
    answerWith(collection, {}, [
      sent,
      { ...sent, id: 'second', status: 'approved' },
      { ...sent, id: 'third', status: 'approved' },
      { ...sent, id: 'fourth', status: 'rejected' },
    ])
    openProfile()
    const link = await screen.findByRole('link', { name: /Bières envoyées/ })
    expect(link).toHaveTextContent('1 en vérification, 2 acceptées, 1 refusée')
    expect(link).toHaveAttribute('href', '/app/profile/sent-beers')
  })

  it('keeps quiet about the beers sent as long as there are none', async () => {
    answerWith({})
    openProfile()
    await screen.findByRole('list', { name: '2 bières' })
    expect(screen.queryByRole('link', { name: /Bières envoyées/ })).not.toBeInTheDocument()
  })

  it('asks for favorites as long as I have none', async () => {
    answerWith({ favorites: [] })
    openProfile()
    expect(
      await screen.findByRole('heading', { name: 'Choisis tes 4 favoris' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Choisir mes favoris' })).toHaveAttribute(
      'href',
      '/app/profile/favorites',
    )
    expect(screen.queryByRole('link', { name: 'Changer' })).not.toBeInTheDocument()
  })

  it('sums up my collection', async () => {
    answerWith({})
    const { container } = openProfile()
    const colors = await screen.findByRole('list', { name: '2 bières' })
    expect(
      within(colors)
        .getAllByRole('listitem')
        .map((color) => color.textContent),
    ).toEqual(['1Blondes', '0Blanches', '0Ambrées', '0Rouges', '1Brunes', '0Noires'])
    expect(screen.getByText('3,5')).toBeInTheDocument()
    const formats = within(screen.getByRole('list', { name: '3 formats' }))
    expect(formats.getAllByRole('listitem').map((format) => format.textContent)).toEqual([
      'Bouteille 33 cl2',
      'Canette 50 cl1',
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('explains my level, and what gives how much XP', async () => {
    answerWith({})
    const { container } = openProfile()
    const level = await screen.findByRole('button', { name: 'Niveau 5, encore 20 XP' })
    expect(within(level).getByRole('progressbar')).toHaveValue(60)
    await userEvent.click(level)
    const details = within(screen.getByRole('dialog', { name: 'Niveau 5' }))
    expect(details.getByText('120 XP en tout')).toBeInTheDocument()
    expect(details.getByText('Encore 20 XP avant le niveau 6.')).toBeInTheDocument()
    expect(details.getAllByRole('listitem').map((gain) => gain.textContent)).toEqual([
      'Une nouvelle bière+10 XP',
      'En plus, si elle manquait au catalogue+20 XP',
      'Un nouveau format d’une bière que tu as+5 XP',
      'Un code-barres qui manquait au catalogue+5 XP',
      'Une correction acceptée+5 XP',
    ])
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(details.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('introduces me with my description', async () => {
    answerWith({}, { description: 'Les ambrées d’abord.' })
    openProfile()
    expect(await screen.findByText('Les ambrées d’abord.')).toBeInTheDocument()
    expect(screen.getByText('Membre depuis déc. 2026')).toBeInTheDocument()
  })

  it('leads to my first scan when my collection is empty', async () => {
    answerWith({ beers: [] })
    const { container } = openProfile()
    expect(
      await screen.findByRole('heading', { name: '0 bière, pour l’instant' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Scanner une bière' })).toHaveAttribute(
      'href',
      '/app/scan',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that my profile is on its way', async () => {
    const { promise } = heldAnswer()
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => promise,
    })
    openProfile()
    expect(await screen.findByText('Ton profil arrive')).toBeInTheDocument()
  })

  it('offers to try again when my collection does not come', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => new Response(null, { status: 500 }),
    })
    openProfile()
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réglages' })).toBeInTheDocument()
  })

  it.each([
    ['Modifier mon profil', '/app/profile/edit'],
    ['Réglages', '/app/settings'],
  ])('opens %s', async (name, path) => {
    answerWith({})
    const { address } = openProfile()
    await userEvent.click(await screen.findByRole('button', { name }))
    expect(address()).toBe(path)
  })
})
