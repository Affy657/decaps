import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { openProfile } from './testProfile'

const NAMES = ['Postiche', 'Pipeau', 'Fariboles', 'Songe Creux', 'Toc Pils']
const FAVORITES = '/app/profile/favorites'

function answerWith(favorites: string[], replace = () => new Response(null, { status: 204 })) {
  const beers = NAMES.map((name, day) =>
    ownedBeer({ id: name, name, addedAt: `2026-12-0${9 - day}T20:00:00Z` }),
  )
  return stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/collection': () => Response.json({ ...collectionOf(...beers), favorites }),
    'PUT /me/favorites': replace,
  })
}

const beer = (name: string) => screen.findByRole('button', { name })
const save = async () => userEvent.click(await beer('Enregistrer'))

describe('FavoritesPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    removeVibrator()
  })

  it('puts my favorites first, with their place', async () => {
    answerWith(['Toc Pils', 'Pipeau'])
    const { container } = openProfile(FAVORITES)
    await beer('Toc Pils, favori 1')
    const beers = within(screen.getByRole('list')).getAllByRole('button')
    expect(beers.map((option) => option.getAttribute('aria-label'))).toEqual([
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
    expect(await screen.findByRole('link', { name: 'Postiche' })).toBeInTheDocument()
    expect(address()).toBe('/app/profile')
    expect(requests.filter(({ route }) => route === 'PUT /me/favorites')).toEqual([
      { route: 'PUT /me/favorites', body: { beers: ['Postiche', 'Pipeau'] } },
    ])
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
    expect(screen.getByRole('status')).toHaveTextContent('Retire d’abord un favori.')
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
    const firstRefusal = screen.getByText('Retire d’abord un favori.')
    await userEvent.click(await beer('Toc Pils'))
    expect(firstRefusal).not.toBeInTheDocument()
    expect(screen.getByText('Retire d’abord un favori.')).toBeInTheDocument()
  })

  it('keeps my choice when it is not saved', async () => {
    answerWith([], refusal(500, 'unexpected'))
    const { address } = openProfile(FAVORITES)
    await userEvent.click(await beer('Pipeau'))
    await save()
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
    expect(await beer('Pipeau, favori 1')).toBeInTheDocument()
    expect(address()).toBe(FAVORITES)
  })
})
