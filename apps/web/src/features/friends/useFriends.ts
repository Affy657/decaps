import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { onShelf, toCollectedExtra } from '@/features/extras/collectedExtra'
import { forgetNotifications } from '@/features/notifications/useReceivedNotifications'
import { changeShown } from '@/shared/api/changeShown'
import type {
  FriendBeer,
  MemberBeer,
  MemberExtra,
  MemberProfile,
  MemberSummary,
} from '@/shared/api/client'
import type { Statistic } from '@/shared/domain/statistic'
import { useTexts } from '@/shared/i18n/useTexts'
import {
  FEED_KEY,
  FRIENDS_KEY,
  LEADERBOARD_KEY,
  memberCollectionKey,
  memberExtrasKey,
  profileKey,
  PROFILES_KEY,
  WORLD_RANKS_KEY,
  worldKey,
} from '@/shared/api/friendKeys'
import { keptOnPhone } from '@/shared/api/keptAnswers'
import {
  follow,
  raiseCheer,
  readFeed,
  readFollowers,
  readFollowing,
  readLeaderboard,
  readMember,
  readMemberCollection,
  readMemberExtras,
  readSentBeers,
  readWorldLeaderboard,
  readWorldRanks,
  searchMembers,
  takeCheerBack,
  unfollow,
} from './friendsApi'
import { toMemberCollection } from './memberCollection'

const CHEERS_KEY = [...FRIENDS_KEY, 'cheers']
const LISTS_KEY = [...FRIENDS_KEY, 'lists']
const FOLLOWING_KEY = [...LISTS_KEY, 'following']
const SHORTEST_USERNAME = 2

type Followable = Pick<MemberSummary, 'username' | 'followed'>

export const isSearchable = (username: string) => username.length >= SHORTEST_USERNAME

export function useLeaderboard() {
  return useQuery({
    queryKey: LEADERBOARD_KEY,
    queryFn: readLeaderboard,
    ...keptOnPhone,
    refetchOnWindowFocus: 'always',
  })
}

export function useWorldLeaderboard(statistic: Statistic) {
  return useQuery({
    queryKey: worldKey(statistic),
    queryFn: () => readWorldLeaderboard(statistic),
    ...keptOnPhone,
  })
}

export function useWorldRanks(enabled: boolean) {
  return useQuery({ queryKey: WORLD_RANKS_KEY, queryFn: readWorldRanks, enabled })
}

export function useFeed() {
  return useQuery({
    queryKey: FEED_KEY,
    queryFn: readFeed,
    ...keptOnPhone,
    refetchOnWindowFocus: 'always',
  })
}

export function useSentBeers() {
  return useQuery({
    queryKey: [...FRIENDS_KEY, 'sent-beers'],
    queryFn: readSentBeers,
    ...keptOnPhone,
    refetchOnWindowFocus: 'always',
  })
}

export function useFollowing() {
  return useQuery({ queryKey: FOLLOWING_KEY, queryFn: readFollowing, ...keptOnPhone })
}

export function useFollowers() {
  return useQuery({ queryKey: [...LISTS_KEY, 'followers'], queryFn: readFollowers, ...keptOnPhone })
}

export function useMemberSearch(username: string) {
  return useQuery({
    queryKey: [...LISTS_KEY, 'search', username],
    queryFn: () => searchMembers(username),
    enabled: isSearchable(username),
    placeholderData: keepPreviousData,
  })
}

const shelfOf = (extras: readonly MemberExtra[]): readonly CollectedBeer[] =>
  extras.map((extra) => onShelf(toCollectedExtra({ ...extra, liked: false })))

export function useMemberExtras(username: string) {
  return useQuery({
    queryKey: memberExtrasKey(username),
    queryFn: () => readMemberExtras(username),
    ...keptOnPhone,
    select: shelfOf,
  })
}

export function useMember(username: string) {
  return useQuery({
    queryKey: profileKey(username),
    queryFn: () => readMember(username),
    ...keptOnPhone,
  })
}

export function useMemberCollection(username: string) {
  const texts = useTexts()
  const select = useCallback(
    (beers: readonly MemberBeer[]) => toMemberCollection(beers, texts),
    [texts],
  )
  return useQuery({
    queryKey: memberCollectionKey(username),
    queryFn: () => readMemberCollection(username),
    ...keptOnPhone,
    select,
  })
}

export function useToggleCheer({ username, beerId }: FriendBeer) {
  const queryClient = useQueryClient()
  const show = (yours: boolean) =>
    changeShown<readonly FriendBeer[]>(queryClient, FEED_KEY, (feed) =>
      feed.map((beer) =>
        beer.username === username && beer.beerId === beerId
          ? { ...beer, cheers: { ...beer.cheers, yours } }
          : beer,
      ),
    )

  return useMutation({
    mutationKey: CHEERS_KEY,
    scope: { id: `cheers ${username} ${beerId}` },
    networkMode: 'always',
    mutationFn: (yours: boolean) =>
      yours ? raiseCheer(username, beerId) : takeCheerBack(username, beerId),
    onMutate: async (yours) => {
      show(yours)
      await queryClient.cancelQueries({ queryKey: FEED_KEY })
    },
    onError: (_, yours) => show(!yours),
    onSettled: () => {
      const isLast = queryClient.isMutating({ mutationKey: CHEERS_KEY }) === 1
      if (isLast) void queryClient.invalidateQueries({ queryKey: FEED_KEY })
    },
  })
}

export function useToggleFollow({ username, followed }: Followable) {
  const queryClient = useQueryClient()
  const toggled = <Member extends Followable>(member: Member): Member =>
    member.username === username ? { ...member, followed: !followed } : member

  return useMutation({
    networkMode: 'always',
    mutationFn: () => (followed ? unfollow(username) : follow(username)),
    onSuccess: async () => {
      const isReading = queryClient
        .getQueryCache()
        .findAll({ queryKey: FRIENDS_KEY, type: 'active' })
        .some(({ state }) => state.fetchStatus !== 'idle' || state.status === 'error')
      forgetNotifications(queryClient)
      await queryClient.cancelQueries({ queryKey: FRIENDS_KEY })
      changeShown<readonly MemberSummary[]>(queryClient, LISTS_KEY, (members) =>
        members.map(toggled),
      )
      changeShown<MemberProfile>(queryClient, PROFILES_KEY, toggled)
      const refreshed = queryClient.invalidateQueries({
        queryKey: FRIENDS_KEY,
        refetchType: isReading ? 'active' : 'none',
      })
      for (const queryKey of followed ? [LEADERBOARD_KEY] : [LEADERBOARD_KEY, FOLLOWING_KEY]) {
        void queryClient.refetchQueries({ queryKey, type: 'active' }, { cancelRefetch: false })
      }
      return refreshed
    },
  })
}
