import type { FriendBeer } from '@/shared/api/client'

export type FeedGroup = Pick<FriendBeer, 'username' | 'badgeColor' | 'tier'> & {
  readonly photo: string | null
  readonly key: string
  readonly latest: Date
  readonly beers: readonly FriendBeer[]
}

export function groupFeed(feed: readonly FriendBeer[]): FeedGroup[] {
  const groups = new Map<string, FeedGroup>()
  for (const beer of feed) {
    const { username, badgeColor, tier, memberPhoto: photo } = beer
    const latest = new Date(beer.addedAt)
    const key = `${username} ${latest.toDateString()}`
    const group = groups.get(key) ?? { key, username, badgeColor, tier, photo, latest, beers: [] }
    groups.set(key, { ...group, beers: [...group.beers, beer] })
  }
  return [...groups.values()]
}
