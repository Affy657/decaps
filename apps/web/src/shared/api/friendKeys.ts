import type { Statistic } from '../domain/statistic'

export const FRIENDS_KEY = ['friends']
export const FEED_KEY = [...FRIENDS_KEY, 'feed']
export const LEADERBOARD_KEY = [...FRIENDS_KEY, 'leaderboard']
export const WORLD_KEY = [...FRIENDS_KEY, 'world']
export const WORLD_RANKS_KEY = [...WORLD_KEY, 'ranks']
export const PROFILES_KEY = [...FRIENDS_KEY, 'profiles']

export const worldKey = (statistic: Statistic) => [...WORLD_KEY, 'by', statistic]
export const profileKey = (username: string) => [...PROFILES_KEY, username.toLowerCase()]
export const memberCollectionKey = (username: string) => [
  ...FRIENDS_KEY,
  'collections',
  username.toLowerCase(),
]
export const memberExtrasKey = (username: string) => [
  ...FRIENDS_KEY,
  'extras',
  username.toLowerCase(),
]
