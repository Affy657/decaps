import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { SentBeers } from '@/shared/api/client'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { stubVibrator, removeVibrator } from '@/shared/test/vibrator'
import { openFriends } from './openFriends'
import {
  friendBeerWith,
  pileWith,
  receivedBeerWith,
  sentBeersWith,
  tastedBeerWith,
} from './testFriends'

const today = new Date().toISOString()

const sentBeer = (id: string) => ({ ...receivedBeerWith().beer, id })

const answerWith = (feed: readonly unknown[], sent: Partial<SentBeers> = {}) =>
  stubApi({
    'GET /me/feed': () => Response.json(feed),
    'GET /me/sent-beers': () => Response.json(sentBeersWith(sent)),
  })

const SENT_BEERS = 'GET /me/sent-beers'
const stubFeed = (answers: Parameters<typeof stubApi>[0]) =>
  stubApi({ [SENT_BEERS]: () => Response.json(sentBeersWith()), ...answers })
const AROUND_THE_NEWS: ReadonlySet<string> = new Set([
  'GET /me',
  'GET /me/notifications/new',
  'GET /me/leaderboard',
  'GET /me/leaderboard/world',
])
const newsRoutes = (requests: ReturnType<typeof stubApi>) =>
  requests.map(({ route }) => route).filter((route) => !AROUND_THE_NEWS.has(route))
const routesButSent = (requests: ReturnType<typeof stubApi>) =>
  newsRoutes(requests).filter((route) => route !== SENT_BEERS)
const replying = (json: unknown) => () => Response.json(json)
const noContent = () => new Response(null, { status: 204 })
const sornette = (yours: boolean, others: readonly string[]) =>
  friendBeerWith({
    beerId: 'sornette',
    beerName: 'Sornette',
    addedAt: today,
    cheers: { yours, others: [...others] },
  })
const theButton = () => screen.findByRole('button', { name: 'Trinquer avec Inès, Sornette' })
const myPlaceAt = (rank: number) => [{ ...pileWith({ isYou: true }), place: rank, rank }]

