import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { SentBeers } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { friendBeerWith, receivedBeerWith, sentBeersWith, tastedBeerWith } from './testFriends'

const today = new Date().toISOString()

const sentBeer = (id: string) => ({ ...receivedBeerWith().beer, id })

const answerWith = (feed: readonly unknown[], sent: Partial<SentBeers> = {}) =>
  stubApi({
    'GET /me/feed': () => Response.json(feed),
    'GET /me/sent-beers': () => Response.json(sentBeersWith(sent)),
  })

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
    await waitFor(() =>
      expect(requests.map(({ route }) => route)).toEqual([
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
    expect(await screen.findByRole('heading', { name: 'Rien de neuf' })).toBeInTheDocument()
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
    expect(screen.getByRole('heading', { name: 'Rien de neuf' })).toBeInTheDocument()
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
      'GET /me/sent-beers': refusal(403, 'unexpected'),
    })
    openFriends('/app/activity')
    expect(await screen.findByRole('article')).toBeInTheDocument()
  })
})
