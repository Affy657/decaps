import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { MemberProfile, MemberSummary } from '@/shared/api/client'
import {
  follow,
  readFeed,
  readFollowers,
  readFollowing,
  readLeaderboard,
  readMember,
  readMemberCollection,
  readSentBeers,
  searchMembers,
  unfollow,
} from './friendsApi'

const FRIENDS_KEY = ['friends']
const LEADERBOARD_KEY = [...FRIENDS_KEY, 'leaderboard']
const LISTS_KEY = [...FRIENDS_KEY, 'lists']
const PROFILES_KEY = [...FRIENDS_KEY, 'profiles']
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
    queryKey: [...FRIENDS_KEY, 'feed'],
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
  return useQuery({
    queryKey: [...FRIENDS_KEY, 'collections', username],
    queryFn: () => readMemberCollection(username),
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
