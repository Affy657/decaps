export const PATHS = {
  home: '/',
  app: '/app',
  signIn: '/app/sign-in',
  code: '/app/sign-in/code',
  googleReturn: '/app/sign-in/google',
  newProfile: '/app/new-profile',
  scan: '/app/scan',
  collection: '/app/collection',
  activity: '/app/activity',
  friends: '/app/friends',
  findFriend: '/app/friends/search',
  following: '/app/friends/following',
  followers: '/app/friends/followers',
  members: '/app/members',
  profile: '/app/profile',
  editProfile: '/app/profile/edit',
  favorites: '/app/profile/favorites',
  sentBeers: '/app/profile/sent-beers',
  settings: '/app/settings',
  feedback: '/app/feedback',
  news: '/app/news',
  privacy: '/privacy',
  legalNotice: '/legal',
  reviews: '/app/admin/reviews',
  claims: '/app/admin/claims',
  changes: '/app/admin/changes',
  catalog: '/app/admin/beers',
  reports: '/app/admin/reports',
  receivedFeedback: '/app/admin/feedback',
  merge: '/app/admin/merge',
  memberAdditions: '/app/admin/members',
} as const

export const beerPath = (beer: string) => `${PATHS.collection}/${beer}`

export const rightFormatPath = (beer: string, format: string) =>
  `${beerPath(beer)}/formats/${format}`

export const memberPath = (username: string) => `${PATHS.members}/${encodeURIComponent(username)}`

export const memberCollectionPath = (username: string) => `${memberPath(username)}/collection`

export const comparisonPath = (username: string) => `${memberPath(username)}/comparison`

export const profileLinkPath = (username: string) => `/${encodeURIComponent(username)}`

export const memberAdditionsPath = (username: string) =>
  `${PATHS.memberAdditions}/${encodeURIComponent(username)}`
