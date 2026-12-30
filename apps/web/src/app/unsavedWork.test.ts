import { MutationObserver, QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useChangeCollection } from '@/features/collection/collectionChanges'
import { beerWith } from '@/features/collection/testBeers'
import { refusal, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { hasUnsavedWork } from './unsavedWork'

function send(answer: () => Promise<void>) {
  const queryClient = new QueryClient()
  const sending = new MutationObserver(queryClient, { mutationFn: answer })
    .mutate()
    .catch(() => undefined)
  return { queryClient, sending }
}

const LIKE = 'PUT /me/collection/pipeau/like'

function likePipeau() {
  const queryClient = new QueryClient()
  const { result } = renderHook(useChangeCollection, { wrapper: withClient(queryClient) })
  const beer = beerWith({ id: 'pipeau' })
  const like = () => {
    act(() => result.current({ beer, part: 'liked', value: true, isRepeated: false }))
  }
  const statuses = () =>
    queryClient
      .getMutationCache()
      .getAll()
      .map(({ state }) => state.status)
  return { queryClient, like, statuses }
}

describe('hasUnsavedWork', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('has none before the member changes anything', () => {
    expect(hasUnsavedWork(new QueryClient())).toBe(false)
  })

  it('has some until the server answers', async () => {
    const { queryClient } = send(() => new Promise(() => undefined))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(hasUnsavedWork(queryClient)).toBe(true)
  })

  it('has some while the member can still undo', async () => {
    const { queryClient, sending } = send(() => Promise.resolve())
    await sending
    expect(hasUnsavedWork(queryClient)).toBe(true)
    await vi.advanceTimersByTimeAsync(10_000)
    expect(hasUnsavedWork(queryClient)).toBe(false)
  })

  it('has some after a refusal, which the member can send again', async () => {
    const { queryClient, sending } = send(() => Promise.reject(new Error('Refused')))
    await sending
    await vi.advanceTimersByTimeAsync(10_000)
    expect(hasUnsavedWork(queryClient)).toBe(true)
  })

  it('has some while a refused change of the collection waits to be sent again', async () => {
    stubApi({ [LIKE]: refusal(500, 'unexpected') })
    const { queryClient, like, statuses } = likePipeau()
    like()
    await waitFor(() => expect(statuses()).toEqual(['error']))
    await vi.advanceTimersByTimeAsync(10_000)
    expect(hasUnsavedWork(queryClient)).toBe(true)
  })

  it('has none left once the refused change is saved', async () => {
    stubApi({ [LIKE]: refusal(500, 'unexpected') })
    const { queryClient, like, statuses } = likePipeau()
    like()
    await waitFor(() => expect(statuses()).toEqual(['error']))
    stubApi({ [LIKE]: () => new Response(null, { status: 204 }) })
    like()
    await waitFor(() => expect(statuses()).toEqual(['error', 'success']))
    await vi.advanceTimersByTimeAsync(10_000)
    expect(hasUnsavedWork(queryClient)).toBe(false)
  })

  it('has none for a beer that has left the collection', async () => {
    stubApi({ [LIKE]: refusal(404, 'unknownBeer') })
    const { queryClient, like, statuses } = likePipeau()
    like()
    await waitFor(() => expect(statuses()).toEqual(['error']))
    expect(hasUnsavedWork(queryClient)).toBe(false)
  })
})
