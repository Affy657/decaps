import { PATHS } from '@/shared/paths'
import { accountCases } from './accountCases'
import { adminCases } from './adminCases'
import { arrivalCases } from './arrivalCases'
import { activityCases, appCases, collectionCases, friendsCases, profileCases } from './memberCases'
import { scanCases } from './scanCases'
import { toolsCases } from './toolsCases'
import type { SimulatedCase } from './simulatedCase'

export const CASES = {
  account: accountCases,
  scan: scanCases,
  collection: collectionCases,
  activity: activityCases,
  friends: friendsCases,
  profile: profileCases,
  tools: toolsCases,
  arrival: arrivalCases,
  app: appCases,
  admin: adminCases,
}

export type Place = keyof typeof CASES

export type CaseNames = {
  readonly [Shown in Place]: Readonly<Record<keyof (typeof CASES)[Shown], string>>
}

const PLACE_OF_PATH: readonly (readonly [string, Place])[] = [
  [PATHS.scan, 'scan'],
  [PATHS.collection, 'collection'],
  [PATHS.styles, 'collection'],
  [PATHS.wishes, 'collection'],
  [PATHS.series, 'collection'],
  [PATHS.activity, 'activity'],
  [PATHS.friends, 'friends'],
  [PATHS.members, 'friends'],
  [PATHS.profile, 'profile'],
  [PATHS.extras, 'profile'],
  [PATHS.tools, 'tools'],
  ['/app/admin', 'admin'],
  [PATHS.signIn, 'arrival'],
  [PATHS.newProfile, 'arrival'],
]

export const placeOf = (pathname: string): Place =>
  PLACE_OF_PATH.find(([start]) => pathname.startsWith(start))?.[1] ?? 'account'

export const isPlace = (name: string): name is Place => name in CASES

export const PLACES: readonly Place[] = Object.keys(CASES).filter(isPlace)

export const casesOf = (place: Place): readonly (readonly [string, SimulatedCase])[] =>
  Object.entries<SimulatedCase>(CASES[place])
