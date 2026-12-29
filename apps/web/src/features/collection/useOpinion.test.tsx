import { onlineManager, QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepCopy, readCopy } from '@/shared/api/copies'
import { toRating } from '@/shared/domain/rating'
import { toIntensity, UNKNOWN_TASTE } from '@/shared/domain/taste'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { COLLECTION_KEY } from './collectionCache'
import { isCollection } from './copiedCollection'
import { beerWith, collectionOf } from './testBeers'
import { useOpinion } from './useOpinion'
import { useUnsavedChange } from './useUnsavedChange'
import { vibrate } from '@/shared/feedback/vibrations'

vi.mock('@/shared/feedback/vibrations')

const noContent = () => new Response(null, { status: 204 })
const ONE_HOUR_MS = 3_600_000
const PIPEAU = beerWith({ id: 'pipeau' })

const copied = () => readCopy('collection', isCollection)?.data.beers[0]

function open(beer = PIPEAU) {
  const client = new QueryClient()
  client.setQueryData(COLLECTION_KEY, { ...collectionOf(), beers: [beer, beerWith()] })
  const kept = () =>
    client
      .getQueryData<{ beers: readonly (typeof beer)[] }>(COLLECTION_KEY)
      ?.beers.map(({ rating, liked }) => ({ rating, liked }))
  const wrapper = withClient(client)
  const useBoth = () => ({ ...useOpinion(beer), unsaved: useUnsavedChange() })
  const isOutdated = () => client.getQueryState(COLLECTION_KEY)?.isInvalidated
  return { client, kept, isOutdated, wrapper, ...renderHook(useBoth, { wrapper }) }
}

describe('useOpinion', () => {
  afterEach(() => {
    vi.useRealTimers()
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('writes in the copy of the phone what the server saved, and nothing else', async () => {
    keepCopy('collection', { ...collectionOf(), beers: [PIPEAU] })
    stubApi({
      'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected'),
      'PUT /me/collection/pipeau/like': noContent,
    })
    const { result } = open()
    act(() => result.current.rate(toRating(5)))
    await waitFor(() => expect(result.current.unsaved?.change.part).toBe('rating'))
    act(() => result.current.toggleLike())
    await waitFor(() => expect(copied()?.liked).toBe(true))
    expect(copied()?.rating).toBeNull()
  })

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

  it('keeps an unsaved rating on screen, and saves it again', async () => {
    stubApi({ 'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected') })
    const { result, kept } = open()
    act(() => result.current.rate(toRating(5)))
    await waitFor(() => expect(result.current.unsaved?.change.part).toBe('rating'))
    expect(result.current.rating).toBe(5)
    expect(kept()?.[0]?.rating).toBe(5)
    const requests = stubApi({ 'PUT /me/collection/pipeau/rating': noContent })
    act(() => result.current.unsaved?.saveAgain())
    await waitFor(() => expect(result.current.unsaved).toBeNull())
    expect(requests).toEqual([{ route: 'PUT /me/collection/pipeau/rating', body: { rating: 5 } }])
  })

  it('keeps the taste, and asks for the average again once it is saved', async () => {
    const saved = heldAnswer()
    const requests = stubApi({ 'PUT /me/collection/pipeau/taste': () => saved.promise })
    const { result, client } = open()
    client.setQueryData(['beers', 'pipeau'], {})
    const taste = { ...UNKNOWN_TASTE, bitter: toIntensity(4) }
    act(() => result.current.describe(taste))
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(result.current.taste).toEqual(taste)
    expect(client.getQueryState(['beers', 'pipeau'])?.isInvalidated).toBe(false)
    saved.release(noContent())
    await waitFor(() => expect(client.getQueryState(['beers', 'pipeau'])?.isInvalidated).toBe(true))
    expect(requests).toEqual([{ route: 'PUT /me/collection/pipeau/taste', body: taste }])
  })

  it('reads the collection again when the beer has left it', async () => {
    stubApi({ 'PUT /me/collection/pipeau/rating': refusal(404, 'unknownBeer') })
    const { result, isOutdated } = open()
    act(() => result.current.rate(toRating(5)))
    await waitFor(() => expect(isOutdated()).toBe(true))
    expect(result.current.unsaved).toBeNull()
  })

  it('still tells about an unsaved heart once the beer has left the screen', async () => {
    const refused = heldAnswer()
    stubApi({ 'PUT /me/collection/pipeau/like': () => refused.promise })
    const { result, unmount, wrapper } = open()
    act(() => result.current.toggleLike())
    unmount()
    const { result: elsewhere } = renderHook(useUnsavedChange, { wrapper })
    expect(elsewhere.current).toBeNull()
    refused.release(refusal(500, 'unexpected')())
    await waitFor(() => expect(elsewhere.current?.change.part).toBe('liked'))
  })

  it('does not forget an unsaved rating with time', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    stubApi({ 'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected') })
    const { result, unmount, wrapper } = open()
    act(() => result.current.rate(toRating(5)))
    await waitFor(() => expect(result.current.unsaved?.change.part).toBe('rating'))
    unmount()
    const { result: elsewhere } = renderHook(useUnsavedChange, { wrapper })
    act(() => {
      vi.advanceTimersByTime(ONE_HOUR_MS)
    })
    expect(elsewhere.current?.change.part).toBe('rating')
  })

  it('says it while there is no network, then saves by itself', async () => {
    onlineManager.setOnline(false)
    const requests = stubApi({ 'PUT /me/collection/pipeau/like': noContent })
    const { result } = open()
    act(() => result.current.toggleLike())
    await waitFor(() => expect(result.current.unsaved?.change.part).toBe('liked'))
    expect(requests).toHaveLength(0)
    act(() => onlineManager.setOnline(true))
    await waitFor(() => expect(result.current.unsaved).toBeNull())
    expect(requests).toHaveLength(1)
  })

  it('sends quick ratings one after the other, so that the last one stays', async () => {
    const first = heldAnswer()
    const answers = [first.promise, Promise.resolve(noContent())]
    const requests = stubApi({
      'PUT /me/collection/pipeau/rating': () => answers.shift() ?? noContent(),
    })
    const { result, kept } = open()
    act(() => result.current.rate(toRating(4)))
    act(() => result.current.rate(toRating(3.5)))
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(result.current.rating).toBe(3.5)
    expect(result.current.unsaved).toBeNull()
    first.release(noContent())
    await waitFor(() => expect(requests).toHaveLength(2))
    await waitFor(() => expect(kept()?.[0]?.rating).toBe(3.5))
  })

  it('is felt when a beer is liked, not when the heart is taken back', async () => {
    stubApi({
      'PUT /me/collection/pipeau/like': noContent,
      'DELETE /me/collection/pipeau/like': noContent,
    })
    const { result } = open()
    act(() => result.current.toggleLike())
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('like')
    await waitFor(() => expect(result.current.liked).toBe(true))
    act(() => result.current.toggleLike())
    expect(vibrate).toHaveBeenCalledOnce()
  })
})
