import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { stubApi } from '@/shared/test/answers'
import { openFriends } from './openFriends'
import { friendBeerWith } from './testFriends'

const today = new Date().toISOString()

const answerWith = (feed: readonly unknown[]) =>
  stubApi({ 'GET /me/feed': () => Response.json(feed) })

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
