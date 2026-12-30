import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type FriendBeer,
  type MemberBeer,
  type MemberExtra,
  type MemberProfile,
  type MemberSummary,
  type Pile,
  type ReportSubject,
  type SentBeers,
  type WorldPlace,
  type WorldRanks,
} from '@/shared/api/client'
import type { Statistic } from '@/shared/domain/statistic'

export async function readLeaderboard(): Promise<readonly Pile[]> {
  return dataOf(await apiClient.GET('/me/leaderboard'))
}

export async function readWorldLeaderboard(statistic: Statistic): Promise<readonly WorldPlace[]> {
  return dataOf(
    await apiClient.GET('/me/leaderboard/world', { params: { query: { by: statistic } } }),
  )
}

export async function readWorldRanks(): Promise<WorldRanks> {
  return dataOf(await apiClient.GET('/me/leaderboard/world/ranks'))
}

export async function readFollowing(): Promise<readonly MemberSummary[]> {
  return dataOf(await apiClient.GET('/me/following'))
}

export async function readFollowers(): Promise<readonly MemberSummary[]> {
  return dataOf(await apiClient.GET('/me/followers'))
}

export async function readBlockedMembers(): Promise<readonly MemberSummary[]> {
  return dataOf(await apiClient.GET('/me/blocked-members'))
}

export async function searchMembers(username: string): Promise<readonly MemberSummary[]> {
  return dataOf(await apiClient.GET('/members', { params: { query: { username } } }))
}

export async function readMember(username: string): Promise<MemberProfile> {
  return dataOf(await apiClient.GET('/members/{username}', { params: { path: { username } } }))
}

export async function readMemberCollection(username: string): Promise<readonly MemberBeer[]> {
  return dataOf(
    await apiClient.GET('/members/{username}/collection', { params: { path: { username } } }),
  )
}

export async function readMemberExtras(username: string): Promise<readonly MemberExtra[]> {
  return dataOf(
    await apiClient.GET('/members/{username}/extras', { params: { path: { username } } }),
  )
}

export async function readFeed(): Promise<readonly FriendBeer[]> {
  return dataOf(await apiClient.GET('/me/feed'))
}

export async function readSentBeers(): Promise<SentBeers> {
  return dataOf(await apiClient.GET('/me/sent-beers'))
}

export async function follow(username: string): Promise<void> {
  checkAnswer(await apiClient.PUT('/me/following/{username}', { params: { path: { username } } }))
}

export async function unfollow(username: string): Promise<void> {
  checkAnswer(
    await apiClient.DELETE('/me/following/{username}', { params: { path: { username } } }),
  )
}

export async function blockMember(username: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/me/blocked-members/{username}', { params: { path: { username } } }),
  )
}

export async function unblockMember(username: string): Promise<void> {
  checkAnswer(
    await apiClient.DELETE('/me/blocked-members/{username}', { params: { path: { username } } }),
  )
}

const cheeredBeer = (username: string, beer: string) => ({ params: { path: { username, beer } } })

export async function raiseCheer(username: string, beer: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/members/{username}/collection/{beer}/cheer', cheeredBeer(username, beer)),
  )
}

export async function takeCheerBack(username: string, beer: string): Promise<void> {
  checkAnswer(
    await apiClient.DELETE(
      '/members/{username}/collection/{beer}/cheer',
      cheeredBeer(username, beer),
    ),
  )
}

export async function reportMember(username: string, subject: ReportSubject): Promise<void> {
  checkAnswer(
    await apiClient.POST('/members/{username}/reports', {
      params: { path: { username } },
      body: { subject },
    }),
  )
}
