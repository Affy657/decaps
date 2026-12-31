import { accountCases, strikeCases } from './accountCases'
import { adminCases } from './adminCases'
import { arrivalCases } from './arrivalCases'
import {
  activityCases,
  appCases,
  collectionCases,
  friendsCases,
  notificationCases,
  profileCases,
  recapCases,
} from './memberCases'
import { canCases, scanCases, scanTroubleCases, unknownCodeCases } from './scanCases'
import { toolsCases } from './toolsCases'
import type { SimulatedCase } from './simulatedCase'

export const CASES = {
  scan: scanCases,
  unknownCode: unknownCodeCases,
  can: canCases,
  scanTrouble: scanTroubleCases,
  collection: collectionCases,
  activity: activityCases,
  friends: friendsCases,
  receivedNotifications: notificationCases,
  recap: recapCases,
  profile: profileCases,
  strikes: strikeCases,
  account: accountCases,
  tools: toolsCases,
  arrival: arrivalCases,
  app: appCases,
  admin: adminCases,
}

export type Place = keyof typeof CASES

export type CaseNames = {
  readonly [Shown in Place]: Readonly<Record<keyof (typeof CASES)[Shown], string>>
}

export const isPlace = (name: string): name is Place => name in CASES

export const PLACES: readonly Place[] = Object.keys(CASES).filter(isPlace)

export const casesOf = (place: Place): readonly (readonly [string, SimulatedCase])[] =>
  Object.entries<SimulatedCase>(CASES[place])
