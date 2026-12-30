import { onlineManager, type QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBrewery } from '@/features/breweries/useBrewery'
import { catalogBeerWith } from '@/features/collection/testBeers'
import { useBeer, beerKey } from '@/features/collection/useBeer'
import { useToggleWish, useWishes, WISHES_KEY } from '@/features/collection/useWishes'
import { ownedExtra } from '@/features/extras/testExtras'
import { EXTRAS_KEY, useExtras, useKeepExtra, useRemoveExtra } from '@/features/extras/useExtras'
import { friendBeerWith, profileWith } from '@/features/friends/testFriends'
import {
  useFeed,
  useFollowers,
  useFollowing,
  useLeaderboard,
  useWorldLeaderboard,
  useMember,
  useMemberCollection,
  useSentBeers,
  useToggleCheer,
  useToggleFollow,
} from '@/features/friends/useFriends'
import { useBlockMember } from '@/features/friends/useBlocks'
import {
  RECEIVED_NOTIFICATIONS_KEY,
  useReceivedNotifications,
} from '@/features/notifications/useReceivedNotifications'
import { useOwnAdditions } from '@/features/profile/useOwnAdditions'
import { useSeries } from '@/features/series/useSeries'
import { keepCopy } from '@/shared/api/copies'
import { FEED_KEY, profileKey } from '@/shared/api/friendKeys'
import { keepAnswers } from '@/shared/api/keptAnswers'
import { createQueryClient } from '@/shared/api/queryClient'
import { toRating } from '@/shared/domain/rating'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { stubCaches } from '@/shared/test/caches'
import { withClient } from '@/shared/test/withApp'

const YESTERDAY = Date.now() - 24 * 60 * 60_000
const POSTICHE = catalogBeerWith({ id: 'postiche', name: 'Postiche' })
const CHEERED = friendBeerWith({ username: 'lucas', beerId: 'postiche' })
const LUCAS = profileWith({ username: 'lucas', followed: false })
const CITRON = ownedExtra('Citron')
const CHEER = 'PUT /members/lucas/collection/postiche/cheer'
const replying = (json: unknown) => () => Response.json(json)
const noContent = () => new Response(null, { status: 204 })

const isBeforeToday = (client: QueryClient, key: readonly string[]) =>
  client.getQueryState(key)?.dataUpdatedAt === YESTERDAY

function openWishable() {
  const client = createQueryClient()
  client.setQueryData(beerKey('postiche'), POSTICHE, { updatedAt: YESTERDAY })
  return renderHook(() => ({ beer: useBeer('postiche'), wish: useToggleWish(POSTICHE) }), {
    wrapper: withClient(client),
  }).result
}

