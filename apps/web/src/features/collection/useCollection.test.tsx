import { onlineManager, QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepCopy, readCopy } from '@/shared/api/copies'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { UNKNOWN_TASTE } from '@/shared/domain/taste'
import { withClient } from '@/shared/test/withApp'
import { toCollectedBeer } from './collectedBeer'
import { addToCollection } from './collectionCache'
import { isCollection } from './copiedCollection'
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

const copiedBeers = () => readCopy('collection', isCollection)?.data.beers

describe('useCollection', () => {
  afterEach(() => {
    localStorage.clear()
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

  it('shows the copy of the phone without a network, with the time of its reading', async () => {
    keepCopy('collection', { ...collectionOf(), beers: [beerWith()] }, 1000)
    onlineManager.setOnline(false)
    const { result } = read()
    await waitFor(() => expect(result.current.problem).toBe('offline'))
    expect(result.current.collection?.beers).toEqual([beerWith()])
    expect(result.current.readAt).toBe(1000)
  })

  it('reads the copy of a full beer, and none that lost a field', () => {
    const full = toCollectedBeer(
      ownedBeer({
        catalogPhoto: { small: '/small', large: '/large' },
        rating: 4.5,
        taste: { ...UNKNOWN_TASTE, bitter: 5 },
        favoriteFormat: 'bottle33',
      }),
    )
    keepCopy('collection', { ...collectionOf(), beers: [full] })
    expect(copiedBeers()).toEqual([full])
    keepCopy('collection', { ...collectionOf(), beers: [{ ...full, formats: [] }] })
    expect(copiedBeers()).toBeUndefined()
    keepCopy('collection', { ...collectionOf(), beers: [full], progress: undefined })
    expect(copiedBeers()).toBeUndefined()
  })

  it('adds a scanned beer to the copy', async () => {
    keepCopy('collection', { ...collectionOf(), beers: [beerWith()] }, 1000)
    await addToCollection(new QueryClient(), beerWith({ id: 'pipeau' }), PROGRESS)
    expect(copiedBeers()?.map(({ id }) => id)).toEqual(['pipeau', 'postiche'])
  })

  it('shows a scanned beer first, then reads again what its first times and its tier changed', async () => {
    const late = heldAnswer()
    const answers = [
      Promise.resolve(Response.json(collectionOf(ownedBeer(), ownedBeer({ id: 'pipeau' })))),
    ]
    const requests = stubApi({ 'GET /me/collection': () => answers.shift() ?? late.promise })
    const { client, result } = read()
    await waitFor(() => expect(result.current.collection).toBeDefined())
    await act(() => addToCollection(client, beerWith({ id: 'pipeau', liked: true }), PROGRESS))
    await waitFor(() => expect(result.current.collection?.progress).toEqual(PROGRESS))
    expect(result.current.collection?.beers.map(({ id, liked }) => [id, liked])).toEqual([
      ['pipeau', true],
      ['postiche', false],
    ])
    await waitFor(() => expect(requests).toHaveLength(2))
    late.release(Response.json(collectionOf(ownedBeer({ id: 'pipeau' }))))
    await waitFor(() => expect(result.current.collection?.beers).toHaveLength(1))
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
