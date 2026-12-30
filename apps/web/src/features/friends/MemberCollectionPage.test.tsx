import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { MemberBeer } from '@/shared/api/client'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { memberBeerWith, profileWith } from './testFriends'

const ADDRESS = '/app/members/Lucas/collection'

const CHERRY = memberBeerWith({ id: 'cherry', name: 'Canular Cerise', color: 'red', rating: 4.5 })
const BLONDE = memberBeerWith({ id: 'blonde', name: 'Postiche Blonde', color: 'blonde' })

const answerWith = (beers: readonly MemberBeer[], username = 'Lucas') =>
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    [`GET /members/${encodeURIComponent(username)}`]: () =>
      Response.json(profileWith({ username })),
    [`GET /members/${encodeURIComponent(username)}/collection`]: () => Response.json(beers),
  })

const shownBeers = () =>
  screen.getAllByRole('link').map(({ ariaLabel }) => ariaLabel?.split(',')[0])

describe('MemberCollectionPage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('shows the beers of the member with the ratings they gave', async () => {
    answerWith([CHERRY, BLONDE])
    const { container } = openFriends(ADDRESS)
    const cherry = await screen.findByRole('link', {
      name: 'Canular Cerise, Rouge, note 4,5 sur 5, 1 format',
    })
    expect(cherry).toHaveAttribute('href', '/app/collection/cherry')
    expect(
      screen.getByRole('heading', { name: 'Collection de Lucas', level: 1 }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Toutes' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows without its name a beer that nobody checked yet', async () => {
    answerWith([memberBeerWith({ id: 'new', name: null, color: null }), CHERRY])
    openFriends(ADDRESS)
    expect(await screen.findByRole('link', { name: /^Bière en vérification/ })).toHaveAttribute(
      'href',
      '/app/collection/new',
    )
  })

  it('searches, filters and sorts like in my collection', async () => {
    answerWith([CHERRY, BLONDE])
    openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Blondes 1' }))
    expect(shownBeers()).toEqual(['Postiche Blonde'])
    await userEvent.click(screen.getByRole('button', { name: 'Toutes' }))
    await userEvent.click(screen.getByRole('button', { name: 'Chercher une bière' }))
    await userEvent.type(screen.getByRole('searchbox'), 'cerise')
    expect(shownBeers()).toEqual(['Canular Cerise'])
  })

  it('filters by the rating of the member, whose hearts stay private', async () => {
    answerWith([CHERRY, BLONDE])
    openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Trier et filtrer' }))
    const ratings = within(screen.getByRole('group', { name: 'Sa note' }))
    expect(ratings.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      '4 étoiles et plus',
      '3 étoiles et plus',
      'Pas notées',
    ])
  })

  it('says that the member has no beer yet', async () => {
    answerWith([])
    openFriends(ADDRESS)
    expect(await screen.findByRole('heading', { name: 'Pas encore de bière' })).toBeInTheDocument()
  })

  it('elides the name of a member that starts with a vowel', async () => {
    answerWith([CHERRY], 'Inès')
    openFriends(`/app/members/${encodeURIComponent('Inès')}/collection`)
    expect(await screen.findByRole('heading', { name: 'Collection d’Inès' })).toBeInTheDocument()
  })

  it('waits for the beers', async () => {
    const beers = heldAnswer()
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/Lucas': () => Response.json(profileWith()),
      'GET /members/Lucas/collection': () => beers.promise,
    })
    openFriends(ADDRESS)
    expect(await screen.findByText('Sa collection arrive.')).toBeInTheDocument()
    beers.release(Response.json([CHERRY]))
    expect(await screen.findByRole('link', { name: /^Canular Cerise/ })).toBeInTheDocument()
  })

  it('reads the beers again when they did not arrive', async () => {
    const answers = [refusal(400, 'unexpected')()]
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/Lucas': () => Response.json(profileWith()),
      'GET /members/Lucas/collection': () => answers.shift() ?? Response.json([CHERRY]),
    })
    openFriends(ADDRESS)
    await userEvent.click(await screen.findByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('link', { name: /^Canular Cerise/ })).toBeInTheDocument()
  })

  it('goes back to the profile when it is the first screen opened', async () => {
    answerWith([CHERRY])
    const { router } = openFriends(ADDRESS)
    await screen.findByRole('link', { name: /^Canular Cerise/ })
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }))
    expect(router.state.location.pathname).toBe('/app/members/Lucas')
  })

  it('keeps its filters out of my own collection', async () => {
    answerWith([CHERRY, BLONDE])
    const { router } = openFriends(`${ADDRESS}?filters=red`)
    await userEvent.click(await screen.findByRole('link', { name: /^Canular Cerise/ }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/collection/cherry'))
    expect(router.state.location.state).toBeNull()
  })

  it('leads back to my friends when the member does not exist', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/Lucas': refusal(404, 'unknownMember'),
      'GET /members/Lucas/collection': refusal(404, 'unknownMember'),
    })
    openFriends(ADDRESS)
    expect(
      await screen.findByRole('heading', { name: 'Ce membre n’existe pas' }),
    ).toBeInTheDocument()
  })

  it('opens my profile rather than my collection seen from outside', async () => {
    stubApi({
      'GET /me': () => Response.json(SAMPLE_PROFILE),
      'GET /members/adrien': () => Response.json(profileWith()),
      'GET /members/adrien/collection': () => Response.json([]),
    })
    const { router } = openFriends('/app/members/adrien/collection')
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/profile'))
  })
})
