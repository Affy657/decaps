export const PATHS = {
  home: '/',
  app: '/app',
  signIn: '/app/sign-in',
  code: '/app/sign-in/code',
  invitation: '/app/sign-in/invitation',
  googleReturn: '/app/sign-in/google',
  newProfile: '/app/new-profile',
  scan: '/app/scan',
  collection: '/app/collection',
  wishes: '/app/wishes',
  series: '/app/series',
  activity: '/app/activity',
  friends: '/app/friends',
  worldLeaderboard: '/app/friends/world',
  findFriend: '/app/friends/search',
  following: '/app/friends/following',
  followers: '/app/friends/followers',
  members: '/app/members',
  breweries: '/app/breweries',
  map: '/app/map',
  profile: '/app/profile',
  editProfile: '/app/profile/edit',
  favorites: '/app/profile/favorites',
  sentBeers: '/app/profile/sent-beers',
  extras: '/app/extras',
  settings: '/app/settings',
  devices: '/app/settings/devices',
  blockedMembers: '/app/settings/blocked',
  myData: '/app/settings/data',
  notificationSettings: '/app/settings/notifications',
  notifications: '/app/notifications',
  feedback: '/app/feedback',
  news: '/app/news',
  alcoholFacts: '/app/tools',
  unitPrice: '/app/tools/unit-price',
  bloodAlcohol: '/app/tools/blood-alcohol',
  game: '/app/game',
  privacy: '/privacy',
  legalNotice: '/legal',
  reviews: '/app/admin/reviews',
  queues: '/app/admin/queues',
  extraReviews: '/app/admin/extras',
  claims: '/app/admin/claims',
  changes: '/app/admin/changes',
  catalog: '/app/admin/beers',
  knownCodes: '/app/admin/codes',
  knownBreweries: '/app/admin/breweries',
  reports: '/app/admin/reports',
  receivedFeedback: '/app/admin/feedback',
  merge: '/app/admin/merge',
  memberAdditions: '/app/admin/members',
  secondCheck: '/app/admin/second-check',
  assistant: '/app/admin/assistant',
  connectAssistant: '/app/admin/assistant/authorization',
  usage: '/app/admin/usage',
} as const

export const SERIES_PAGES = [PATHS.series, PATHS.breweries, PATHS.map, PATHS.wishes] as const

export const FRIENDS_PAGES = [PATHS.activity, PATHS.friends, PATHS.worldLeaderboard] as const

export const TAB_PAGES = [PATHS.collection, PATHS.series, PATHS.activity, PATHS.profile] as const

export const FACT_KEY = 'fact'

export const unwellFriendPath = `${PATHS.alcoholFacts}?${FACT_KEY}=unwellFriend`

export const beerPath = (beer: string) => `${PATHS.collection}/${beer}`

export const FORMAT_KEY = 'format'

export const beerInFormatPath = (beer: string, format: string) =>
  `${beerPath(beer)}?${FORMAT_KEY}=${format}`

export function beerChangePath(beer: string, format?: string): string {
  const change = `${beerPath(beer)}/change`
  return format === undefined ? change : `${change}?${FORMAT_KEY}=${format}`
}

export const breweryPath = (brewery: string) => `${PATHS.breweries}/${brewery}`

export const seriesPath = (series: string) => `${PATHS.series}/${series}`

export const beerLinkPath = (beer: string) => `/beers/${beer}`

export const rightFormatPath = (beer: string, format: string) =>
  `${beerPath(beer)}/formats/${format}`

export const beerPhotoPath = (beer: string, format: string) =>
  `${rightFormatPath(beer, format)}/photo`

export const memberPath = (username: string) => `${PATHS.members}/${encodeURIComponent(username)}`

export const memberCollectionPath = (username: string) => `${memberPath(username)}/collection`

export const memberExtrasPath = (username: string) => `${memberPath(username)}/extras`

export const memberSeriesPath = (username: string) => `${memberPath(username)}/series`

export const commonBeersPath = (username: string) => `${memberPath(username)}/comparison/beers`

export const profileLinkPath = (username: string) => `/${encodeURIComponent(username)}`

const PROFILE_LINK_PATH = /^\/([^/]+)$/
const PAGES = new Set<string>(Object.values(PATHS))

export function usernameInLink(link: string): string | null {
  try {
    const { origin, pathname } = new URL(link)
    if (origin !== window.location.origin || PAGES.has(pathname)) return null
    const username = PROFILE_LINK_PATH.exec(pathname)?.[1]
    return username === undefined ? null : decodeURIComponent(username)
  } catch {
    return null
  }
}

export const memberAdditionsPath = (username: string) =>
  `${PATHS.memberAdditions}/${encodeURIComponent(username)}`