describe('the screens that the phone keeps', () => {
  let addresses: () => Promise<readonly string[]>

  beforeEach(() => {
    addresses = stubCaches()
    keepCopy('profile', SAMPLE_PROFILE)
  })

  afterEach(() => {
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it.each<readonly [string, string, () => unknown]>([
    ['the activity', '/me/feed', useFeed],
    ['the leaderboard', '/me/leaderboard', useLeaderboard],
    ['the world leaderboard', '/me/leaderboard/world', () => useWorldLeaderboard('beers')],
    ['the beers that friends sent', '/me/sent-beers', useSentBeers],
    ['the followed members', '/me/following', useFollowing],
    ['the followers', '/me/followers', useFollowers],
    ['a member', '/members/lucas', () => useMember('lucas')],
    ['the collection of a member', '/members/lucas/collection', () => useMemberCollection('lucas')],
    ['a beer', '/beers/postiche', () => useBeer('postiche')],
    ['a brewery', '/breweries/factice', () => useBrewery('factice')],
    ['the wish list', '/me/wishes', useWishes],
    ['the series', '/series', useSeries],
    ['the cans that are not beers', '/me/extras', useExtras],
    ['the beers sent for checking', '/me/additions', useOwnAdditions],
  ])('hold %s', async (_, address, useScreen) => {
    stubApi({ [`GET ${address}`]: () => Response.json([]) })
    const client = createQueryClient()
    await keepAnswers(client, '1.0.0')
    renderHook(useScreen, { wrapper: withClient(client) })
    await vi.waitFor(async () => expect(await addresses()).toHaveLength(1))
  })

  it('forget a member who is blocked, on the phone too', async () => {
    let beers = replying([])
    const requests = stubApi({
      'GET /me/feed': () => Response.json([CHEERED]),
      'GET /beers/postiche': () => Response.json(POSTICHE),
      'GET /members/lucas/collection': () => beers(),
      'GET /me/notifications': replying([]),
      'PUT /me/blocked-members/lucas': noContent,
    })
    const client = createQueryClient()
    await keepAnswers(client, '1.0.0')
    const wrapper = withClient(client)
    const visited = renderHook(() => [useFeed(), useBeer('postiche'), useReceivedNotifications()], {
      wrapper,
    })
    renderHook(() => useMemberCollection('lucas'), { wrapper })
    await vi.waitFor(async () => expect(await addresses()).toHaveLength(4))
    visited.unmount()
    beers = refusal(404, 'unknownMember')
    const { result } = renderHook(() => useBlockMember('lucas'), { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(requests.map(({ route }) => route)).toContain('PUT /me/blocked-members/lucas')
    await vi.waitFor(async () => expect(await addresses()).toHaveLength(0))
  })

  it('do not look just read after the rating of a can that never left the phone', async () => {
    const held = heldAnswer()
    stubApi({ 'PUT /me/extras/Citron': () => held.promise })
    const client = createQueryClient()
    client.setQueryData(EXTRAS_KEY, [CITRON], { updatedAt: YESTERDAY })
    const { result } = renderHook(useKeepExtra, { wrapper: withClient(client) })
    act(() => result.current.mutate({ id: 'Citron', rating: toRating(4), liked: false }))
    await waitFor(() => expect(client.getQueryData(EXTRAS_KEY)).toMatchObject([{ rating: 4 }]))
    expect(isBeforeToday(client, EXTRAS_KEY)).toBe(true)
    held.release(refusal(503, 'unexpected')())
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(isBeforeToday(client, EXTRAS_KEY)).toBe(true)
  })

  it('read the cans again after a removal when their last reading failed', async () => {
    const answers = [refusal(400, 'unexpected'), replying([])]
    stubApi({
      'GET /me/extras': () => answers.shift()?.() ?? Response.error(),
      'DELETE /me/extras/Citron': noContent,
    })
    const client = createQueryClient()
    client.setQueryData(EXTRAS_KEY, [CITRON], { updatedAt: YESTERDAY })
    const { result } = renderHook(() => ({ shelf: useExtras(), remove: useRemoveExtra() }), {
      wrapper: withClient(client),
    })
    await waitFor(() => expect(result.current.shelf.isError).toBe(true))
    act(() => result.current.remove.mutate('Citron'))
    await waitFor(() => expect(result.current.shelf.isSuccess).toBe(true))
    expect(result.current.shelf.data).toEqual([])
  })

  it('do not look just read after a cheer that never left the phone', async () => {
    const held = heldAnswer()
    stubApi({ [CHEER]: () => held.promise })
    const client = createQueryClient()
    client.setQueryData(FEED_KEY, [CHEERED], { updatedAt: YESTERDAY })
    const { result } = renderHook(() => useToggleCheer(CHEERED), { wrapper: withClient(client) })
    act(() => result.current.mutate(true))
    await waitFor(() =>
      expect(client.getQueryData(FEED_KEY)).toMatchObject([{ cheers: { yours: true } }]),
    )
    expect(isBeforeToday(client, FEED_KEY)).toBe(true)
    held.release(refusal(503, 'unexpected')())
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(isBeforeToday(client, FEED_KEY)).toBe(true)
  })

  it('finish the reading of a beer that a wish interrupted', async () => {
    const slow = heldAnswer()
    const answers = [() => slow.promise, () => Response.json({ ...POSTICHE, name: 'Read again' })]
    stubApi({
      'GET /beers/postiche': () => answers.shift()?.() ?? slow.promise,
      'PUT /me/wishes/postiche': noContent,
    })
    const result = openWishable()
    act(() => result.current.wish.mutate())
    await waitFor(() => expect(result.current.beer.data?.name).toBe('Read again'))
  })

  it('read a beer again after a wish when its last reading failed', async () => {
    const answers = [refusal(400, 'unexpected'), () => Response.json({ ...POSTICHE, name: 'Read' })]
    stubApi({
      'GET /beers/postiche': () => answers.shift()?.() ?? noContent(),
      'PUT /me/wishes/postiche': noContent,
    })
    const result = openWishable()
    await waitFor(() => expect(result.current.beer.isError).toBe(true))
    act(() => result.current.wish.mutate())
    await waitFor(() => expect(result.current.beer.data?.name).toBe('Read'))
  })

  it('forget the notifications of a member who is no longer followed', async () => {
    stubApi({ 'DELETE /me/following/lucas': noContent })
    const client = createQueryClient()
    client.setQueryData(RECEIVED_NOTIFICATIONS_KEY, [])
    const { result } = renderHook(() => useToggleFollow({ ...LUCAS, followed: true }), {
      wrapper: withClient(client),
    })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(client.getQueryData(RECEIVED_NOTIFICATIONS_KEY)).toBeUndefined()
  })

  it('read a member again after a follow when the last reading failed', async () => {
    const answers = [refusal(400, 'unexpected'), () => Response.json({ ...LUCAS, beerCount: 99 })]
    stubApi({
      'GET /members/lucas': () => answers.shift()?.() ?? noContent(),
      'PUT /me/following/lucas': noContent,
    })
    const client = createQueryClient()
    client.setQueryData(profileKey('lucas'), LUCAS, { updatedAt: YESTERDAY })
    const { result } = renderHook(
      () => ({ member: useMember('lucas'), follow: useToggleFollow(LUCAS) }),
      { wrapper: withClient(client) },
    )
    await waitFor(() => expect(result.current.member.isError).toBe(true))
    act(() => result.current.follow.mutate())
    await waitFor(() => expect(result.current.member.data?.beerCount).toBe(99))
  })

  it('keep saying that they come from memory while a cheer is on its way', async () => {
    const held = heldAnswer()
    stubApi({ 'GET /me/feed': refusal(400, 'unexpected'), [CHEER]: () => held.promise })
    const client = createQueryClient()
    client.setQueryData(FEED_KEY, [CHEERED], { updatedAt: YESTERDAY })
    const { result } = renderHook(() => ({ feed: useFeed(), cheer: useToggleCheer(CHEERED) }), {
      wrapper: withClient(client),
    })
    await waitFor(() => expect(result.current.feed.isError).toBe(true))
    act(() => result.current.cheer.mutate(true))
    await waitFor(() => expect(result.current.feed.data?.[0]?.cheers.yours).toBe(true))
    expect(result.current.feed.isError).toBe(true)
  })

  it('read the wish list again when a wish left it during its reading', async () => {
    const slow = heldAnswer()
    const answers = [() => slow.promise, () => Response.json([])]
    stubApi({
      'GET /me/wishes': () => answers.shift()?.() ?? slow.promise,
      'DELETE /me/wishes/postiche': noContent,
    })
    const client = createQueryClient()
    client.setQueryData(WISHES_KEY, [POSTICHE], { updatedAt: YESTERDAY })
    const wrapper = withClient(client)
    renderHook(useWishes, { wrapper }).unmount()
    const { result } = renderHook(() => useToggleWish({ ...POSTICHE, isWished: true }), { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    slow.release(Response.json([POSTICHE]))
    await waitFor(() => expect(client.isFetching()).toBe(0))
    const list = renderHook(useWishes, { wrapper })
    await waitFor(() => expect(list.result.current.data).toEqual([]))
  })
})
