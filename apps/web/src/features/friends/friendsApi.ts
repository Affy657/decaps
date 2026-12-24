import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type CatalogBeer,
  type FriendBeer,
  type MemberProfile,
  type MemberSummary,
  type Pile,
} from '@/shared/api/client'

export async function readLeaderboard(): Promise<readonly Pile[]> {
  return dataOf(await apiClient.GET('/me/leaderboard'))
}

export async function readFollowing(): Promise<readonly MemberSummary[]> {
  return dataOf(await apiClient.GET('/me/following'))
}

export async function readFollowers(): Promise<readonly MemberSummary[]> {
  return dataOf(await apiClient.GET('/me/followers'))
}

export async function searchMembers(username: string): Promise<readonly MemberSummary[]> {
  return dataOf(await apiClient.GET('/members', { params: { query: { username } } }))
}

export async function readMember(username: string): Promise<MemberProfile> {
  return dataOf(await apiClient.GET('/members/{username}', { params: { path: { username } } }))
}

export async function readFeed(): Promise<readonly FriendBeer[]> {
  return dataOf(await apiClient.GET('/me/feed'))
}

export async function readBeer(beer: string): Promise<CatalogBeer> {
  return dataOf(await apiClient.GET('/beers/{beer}', { params: { path: { beer } } }))
}

export async function follow(username: string): Promise<void> {
  checkAnswer(await apiClient.PUT('/me/following/{username}', { params: { path: { username } } }))
}

export async function unfollow(username: string): Promise<void> {
  checkAnswer(
    await apiClient.DELETE('/me/following/{username}', { params: { path: { username } } }),
  )
}
