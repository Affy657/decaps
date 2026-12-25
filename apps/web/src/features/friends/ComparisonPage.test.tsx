import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import type { CollectionAnswer, MemberProfile } from '@/shared/api/client'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import pileStyles from '@/features/beers/PileOfCaps.module.css'
import { profileWith } from './testFriends'

const ADDRESS = '/app/members/Lucas/comparison'

const MINE = collectionOf(
  ownedBeer({ id: 'a', color: 'amber', rating: 4.5 }),
  ownedBeer({ id: 'b', color: 'amber' }),
)

const answerWith = (theirs: MemberProfile, mine: CollectionAnswer = MINE) =>
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/collection': () => Response.json(mine),
    'GET /members/Lucas': () => Response.json(theirs),
  })

const readRows = () =>
  within(screen.getByRole('table', { name: 'Statistiques' }))
    .getAllByRole('row')
    .map((row) => [...row.children].map(({ textContent }) => textContent))

describe('ComparisonPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('puts my collection next to the one of the member', async () => {
    answerWith(profileWith({ commonBeerCount: 1 }))
    const { container } = openFriends(ADDRESS)
    const piles = within(await screen.findByRole('list', { name: 'Vos collections' }))
    expect(screen.getByRole('heading', { name: 'Toi et Lucas', level: 1 })).toBeInTheDocument()
    expect(piles.getAllByRole('listitem').map(({ ariaLabel }) => ariaLabel)).toEqual([
      'Toi, 2 bières',
      '1 bière en commun',
      'Lucas, 3 bières',
    ])
    expect(readRows()).toEqual([
      ['Toi', 'Statistiques', 'Lucas'],
      ['2', 'Formats', '4'],
      ['5', 'Niveau', '2'],
      ['4,5', 'Note moyenne', '3,8'],
      ['Ambrées', 'Couleur préférée', 'Blondes'],
    ])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('drops the caps of both piles', async () => {
    answerWith(profileWith())
    openFriends(ADDRESS)
    const piles = await screen.findByRole('list', { name: 'Vos collections' })
    expect(piles.querySelectorAll(`svg:has(.${pileStyles['falling']})`)).toHaveLength(2)
  })

  it('says what is missing when nobody has a beer', async () => {
    const empty = { beerCount: 0, colors: [], formatCount: 0, averageRating: null, level: 0 }
    answerWith(profileWith({ ...empty, commonBeerCount: 0 }), collectionOf())
    openFriends(ADDRESS)
    expect(await screen.findByRole('table', { name: 'Statistiques' })).toBeInTheDocument()
    expect(readRows().slice(-2)).toEqual([
      ['Aucune', 'Note moyenne', 'Aucune'],
      ['Aucune', 'Couleur préférée', 'Aucune'],
    ])
  })

  it('leads to the collection of the member', async () => {
    answerWith(profileWith())
    openFriends(ADDRESS)
    expect(await screen.findByRole('link', { name: 'Voir sa collection' })).toHaveAttribute(
      'href',
      '/app/members/Lucas/collection',
    )
  })

  it('goes back to the profile when it is the first screen opened', async () => {
    answerWith(profileWith())
    const { router } = openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/members/Lucas')
  })

  it('waits for both collections', async () => {
    const mine = heldAnswer()
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => mine.promise,
      'GET /members/Lucas': () => Response.json(profileWith()),
    })
    openFriends(ADDRESS)
    expect(await screen.findByText('On empile les capsules')).toBeInTheDocument()
    mine.release(Response.json(MINE))
    expect(await screen.findByRole('table', { name: 'Statistiques' })).toBeInTheDocument()
  })

  it('reads my collection again when it did not arrive', async () => {
    const answers = [refusal(400, 'unexpected')()]
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => answers.shift() ?? Response.json(MINE),
      'GET /members/Lucas': () => Response.json(profileWith()),
    })
    openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('table', { name: 'Statistiques' })).toBeInTheDocument()
  })

  it('leads back to my friends when the member does not exist', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => Response.json(MINE),
      'GET /members/Lucas': refusal(404, 'unknownMember'),
    })
    openFriends(ADDRESS)
    expect(
      await screen.findByRole('heading', { name: 'Ce membre n’existe pas' }),
    ).toBeInTheDocument()
  })

  it('does not compare a member to themselves', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /me/collection': () => Response.json(MINE),
      'GET /members/adrien': () => Response.json(profileWith()),
    })
    const { router } = openFriends('/app/members/adrien/comparison')
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/profile'))
  })
})
