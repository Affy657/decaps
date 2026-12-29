import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import type { FriendBeer, MemberBeer, MemberProfile, MemberSummary } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import {
  follow,
  raiseCheer,
  readFeed,
  readFollowers,
  readFollowing,
  readLeaderboard,
  readMember,
  readMemberCollection,
  readSentBeers,
  searchMembers,
  takeCheerBack,
  unfollow,
} from './friendsApi'
import { toMemberCollection } from './memberCollection'

export const FRIENDS_KEY = ['friends']
const FEED_KEY = [...FRIENDS_KEY, 'feed']
const CHEERS_KEY = [...FRIENDS_KEY, 'cheers']
const LEADERBOARD_KEY = [...FRIENDS_KEY, 'leaderboard']
const LISTS_KEY = [...FRIENDS_KEY, 'lists']
export const PROFILES_KEY = [...FRIENDS_KEY, 'profiles']
const SHORTEST_USERNAME = 2

type Followable = Pick<MemberSummary, 'username' | 'followed'>

export const isSearchable = (username: string) => username.length >= SHORTEST_USERNAME

export function useLeaderboard() {
  return useQuery({
    queryKey: LEADERBOARD_KEY,
    queryFn: readLeaderboard,
    refetchOnWindowFocus: true,
  })
}

export function useFeed() {
  return useQuery({
    queryKey: FEED_KEY,
    queryFn: readFeed,
    refetchOnWindowFocus: true,
  })
}

export function useSentBeers() {
  return useQuery({
    queryKey: [...FRIENDS_KEY, 'sent-beers'],
    queryFn: readSentBeers,
    refetchOnWindowFocus: true,
  })
}

export function useFollowing() {
  return useQuery({ queryKey: [...LISTS_KEY, 'following'], queryFn: readFollowing })
}

export function useFollowers() {
  return useQuery({ queryKey: [...LISTS_KEY, 'followers'], queryFn: readFollowers })
}

export function useMemberSearch(username: string) {
  return useQuery({
    queryKey: [...LISTS_KEY, 'search', username],
    queryFn: () => searchMembers(username),
    enabled: isSearchable(username),
    placeholderData: keepPreviousData,
  })
}

export function useMember(username: string) {
  return useQuery({
    queryKey: [...PROFILES_KEY, username],
    queryFn: () => readMember(username),
  })
}

export function useMemberCollection(username: string) {
  const texts = useTexts()
  const select = useCallback(
    (beers: readonly MemberBeer[]) => toMemberCollection(beers, texts),
    [texts],
  )
  return useQuery({
    queryKey: [...FRIENDS_KEY, 'collections', username],
    queryFn: () => readMemberCollection(username),
    select,
  })
}

export function useToggleCheer({ username, beerId }: FriendBeer) {
  const queryClient = useQueryClient()
  const show = (yours: boolean) =>
    queryClient.setQueryData<readonly FriendBeer[]>(FEED_KEY, (feed) =>
      feed?.map((beer) =>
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
      const isReading = queryClient.isFetching({ queryKey: FRIENDS_KEY }) > 0
      await queryClient.cancelQueries({ queryKey: FRIENDS_KEY })
      queryClient.setQueriesData<readonly MemberSummary[]>({ queryKey: LISTS_KEY }, (members) =>
        members?.map(toggled),
      )
      queryClient.setQueriesData<MemberProfile>(
        { queryKey: PROFILES_KEY },
        (member) => member && toggled(member),
      )
      const refreshed = queryClient.invalidateQueries({
        queryKey: FRIENDS_KEY,
        refetchType: isReading ? 'active' : 'none',
      })
      void queryClient.refetchQueries(
        { queryKey: LEADERBOARD_KEY, type: 'active' },
        { cancelRefetch: false },
      )
      return refreshed
    },
  })
}
