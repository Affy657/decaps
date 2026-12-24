import { QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { toRating } from '@/shared/domain/rating'
import { refusal, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { COLLECTION_KEY } from './collectionCache'
import { beerWith, collectionOf } from './testBeers'
import { useOpinion } from './useOpinion'

const noContent = () => new Response(null, { status: 204 })
const PIPEAU = beerWith({ id: 'pipeau' })

function open(beer = PIPEAU) {
  const client = new QueryClient()
  client.setQueryData(COLLECTION_KEY, { ...collectionOf(), beers: [beer, beerWith()] })
  const kept = () =>
    client
      .getQueryData<{ beers: readonly (typeof beer)[] }>(COLLECTION_KEY)
      ?.beers.map(({ rating, liked }) => ({ rating, liked }))
  return { kept, ...renderHook(() => useOpinion(beer), { wrapper: withClient(client) }) }
}

describe('useOpinion', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the rating at once and keeps it once it is saved', async () => {
    const requests = stubApi({ 'PUT /me/collection/pipeau/rating': noContent })
    const { result, kept } = open()
    act(() => result.current.rate(toRating(4)))
    await waitFor(() => expect(result.current.rating).toBe(4))
    await waitFor(() =>
      expect(kept()).toEqual([
        { rating: 4, liked: false },
        { rating: null, liked: false },
      ]),
    )
    expect(requests).toEqual([{ route: 'PUT /me/collection/pipeau/rating', body: { rating: 4 } }])
  })

  it('removes the rating', async () => {
    const requests = stubApi({ 'DELETE /me/collection/pipeau/rating': noContent })
    const { result } = open(beerWith({ id: 'pipeau', rating: toRating(2) }))
    expect(result.current.rating).toBe(2)
    act(() => result.current.rate(null))
    await waitFor(() => expect(result.current.rating).toBeNull())
    await waitFor(() => expect(requests).toHaveLength(1))
  })

  it('likes, then changes its mind', async () => {
    const requests = stubApi({
      'PUT /me/collection/pipeau/like': noContent,
      'DELETE /me/collection/pipeau/like': noContent,
    })
    const { result, kept } = open()
    act(() => result.current.toggleLike())
    await waitFor(() => expect(result.current.liked).toBe(true))
    act(() => result.current.toggleLike())
    await waitFor(() => expect(result.current.liked).toBe(false))
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(requests.map(({ route }) => route)).toEqual([
      'PUT /me/collection/pipeau/like',
      'DELETE /me/collection/pipeau/like',
    ])
    await waitFor(() => expect(kept()?.[0]?.liked).toBe(false))
  })

  it('keeps an unsaved rating on screen and offers to save it again', async () => {
    stubApi({ 'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected') })
    const { result, kept } = open()
    act(() => result.current.rate(toRating(5)))
    await waitFor(() => expect(result.current.unsaved).toBe('rating'))
    expect(result.current.rating).toBe(5)
    expect(kept()?.[0]?.rating).toBeNull()
    stubApi({ 'PUT /me/collection/pipeau/rating': noContent })
    act(() => result.current.saveAgain())
    await waitFor(() => expect(kept()?.[0]?.rating).toBe(5))
    expect(result.current.unsaved).toBeNull()
  })

  it('says when the heart is not saved', async () => {
    stubApi({ 'PUT /me/collection/pipeau/like': refusal(500, 'unexpected') })
    const { result, kept } = open()
    act(() => result.current.toggleLike())
    await waitFor(() => expect(result.current.unsaved).toBe('like'))
    stubApi({ 'PUT /me/collection/pipeau/like': noContent })
    act(() => result.current.saveAgain())
    await waitFor(() => expect(kept()?.[0]?.liked).toBe(true))
  })
})