describe('ActivityPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('leads to the search of a friend', async () => {
    answerWith([])
    const { router } = openFriends('/app/activity')
    await userEvent.click(await screen.findByRole('button', { name: 'Trouver un ami' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/friends/search'))
  })

  it('tells who uncapped what, and when', async () => {
    answerWith([
      friendBeerWith({ beerName: 'La Factice Blonde', rating: 4.5, addedAt: today }),
      friendBeerWith({ beerId: 'simili-brune', beerName: 'Simili Brune', addedAt: today }),
      friendBeerWith({ username: 'Lucas', addedAt: '2024-05-02T12:00:00' }),
    ])
    const { container } = openFriends('/app/activity')
    const [first, second] = await screen.findAllByRole('article')
    if (first === undefined || second === undefined) throw new Error('Two groups expected')
    expect(within(first).getByRole('heading')).toHaveTextContent('Inès a décapsulé 2 bières')
    expect(within(first).getByText('Aujourd’hui')).toBeInTheDocument()
    expect(within(first).getByRole('link', { name: 'Inès' })).toHaveAttribute(
      'href',
      '/app/members/In%C3%A8s',
    )
    expect(
      within(first)
        .getAllByRole('link')
        .slice(1)
        .map((beer) => beer.getAttribute('aria-label')),
    ).toEqual(['La Factice Blonde, note 4,5 sur 5', 'Simili Brune'])
    expect(within(first).getByRole('link', { name: 'Simili Brune' })).toHaveAttribute(
      'href',
      '/app/collection/simili-brune',
    )
    expect(within(second).getByText('2 mai 2024')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows without its name a beer that nobody checked yet', async () => {
    const { beer } = receivedBeerWith()
    answerWith([friendBeerWith({ beerName: null, discovered: true, addedAt: today })], {
      received: [receivedBeerWith({ beer: { ...beer, name: null } })],
    })
    const { container } = openFriends('/app/activity')
    expect(
      await screen.findByRole('link', { name: 'Bière en vérification, du jamais vu' }),
    ).toHaveTextContent('Bière en vérification')
    expect(
      screen.getByRole('button', { name: 'Trinquer avec Inès, Bière en vérification' }),
    ).toBeInTheDocument()
    expect(await screen.findAllByText('Bière en vérification')).toHaveLength(2)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('singles out a beer that a friend brought to the catalog', async () => {
    answerWith([
      friendBeerWith({ beerName: 'Sornette', discovered: true, rating: 4, addedAt: today }),
      friendBeerWith({ beerName: 'Simili Brune', addedAt: today }),
    ])
    const { container } = openFriends('/app/activity')
    expect(
      await screen.findByRole('link', { name: 'Sornette, du jamais vu, note 4 sur 5' }),
    ).toHaveTextContent('Du jamais vu')
    expect(screen.getByRole('link', { name: 'Simili Brune' })).not.toHaveTextContent('jamais')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the catalog photo of a beer', async () => {
    const catalogPhoto = { small: '/api/photos/canular/small', large: '/api/photos/canular/large' }
    answerWith([friendBeerWith({ beerName: 'Bobard Ambré', catalogPhoto, addedAt: today })])
    openFriends('/app/activity')
    const beer = await screen.findByRole('listitem')
    expect(beer.querySelector('image')).toHaveAttribute('href', catalogPhoto.small)
  })

  describe('cheers', () => {
    const CHEER = 'PUT /members/In%C3%A8s/collection/sornette/cheer'
    const TAKE_BACK = 'DELETE /members/In%C3%A8s/collection/sornette/cheer'
    afterEach(removeVibrator)

    it.each([
      [true, [], 'Toi'],
      [false, ['AD'], 'AD'],
      [true, ['AD'], 'Toi et AD'],
      [false, ['AD', 'Zoé'], 'AD et Zoé'],
      [false, ['AD', 'Zoé', 'Tom'], 'AD et 2 autres'],
      [true, ['AD', 'Zoé'], 'Toi et 2 autres'],
    ])('says who cheered, yours %s, others %j', async (yours, others, text) => {
      answerWith([sornette(yours, others)])
      const { container } = openFriends('/app/activity')
      const button = await theButton()
      expect(button).toHaveAttribute('aria-pressed', String(yours))
      expect(screen.getByText(text)).toBeInTheDocument()
      expect(button).toHaveAccessibleDescription(text)
      expect(await axe(container)).toHaveNoViolations()
    })

    it('counts the glasses, mine with the others', async () => {
      answerWith([sornette(true, ['AD', 'Zoé'])])
      openFriends('/app/activity')
      expect(await theButton()).toHaveTextContent('3')
    })

    it('names nobody under a beer that has no cheer', async () => {
      answerWith([sornette(false, [])])
      openFriends('/app/activity')
      const button = await theButton()
      expect(button).toHaveAttribute('aria-pressed', 'false')
      expect(button).not.toHaveAccessibleDescription()
      expect(button).toHaveTextContent('')
    })

    it('raises a glass at once, then takes it back', async () => {
      const vibrator = stubVibrator()
      const held = heldAnswer()
      let feed = [sornette(false, ['AD'])]
      const requests = stubFeed({
        'GET /me/feed': () => Response.json(feed),
        [CHEER]: () => held.promise,
        [TAKE_BACK]: noContent,
      })
      openFriends('/app/activity')
      const button = await theButton()

      await userEvent.click(button)
      expect(button).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByText('Toi et AD')).toBeInTheDocument()
      expect(vibrator).toHaveBeenCalledOnce()

      feed = [sornette(true, ['AD', 'Zoé'])]
      held.release(noContent())
      expect(await screen.findByText('Toi et 2 autres')).toBeInTheDocument()

      feed = [sornette(false, ['AD', 'Zoé'])]
      await userEvent.click(button)
      expect(await screen.findByText('AD et Zoé')).toBeInTheDocument()
      expect(button).toHaveAttribute('aria-pressed', 'false')
      await waitFor(() =>
        expect(routesButSent(requests)).toEqual([
          'GET /me/feed',
          CHEER,
          'GET /me/feed',
          TAKE_BACK,
          'GET /me/feed',
        ]),
      )
    })

    it('keeps the last choice of a member who taps twice', async () => {
      const held = heldAnswer()
      const requests = stubFeed({
        'GET /me/feed': () => Response.json([sornette(false, [])]),
        [CHEER]: () => held.promise,
        [TAKE_BACK]: noContent,
      })
      openFriends('/app/activity')
      const button = await theButton()
      await userEvent.click(button)
      await userEvent.click(button)
      expect(button).toHaveAttribute('aria-pressed', 'false')
      held.release(noContent())
      await waitFor(() =>
        expect(routesButSent(requests)).toEqual(['GET /me/feed', CHEER, TAKE_BACK, 'GET /me/feed']),
      )
      expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('puts the glasses down and says why when the cheer is lost', async () => {
      const held = heldAnswer()
      const feeds = [() => Response.json([sornette(false, [])]), () => held.promise]
      stubFeed({
        'GET /me/feed': () => feeds.shift()?.() ?? held.promise,
        [CHEER]: refusal(503, 'unexpected'),
      })
      openFriends('/app/activity')
      const button = await theButton()
      await userEvent.click(button)
      expect(await screen.findByRole('alert')).toBeInTheDocument()
      expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('forgets the problem at the next cheer', async () => {
      const answers = [refusal(503, 'unexpected'), noContent]
      stubFeed({
        'GET /me/feed': () => Response.json([sornette(false, [])]),
        [CHEER]: () => answers.shift()?.() ?? noContent(),
      })
      openFriends('/app/activity')
      await userEvent.click(await theButton())
      expect(await screen.findByRole('alert')).toBeInTheDocument()
      await userEvent.click(await theButton())
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('reads the activity again, without a word, when the friend no longer has the beer', async () => {
      const other = friendBeerWith({ beerId: 'postiche', beerName: 'Postiche', addedAt: today })
      let feed = [sornette(false, []), other]
      stubFeed({
        'GET /me/feed': () => Response.json(feed),
        [CHEER]: refusal(404, 'unexpected'),
      })
      openFriends('/app/activity')
      const button = await theButton()
      feed = [other]
      await userEvent.click(button)
      await waitFor(() => expect(button).not.toBeInTheDocument())
      expect(screen.getByRole('link', { name: 'Postiche' })).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('sends the cheer of a beer without waiting for the one of another', async () => {
      const held = heldAnswer()
      const other = friendBeerWith({ beerId: 'postiche', beerName: 'Postiche', addedAt: today })
      const requests = stubFeed({
        'GET /me/feed': () => Response.json([sornette(false, []), other]),
        [CHEER]: () => held.promise,
        'PUT /members/In%C3%A8s/collection/postiche/cheer': noContent,
      })
      openFriends('/app/activity')
      await userEvent.click(await theButton())
      await userEvent.click(screen.getByRole('button', { name: 'Trinquer avec Inès, Postiche' }))
      await waitFor(() =>
        expect(routesButSent(requests)).toEqual([
          'GET /me/feed',
          CHEER,
          'PUT /members/In%C3%A8s/collection/postiche/cheer',
        ]),
      )
    })
  })

  it('says my rank among friends and in the world, and leads to each of them', async () => {
    const me = pileWith({ username: 'Adrien', isYou: true, beerCount: 5 })
    stubFeed({
      'GET /me/feed': replying([friendBeerWith()]),
      'GET /me/leaderboard': replying([pileWith(), pileWith({ username: 'Zoé' }), me].toReversed()),
      'GET /me/leaderboard/world': replying([{ ...me, place: 128, rank: 128 }]),
    })
    const { container } = openFriends('/app/activity')
    expect(await screen.findByRole('link', { name: 'N°\u202f1 entre amis' })).toHaveAttribute(
      'href',
      '/app/friends',
    )
    expect(await screen.findByRole('link', { name: '128e au monde' })).toHaveAttribute(
      'href',
      '/app/friends/world',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leads to both rankings even when I have no rank yet', async () => {
    stubFeed({
      'GET /me/feed': replying([]),
      'GET /me/leaderboard': replying([pileWith({ isYou: true, beerCount: 0 })]),
      'GET /me/leaderboard/world': replying([]),
    })
    openFriends('/app/activity')
    await screen.findByRole('heading', { name: 'C’est le calme plat' })
    expect(screen.getByRole('link', { name: 'Tes amis' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Le monde' })).toBeInTheDocument()
  })

  it('reads my ranks again too when one retry follows an outage', async () => {
    let isDown = false
    const whenUp = (json: unknown) => () =>
      isDown ? refusal(400, 'unexpected')() : Response.json(json)
    const world = vi.fn(whenUp(myPlaceAt(128)))
    stubFeed({
      'GET /me/feed': whenUp([friendBeerWith()]),
      'GET /me/leaderboard': replying([]),
      'GET /me/leaderboard/world': world,
    })
    const { client } = openFriends('/app/activity')
    await screen.findByRole('link', { name: '128e au monde' })
    isDown = true
    await act(() => client.invalidateQueries())
    await screen.findByText(/De mémoire/)
    isDown = false
    world.mockImplementation(whenUp(myPlaceAt(127)))
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('link', { name: '127e au monde' })).toBeInTheDocument()
    expect(screen.queryByText(/De mémoire/)).not.toBeInTheDocument()
  })

  it('folds a long day after four beers', async () => {
    answerWith(Array.from({ length: 9 }, () => friendBeerWith({ addedAt: today })))
    openFriends('/app/activity')
    const more = await screen.findByRole('button', { name: 'Voir les 5 autres' })
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    await userEvent.click(more)
    expect(screen.getAllByRole('listitem')).toHaveLength(9)
    expect(more).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem').at(4)?.querySelector('a')).toHaveFocus()
  })

  it('reads the news again when the member comes back to the app', async () => {
    const requests = answerWith([])
    openFriends('/app/activity')
    await screen.findByRole('heading', { name: 'C’est le calme plat' })
    act(() => {
      window.dispatchEvent(new Event('visibilitychange'))
    })
    await waitFor(() =>
      expect(newsRoutes(requests)).toEqual([
        'GET /me/feed',
        'GET /me/sent-beers',
        'GET /me/feed',
        'GET /me/sent-beers',
      ]),
    )
  })

  it('leads to the search when there is nothing new', async () => {
    answerWith([])
    const { container } = openFriends('/app/activity')
    expect(await screen.findByRole('heading', { name: 'C’est le calme plat' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Trouver un ami' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that the beers are coming', () => {
    stubApi({ 'GET /me/feed': () => new Promise<Response>(() => undefined) })
    openFriends('/app/activity')
    expect(screen.getByRole('status')).toHaveTextContent('Les dernières bières de tes amis')
  })

  it('puts the beer that a friend sent above the news', async () => {
    answerWith([friendBeerWith({ addedAt: today })], { received: [receivedBeerWith()] })
    const { container } = openFriends('/app/activity')
    const card = await screen.findByRole('link', { name: /t’envoie une bière/ })
    expect(card).toHaveTextContent('Inès t’envoie une bière')
    expect(card).toHaveTextContent('Canular Cerise')
    expect(card).toHaveTextContent('Gros coup de cœur')
    expect(card).toHaveAttribute('href', '/app/collection/canular-cerise')
    const news = screen.getByRole('article')
    expect(card.compareDocumentPosition(news)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('tells that a friend tried a beer that I sent, with both ratings', async () => {
    answerWith([friendBeerWith()], { tasted: [tastedBeerWith()] })
    const { container } = openFriends('/app/activity')
    const card = await screen.findByRole('link', { name: /a goûté ta bière/ })
    expect(card).toHaveTextContent('Lucas a goûté ta bière')
    expect(within(card).getByLabelText('Lucas, note 4 sur 5')).toBeInTheDocument()
    expect(within(card).getByLabelText('Toi, note 4,5 sur 5')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves out a rating that is not given yet', async () => {
    answerWith([friendBeerWith()], { tasted: [tastedBeerWith({ rating: null })] })
    openFriends('/app/activity')
    const card = await screen.findByRole('link', { name: /a goûté ta bière/ })
    expect(within(card).queryByLabelText(/^Lucas/)).not.toBeInTheDocument()
    expect(within(card).getByLabelText('Toi, note 4,5 sur 5')).toBeInTheDocument()
  })

  it('shows a sent beer even when the friends uncapped nothing', async () => {
    answerWith([], { received: [receivedBeerWith()] })
    openFriends('/app/activity')
    expect(await screen.findByRole('link', { name: /t’envoie une bière/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'C’est le calme plat' })).toBeInTheDocument()
  })

  it('folds the sent beers after three', async () => {
    answerWith([friendBeerWith()], {
      received: ['one', 'two', 'three'].map((id) => receivedBeerWith({ beer: sentBeer(id) })),
      tasted: ['four', 'five'].map((id) => tastedBeerWith({ beer: sentBeer(id) })),
    })
    openFriends('/app/activity')
    const more = await screen.findByRole('button', { name: 'Voir les 2 autres' })
    expect(screen.queryByRole('link', { name: /a goûté ta bière/ })).not.toBeInTheDocument()
    await userEvent.click(more)
    const returned = screen.getAllByRole('link', { name: /a goûté ta bière/ })
    expect(returned).toHaveLength(2)
    expect(returned[0]).toHaveFocus()
    expect(more).not.toBeInTheDocument()
  })

  it('still shows the news when the sent beers do not come', async () => {
    stubApi({
      'GET /me/feed': () => Response.json([friendBeerWith()]),
      'GET /me/sent-beers': refusal(500, 'unexpected'),
    })
    openFriends('/app/activity')
    expect(await screen.findByRole('article')).toBeInTheDocument()
  })

  it('says that the sent beers come from memory when only they could not be read', async () => {
    let sent = replying(sentBeersWith({ received: [receivedBeerWith()] }))
    stubApi({
      'GET /me/feed': () => Response.json([friendBeerWith()]),
      'GET /me/sent-beers': () => sent(),
    })
    const { client } = openFriends('/app/activity')
    await screen.findByRole('article')
    sent = refusal(400, 'unexpected')
    await act(() => client.invalidateQueries())
    expect(await screen.findAllByText(/De mémoire/)).toHaveLength(1)
  })
})
