import { QueryObserver, type QueryClient } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startSimulation, stopSimulation } from '../simulation/simulation'
import { stubCaches } from '../test/caches'
import { forgetCopies, keepCopy } from './copies'
import { ApiError } from './errors'
import { keepAnswers, keptOnPhone } from './keptAnswers'
import { createQueryClient } from './queryClient'

const FEED = ['friends', 'feed']
const NOW = Date.UTC(2026, 11, 29, 20)
const DAY = 24 * 60 * 60_000

const missing = () => Promise.reject(new ApiError(404, 'unknownBeer'))

const read = (client: QueryClient, queryKey: readonly string[], answer: unknown) =>
  client.query({ queryKey, queryFn: () => answer, ...keptOnPhone })

async function openApp(version = '1.0.0'): Promise<QueryClient> {
  const client = createQueryClient()
  await keepAnswers(client, version)
  return client
}

const shownNextTime = async (queryKey: readonly string[] = FEED) =>
  (await openApp()).getQueryData(queryKey)

describe('the answers that the phone keeps', () => {
  let addresses: () => Promise<readonly string[]>

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
    addresses = stubCaches()
    keepCopy('profile', { username: 'Adrien' })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  const areKept = (count: number) =>
    vi.waitFor(async () => expect(await addresses()).toHaveLength(count))

  it('show the next time that the app opens, with the time of their reading', async () => {
    await read(await openApp(), FEED, ['a new beer'])
    await areKept(1)
    vi.setSystemTime(NOW + DAY)
    const next = await openApp()
    expect(next.getQueryData(FEED)).toEqual(['a new beer'])
    expect(next.getQueryState(FEED)?.dataUpdatedAt).toBe(NOW)
  })

  it('are read again from the server by the screen that shows them', async () => {
    await read(await openApp(), FEED, ['a new beer'])
    await areKept(1)
    const observer = new QueryObserver(await openApp(), {
      queryKey: FEED,
      queryFn: () => ['two new beers'],
      ...keptOnPhone,
    })
    const stop = observer.subscribe(vi.fn())
    expect(observer.getCurrentResult().data).toEqual(['a new beer'])
    await vi.waitFor(() => expect(observer.getCurrentResult().data).toEqual(['two new beers']))
    stop()
  })

  it('never replace what the server said since the app opened', async () => {
    await read(await openApp(), FEED, ['a new beer'])
    await areKept(1)
    const client = createQueryClient()
    client.setQueryData(FEED, ['two new beers'])
    await keepAnswers(client, '1.0.0')
    expect(client.getQueryData(FEED)).toEqual(['two new beers'])
  })

  it('follow what the member changes on a screen', async () => {
    const client = await openApp()
    await read(client, FEED, ['a new beer'])
    client.setQueryData(FEED, ['a new beer, cheered'])
    await vi.waitFor(async () => expect(await shownNextTime()).toEqual(['a new beer, cheered']))
  })

  it('leave out what no screen asked to keep', async () => {
    const client = await openApp()
    await client.query({ queryKey: ['my-invitation'], queryFn: () => 'secret' })
    await read(client, FEED, ['a new beer'])
    await areKept(1)
    expect(await shownNextTime(['my-invitation'])).toBeUndefined()
  })

  it('go away with the member', async () => {
    const client = await openApp()
    await read(client, FEED, ['a new beer'])
    await areKept(1)
    forgetCopies()
    await areKept(0)
    await read(client, ['beers', 'postiche'], 'a late answer')
    keepCopy('profile', { username: 'Lucas' })
    expect(await shownNextTime(['beers', 'postiche'])).toBeUndefined()
    await areKept(0)
  })

  it('never show to another member, even if they could not be erased', async () => {
    await read(await openApp(), FEED, ['a new beer'])
    await areKept(1)
    keepCopy('profile', { username: 'Lucas' })
    expect(await shownNextTime()).toBeUndefined()
    await areKept(0)
  })

  it('last a week', async () => {
    await read(await openApp(), FEED, ['a new beer'])
    await areKept(1)
    vi.setSystemTime(NOW + 7 * DAY + 1)
    expect(await shownNextTime()).toBeUndefined()
    await areKept(0)
  })

  it('are not trusted by another version of the app', async () => {
    await read(await openApp(), FEED, ['a new beer'])
    await areKept(1)
    expect((await openApp('1.1.0')).getQueryData(FEED)).toBeUndefined()
    await areKept(0)
  })

  it('make room for the newest ones', async () => {
    const client = await openApp()
    const places = Array.from({ length: 62 }, (_, place) => place)
    await places.reduce(async (previous, place) => {
      await previous
      vi.setSystemTime(NOW + place)
      await read(client, ['beers', String(place)], place)
    }, Promise.resolve())
    await areKept(62)
    const next = await openApp()
    expect(next.getQueryData(['beers', '1'])).toBeUndefined()
    expect(next.getQueryData(['beers', '2'])).toBe(2)
    await areKept(60)
  })

  it('forget what no longer exists', async () => {
    const client = await openApp()
    const beer = ['beers', 'postiche']
    await read(client, beer, 'Postiche')
    await areKept(1)
    await client
      .query({ queryKey: beer, queryFn: missing, staleTime: 0, ...keptOnPhone })
      .catch(() => undefined)
    await areKept(0)
    expect(await shownNextTime(beer)).toBeUndefined()
  })

  it('stay as they are during a test case', async () => {
    const client = await openApp()
    await read(client, FEED, ['a new beer'])
    await areKept(1)
    startSimulation({ path: '/app' })
    await read(client, ['beers', 'postiche'], 'an invented beer')
    forgetCopies()
    stopSimulation()
    expect(await shownNextTime()).toEqual(['a new beer'])
    await areKept(1)
  })

  it('leave the app alone on a phone that keeps nothing', async () => {
    vi.stubGlobal('caches', { open: () => Promise.reject(new Error('Refused')) })
    const client = await openApp()
    await expect(read(client, FEED, ['a new beer'])).resolves.toEqual(['a new beer'])
  })
})
