import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { beerWith, collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { keepCopy } from '@/shared/api/copies'
import type { BeerFormat } from '@/shared/domain/format'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { openProfile } from './testProfile'

const NAMES = ['Postiche', 'Pipeau', 'Fariboles', 'Songe Creux', 'Toc Pils']
const FAVORITES = '/app/profile/favorites'

const format = (kind: BeerFormat, volumeCentiliters: number) => ({
  format: kind,
  volumeCentiliters,
  addedAt: '2026-12-01T20:00:00Z',
  correctableCode: null,
})
const ONE_FORMAT = [format('bottle33', 33)]
const TWO_FORMATS = [format('can33', 33), format('bottle75', 75)]

function answerWith(favorites: string[], replace = () => new Response(null, { status: 204 })) {
  const beers = NAMES.map((name, day) =>
    ownedBeer({
      id: name,
      name,
      color: name === 'Pipeau' ? 'amber' : 'blonde',
      addedAt: `2026-12-0${9 - day}T20:00:00Z`,
      formats: name === 'Fariboles' ? TWO_FORMATS : ONE_FORMAT,
    }),
  )
  return stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/collection': () => Response.json({ ...collectionOf(...beers), favorites }),
    'PUT /me/favorites': replace,
  })
}

const shownBeers = () =>
  within(screen.getByRole('list', { name: 'Tes bières' }))
    .getAllByRole('button')
    .map((option) => option.getAttribute('aria-label'))
const chosenBeers = () =>
  within(screen.getByRole('list', { name: 'Favoris choisis' }))
    .queryAllByRole('button')
    .map((place) => place.getAttribute('aria-label'))
const beer = (name: string) => screen.findByRole('button', { name })
const save = async () => userEvent.click(await beer('Enregistrer'))

