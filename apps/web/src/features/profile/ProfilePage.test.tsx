import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, formatWith, ownedBeer } from '@/features/collection/testBeers'
import type { CollectionAnswer, Profile } from '@/shared/api/client'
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

function answerWith(collection: Partial<CollectionAnswer>, profile: Partial<Profile> = {}) {
  return stubApi({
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
    expect(screen.getByText('Niveau 5').parentElement).toHaveTextContent('Niveau 5, encore 20 XP')
    expect(await axe(container)).toHaveNoViolations()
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
