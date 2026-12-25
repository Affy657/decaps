import { onlineManager, QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { addToCollection } from './collectionCache'
import { beerWith, collectionOf, ownedBeer } from './testBeers'
import { useCollection } from './useCollection'

const PROGRESS = {
  experience: 130,
  level: 6,
  levelProgress: 0,
  remainingExperience: 60,
  tier: null,
}

function read() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return { client, ...renderHook(useCollection, { wrapper: withClient(client) }) }
}

describe('useCollection', () => {
  afterEach(() => {
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
  })

  it('reads the beers of the member', async () => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(ownedBeer())) })
    const { result } = read()
    await waitFor(() => expect(result.current.collection?.beers).toEqual([beerWith()]))
    expect(result.current.collection?.progress.level).toBe(5)
    expect(result.current.problem).toBeNull()
  })

  it('names the problem, then reads again', async () => {
    stubApi({ 'GET /me/collection': refusal(500, 'unexpected') })
    const { result } = read()
    await waitFor(() => expect(result.current.problem).toBe('unexpected'))
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf()) })
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.collection?.beers).toEqual([]))
  })

  it('says that there is no network', async () => {
    onlineManager.setOnline(false)
    const { result } = read()
    await waitFor(() => expect(result.current.problem).toBe('offline'))
  })

  it('shows a scanned beer first, without asking for the whole collection again', async () => {
    const requests = stubApi({
      'GET /me/collection': () =>
        Response.json(collectionOf(ownedBeer(), ownedBeer({ id: 'pipeau' }))),
    })
    const { client, result } = read()
    await waitFor(() => expect(result.current.collection).toBeDefined())
    await act(() => addToCollection(client, beerWith({ id: 'pipeau', liked: true }), PROGRESS))
    await waitFor(() => expect(result.current.collection?.progress).toEqual(PROGRESS))
    expect(result.current.collection?.beers.map(({ id, liked }) => [id, liked])).toEqual([
      ['pipeau', true],
      ['postiche', false],
    ])
    expect(requests).toHaveLength(1)
  })

  it('reads again when a beer arrives during the reading, which may have missed it', async () => {
    const early = heldAnswer()
    const late = Response.json(collectionOf(ownedBeer({ id: 'pipeau' }), ownedBeer()))
    const answers = [early.promise, Promise.resolve(late)]
    const requests = stubApi({ 'GET /me/collection': () => answers.shift() ?? late })
    const { client, result } = read()
    await waitFor(() => expect(requests).toHaveLength(1))
    await act(() => addToCollection(client, beerWith({ id: 'pipeau' }), PROGRESS))
    early.release(Response.json(collectionOf(ownedBeer())))
    await waitFor(() => expect(result.current.collection?.beers).toHaveLength(2))
    expect(requests).toHaveLength(2)
  })

  it('reads again when a beer was already there without being known here', async () => {
    const late = heldAnswer()
    const answers = [Promise.resolve(Response.json(collectionOf())), late.promise]
    stubApi({ 'GET /me/collection': () => answers.shift() ?? late.promise })
    const { client, result } = read()
    await waitFor(() => expect(result.current.collection?.beers).toEqual([]))
    await act(() => addToCollection(client, beerWith(), null))
    await waitFor(() => expect(result.current.collection?.beers).toHaveLength(1))
    late.release(Response.json(collectionOf(ownedBeer(), ownedBeer({ id: 'pipeau' }))))
    await waitFor(() => expect(result.current.collection?.beers).toHaveLength(2))
  })
})