describe('FavoritesPage', () => {
  beforeEach(() => localStorage.clear())

  afterEach(() => {
    vi.unstubAllGlobals()
    removeVibrator()
  })

  it('shows the favorites of the server when the phone kept older ones', async () => {
    keepCopy('collection', {
      ...collectionOf(),
      beers: [beerWith({ id: 'Pipeau', name: 'Pipeau' })],
    })
    answerWith(['Toc Pils'])
    openProfile(FAVORITES)
    expect(screen.getByRole('button', { name: 'Pipeau' })).toBeInTheDocument()
    expect(await beer('Toc Pils, favori 1')).toBeInTheDocument()
  })

  it('puts my favorites first, with their place', async () => {
    answerWith(['Toc Pils', 'Pipeau'])
    const { container } = openProfile(FAVORITES)
    await beer('Toc Pils, favori 1')
    expect(shownBeers()).toEqual([
      'Toc Pils, favori 1',
      'Pipeau, favori 2',
      'Postiche',
      'Fariboles',
      'Songe Creux',
    ])
    expect(screen.getByText('2 sur 4')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('saves the beers in the order of my taps, then shows my profile', async () => {
    const requests = answerWith([])
    const { address } = openProfile(FAVORITES)
    await userEvent.click(await beer('Fariboles'))
    await userEvent.click(await beer('Postiche'))
    await userEvent.click(await beer('Fariboles, favori 1'))
    await userEvent.click(await beer('Pipeau'))
    await save()
    expect(
      await screen.findByRole('link', { name: 'Postiche, bouteille 33 cl' }),
    ).toBeInTheDocument()
    expect(address()).toBe('/app/profile')
    expect(requests.filter(({ route }) => route === 'PUT /me/favorites')).toEqual([
      {
        route: 'PUT /me/favorites',
        body: {
          beers: ['Postiche', 'Pipeau'],
          formats: [
            { beer: 'Postiche', format: 'bottle33' },
            { beer: 'Pipeau', format: 'bottle33' },
          ],
        },
      },
    ])
  })

  it('finds a beer with the search, the filters and the order of the collection', async () => {
    answerWith(['Postiche'])
    openProfile(FAVORITES)
    await userEvent.click(await beer('Chercher une bière'))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Chercher une bière' }), 'toc')
    expect(shownBeers()).toEqual(['Toc Pils'])
    await userEvent.click(await beer('Toc Pils'))
    await userEvent.click(await beer('Fermer la recherche'))
    await userEvent.click(await beer('Ambrées 1'))
    expect(shownBeers()).toEqual(['Pipeau'])
    await userEvent.click(await beer('Ambrées 1'))
    await userEvent.click(await beer('Trier et filtrer'))
    await userEvent.selectOptions(screen.getByRole('combobox'), 'Nom, de A à Z')
    await userEvent.click(screen.getByRole('radio', { name: 'Liste' }))
    await userEvent.click(await beer('Fermer'))
    expect(shownBeers()).toEqual([
      'Postiche, favori 1',
      'Fariboles',
      'Pipeau',
      'Songe Creux',
      'Toc Pils, favori 2',
    ])
  })

  it('takes a favorite out even when the filters hide it', async () => {
    answerWith(NAMES.slice(0, 4))
    openProfile(`${FAVORITES}?filters=amber`)
    await userEvent.click(await beer('Favori 1, Postiche, bouteille 33 cl'))
    const sheet = within(await screen.findByRole('dialog', { name: 'Postiche' }))
    expect(sheet.queryByRole('group')).not.toBeInTheDocument()
    await userEvent.click(sheet.getByRole('button', { name: 'Retirer des favoris' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(chosenBeers()).toEqual([
      'Favori 1, Pipeau, bouteille 33 cl',
      'Favori 2, Fariboles, canette 33 cl',
      'Favori 3, Songe Creux, bouteille 33 cl',
    ])
  })

  it('shows a favorite in the format that I choose', async () => {
    const requests = answerWith(['Fariboles'])
    openProfile(FAVORITES)
    await userEvent.click(await beer('Favori 1, Fariboles, canette 33 cl'))
    const formats = within(await screen.findByRole('group', { name: 'Format mis en avant' }))
    expect(formats.getByRole('button', { name: 'Canette 33 cl' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await userEvent.click(formats.getByRole('button', { name: 'Bouteille 75 cl' }))
    await userEvent.click(await beer('Fermer'))
    expect(chosenBeers()).toEqual(['Favori 1, Fariboles, bouteille 75 cl'])
    await save()
    expect(await screen.findByRole('link', { name: 'Fariboles, bouteille 75 cl' })).toBeVisible()
    expect(requests.find(({ route }) => route === 'PUT /me/favorites')?.body).toEqual({
      beers: ['Fariboles'],
      formats: [{ beer: 'Fariboles', format: 'bottle75' }],
    })
  })

  it('leaves without a word when I only searched', async () => {
    answerWith(['Pipeau'])
    const { address } = openProfile(FAVORITES)
    await userEvent.click(await beer('Chercher une bière'))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Chercher une bière' }), 'toc')
    await userEvent.click(await beer('Retour'))
    await waitFor(() => expect(address()).toBe('/app/profile'))
  })

  it('warns before leaving the format that I chose', async () => {
    answerWith(['Fariboles'])
    openProfile(FAVORITES)
    await userEvent.click(await beer('Favori 1, Fariboles, canette 33 cl'))
    await userEvent.click(await beer('Bouteille 75 cl'))
    await userEvent.click(await beer('Fermer'))
    await userEvent.click(await beer('Retour'))
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('Partir sans enregistrer ?')
  })

  it('warns before leaving the beers that I tapped', async () => {
    answerWith(['Pipeau'])
    const { address } = openProfile(FAVORITES)
    await userEvent.click(await beer('Postiche'))
    await userEvent.click(await beer('Retour'))
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('Partir sans enregistrer ?')
    await userEvent.click(await beer('Rester ici'))
    await userEvent.click(await beer('Postiche, favori 2'))
    await userEvent.click(await beer('Retour'))
    await waitFor(() => expect(address()).toBe('/app/profile'))
  })

  it('says to take one out before a fifth', async () => {
    answerWith(NAMES.slice(0, 4))
    openProfile(FAVORITES)
    await userEvent.click(await beer('Toc Pils'))
    expect(screen.getByRole('status')).toHaveTextContent(
      'Ils se serrent déjà à 4. Retire d’abord un favori.',
    )
    expect(screen.getByText('4 sur 4')).toBeInTheDocument()
    await userEvent.click(await beer('Postiche, favori 1'))
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('answers under the finger, and refuses a fifth in another way', async () => {
    const vibrator = stubVibrator()
    answerWith(NAMES.slice(0, 3))
    openProfile(FAVORITES)
    await userEvent.click(await beer('Songe Creux'))
    expect(vibrator).toHaveBeenCalledOnce()
    const [[chosen]] = vibrator.mock.calls as [[VibratePattern]]
    await userEvent.click(await beer('Toc Pils'))
    expect(vibrator).toHaveBeenCalledTimes(2)
    expect(vibrator).not.toHaveBeenLastCalledWith(chosen)
    const firstRefusal = screen.getByText('Ils se serrent déjà à 4. Retire d’abord un favori.')
    await userEvent.click(await beer('Toc Pils'))
    expect(firstRefusal).not.toBeInTheDocument()
    expect(
      screen.getByText('Ils se serrent déjà à 4. Retire d’abord un favori.'),
    ).toBeInTheDocument()
  })

  it('keeps my choice when it is not saved', async () => {
    answerWith([], refusal(500, 'unexpected'))
    const { address } = openProfile(FAVORITES)
    await userEvent.click(await beer('Pipeau'))
    await save()
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(await beer('Pipeau, favori 1')).toBeInTheDocument()
    expect(address()).toBe(FAVORITES)
  })
})
