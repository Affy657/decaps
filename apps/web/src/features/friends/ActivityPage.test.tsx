import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { stubVibrator, removeVibrator } from '@/shared/test/vibrator'
import { openFriends } from './openFriends'
import { friendBeerWith } from './testFriends'

const today = new Date().toISOString()

const answerWith = (feed: readonly unknown[]) =>
  stubApi({ 'GET /me/feed': () => Response.json(feed) })

const noContent = () => new Response(null, { status: 204 })
const sornette = (yours: boolean, others: readonly string[]) =>
  friendBeerWith({
    beerId: 'sornette',
    beerName: 'Sornette',
    addedAt: today,
    cheers: { yours, others: [...others] },
  })
const theButton = () => screen.findByRole('button', { name: 'Trinquer avec Inès, Sornette' })

describe('ActivityPage', () => {
  afterEach(() => vi.unstubAllGlobals())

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
    const beer = await screen.findByRole('link', { name: 'Bobard Ambré' })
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

    it('names nobody under a beer that has no cheer', async () => {
      answerWith([sornette(false, [])])
      openFriends('/app/activity')
      const button = await theButton()
      expect(button).toHaveAttribute('aria-pressed', 'false')
      expect(button).not.toHaveAccessibleDescription()
    })

    it('raises a glass at once, then takes it back', async () => {
      const vibrator = stubVibrator()
      const held = heldAnswer()
      let feed = [sornette(false, ['AD'])]
      const requests = stubApi({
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
        expect(requests.map(({ route }) => route)).toEqual([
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
      const requests = stubApi({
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
        expect(requests.map(({ route }) => route)).toEqual([
          'GET /me/feed',
          CHEER,
          TAKE_BACK,
          'GET /me/feed',
        ]),
      )
      expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('puts the glasses down and says why when the cheer is lost', async () => {
      const held = heldAnswer()
      const feeds = [() => Response.json([sornette(false, [])]), () => held.promise]
      stubApi({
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
      stubApi({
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
      stubApi({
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
      const requests = stubApi({
        'GET /me/feed': () => Response.json([sornette(false, []), other]),
        [CHEER]: () => held.promise,
        'PUT /members/In%C3%A8s/collection/postiche/cheer': noContent,
      })
      openFriends('/app/activity')
      await userEvent.click(await theButton())
      await userEvent.click(screen.getByRole('button', { name: 'Trinquer avec Inès, Postiche' }))
      await waitFor(() =>
        expect(requests.map(({ route }) => route)).toEqual([
          'GET /me/feed',
          CHEER,
          'PUT /members/In%C3%A8s/collection/postiche/cheer',
        ]),
      )
    })
  })

  it('folds a long day after six beers', async () => {
    answerWith(Array.from({ length: 9 }, () => friendBeerWith({ addedAt: today })))
    openFriends('/app/activity')
    const more = await screen.findByRole('button', { name: 'Voir les 3 autres' })
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
    await userEvent.click(more)
    expect(screen.getAllByRole('listitem')).toHaveLength(9)
    expect(more).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem').at(6)?.querySelector('a')).toHaveFocus()
  })

  it('reads the news again when the member comes back to the app', async () => {
    const requests = answerWith([])
    openFriends('/app/activity')
    await screen.findByRole('heading', { name: 'Rien de neuf' })
    act(() => {
      window.dispatchEvent(new Event('visibilitychange'))
    })
    await waitFor(() => expect(requests).toHaveLength(2))
  })

  it('leads to the search when there is nothing new', async () => {
    answerWith([])
    const { container } = openFriends('/app/activity')
    expect(await screen.findByRole('heading', { name: 'Rien de neuf' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Trouver un ami' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that the beers are coming', () => {
    stubApi({ 'GET /me/feed': () => new Promise<Response>(() => undefined) })
    openFriends('/app/activity')
    expect(screen.getByRole('status')).toHaveTextContent('Les dernières bières de tes amis')
  })
})
