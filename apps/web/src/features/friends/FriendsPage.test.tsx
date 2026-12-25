import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import pileStyles from '@/features/beers/PileOfCaps.module.css'
import { memberWith, pileWith } from './testFriends'

const PILES = [
  pileWith({ username: 'Inès', badgeColor: 'red', beerCount: 63 }),
  pileWith({ username: 'Adrien', isYou: true, beerCount: 47 }),
  pileWith({ username: 'Théo', badgeColor: 'brown', beerCount: 1 }),
]

function answerWith(piles: readonly unknown[], followers: readonly unknown[] = []) {
  return stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/leaderboard': () => Response.json(piles),
    'GET /me/followers': () => Response.json(followers),
  })
}

const isFalling = (pile: Element) => pile.querySelector(`.${pileStyles['falling']}`) !== null

describe('FriendsPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('ranks the piles and leads to each member, and to my own profile', async () => {
    answerWith(PILES)
    openFriends('/app/friends')
    const leaderboard = await screen.findByRole('list', { name: 'Classement' })
    const piles = within(leaderboard).getAllByRole('link')
    expect(piles.map((pile) => pile.getAttribute('aria-label'))).toEqual([
      'Inès, 63 bières',
      'Toi, 47 bières',
      'Théo, 1 bière',
    ])
    expect(piles.map((pile) => pile.getAttribute('href'))).toEqual([
      '/app/members/In%C3%A8s',
      '/app/profile',
      '/app/members/Th%C3%A9o',
    ])
  })

  it('says my rank, the same as a friend who has as many beers', async () => {
    answerWith([...PILES, pileWith({ username: 'Zoé', beerCount: 47 })])
    openFriends('/app/friends')
    expect(await screen.findByText('Tu as la 2e place sur 4.')).toBeInTheDocument()
  })

  it.each([
    { mine: 0, falling: [0, 1, 2, 3, 4, 5, 6] },
    { mine: 10, falling: [7, 8, 9, 10, 11, 12, 13] },
    { mine: 20, falling: [14, 15, 16, 17, 18, 19, 20] },
  ])('drops only the caps in view when my pile is at place $mine', async ({ mine, falling }) => {
    answerWith(
      Array.from({ length: 21 }, (_, place) =>
        pileWith({ username: `Pile ${place}`, isYou: place === mine, beerCount: 41 - place }),
      ),
    )
    openFriends('/app/friends')
    const leaderboard = await screen.findByRole('list', { name: 'Classement' })
    const places = within(leaderboard).getAllByRole('listitem').map(isFalling)
    expect(places.flatMap((falls, place) => (falls ? [place] : []))).toEqual(falling)
  })

  it('counts my friends and who follows me', async () => {
    answerWith(PILES, [memberWith(), memberWith({ username: 'Lucie' })])
    openFriends('/app/friends')
    expect(await screen.findByRole('link', { name: '2 amis' })).toHaveAttribute(
      'href',
      '/app/friends/following',
    )
    expect(await screen.findByRole('link', { name: '2 te suivent' })).toHaveAttribute(
      'href',
      '/app/friends/followers',
    )
  })

  it('drops the caps of the five piles when I follow nobody, but not while it loads', async () => {
    const piles = heldAnswer()
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/leaderboard': () => piles.promise,
      'GET /me/followers': () => Response.json([]),
    })
    const { container } = openFriends('/app/friends')
    await screen.findByText('On empile les capsules')
    const fallingPiles = () => [...container.querySelectorAll('svg')].filter(isFalling)
    expect(fallingPiles()).toEqual([])
    piles.release(Response.json([pileWith({ isYou: true, beerCount: 47 })]))
    await screen.findByRole('heading', { name: 'Ta pile s’ennuie' })
    expect(fallingPiles()).toHaveLength(5)
  })

  it('invites to find a friend when I follow nobody', async () => {
    answerWith([pileWith({ isYou: true, beerCount: 47 })], [memberWith()])
    openFriends('/app/friends')
    expect(await screen.findByRole('heading', { name: 'Ta pile s’ennuie' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Chercher' })).toHaveAttribute(
      'href',
      '/app/friends/search',
    )
    expect(await screen.findByRole('link', { name: '1 te suit' })).toBeInTheDocument()
  })

  it.each([
    { piles: PILES, button: 'Partager mon profil' },
    { piles: [pileWith({ isYou: true })], button: 'Partager' },
  ])('shares my link from the button « $button »', async ({ piles, button }) => {
    answerWith(piles)
    openFriends('/app/friends')
    await userEvent.click(await screen.findByRole('button', { name: button }))
    const sheet = within(screen.getByRole('dialog', { name: 'Ton lien de profil' }))
    expect(sheet.getByText(new RegExp(`/${SAMPLE_PROFILE.username}$`))).toBeInTheDocument()
    await userEvent.click(sheet.getByRole('button', { name: 'Retour aux amis' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('says that it is stacking, and lets me search, while the piles arrive', () => {
    stubApi({
      'GET /me/leaderboard': () => new Promise<Response>(() => undefined),
      'GET /me/followers': () => Response.json([]),
    })
    openFriends('/app/friends')
    expect(screen.getByRole('status')).toHaveTextContent('On empile les capsules')
    expect(screen.getByRole('link', { name: 'Chercher par pseudo' })).toHaveAttribute(
      'href',
      '/app/friends/search',
    )
  })

  it('offers to try again when the piles do not come', async () => {
    stubApi({
      'GET /me/leaderboard': refusal(400, 'unexpected'),
      'GET /me/followers': refusal(400, 'unexpected'),
    })
    openFriends('/app/friends')
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    answerWith(PILES)
    await userEvent.click(retry)
    expect(await screen.findByRole('link', { name: 'Inès, 63 bières' })).toBeInTheDocument()
  })

  it.each([[PILES], [[pileWith({ isYou: true })]]])('is accessible', async (piles) => {
    answerWith(piles, [memberWith()])
    const { container } = openFriends('/app/friends')
    await screen.findByRole('link', { name: '1 te suit' })
    expect(await axe(container)).toHaveNoViolations()
  })
})
