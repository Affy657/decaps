import type { OwnStrike, Profile } from '@/shared/api/client'
import { PATHS } from '@/shared/paths'
import { answering, BROKEN } from '@/shared/simulation/simulation'
import { daysFromNow } from './daysFromNow'
import { EMPTY_COLLECTION, HUGE_COLLECTION } from './sampleBeers'
import { CROWD_BLOCKED } from './sampleFriends'
import { ONLY_SESSION, TEN_SESSIONS, THREE_SESSIONS } from './sampleSessions'
import { caseAt } from './simulatedCase'

const SUSPENSION_DAYS = 30
const STRIKE_DAYS = 180

const strikeWith = (facts: Partial<OwnStrike>): OwnStrike => ({
  id: 'simulated-strike',
  reason: 'fakeBeer',
  beerName: 'Canular Cerise',
  expiresAt: daysFromNow(STRIKE_DAYS),
  additionsBlockedUntil: null,
  suspends: false,
  rank: 1,
  isAcknowledged: false,
  ...facts,
})

const read = (strike: OwnStrike): OwnStrike => ({ ...strike, isAcknowledged: true })

const struck = (...strikes: readonly OwnStrike[]) =>
  [answering([...strikes]), answering(strikes.map(read))] as const

const suspended = (profile: Profile) =>
  answering({ ...profile, deletionAt: daysFromNow(SUSPENSION_DAYS) })

export const strikeCases = {
  firstStrike: caseAt(PATHS.collection, () => ({ 'GET /me/strikes': struck(strikeWith({})) })),
  secondStrike: caseAt(PATHS.collection, () => ({
    'GET /me/strikes': struck(
      strikeWith({
        reason: 'offTopicPhoto',
        beerName: null,
        rank: 2,
        additionsBlockedUntil: daysFromNow(SUSPENSION_DAYS),
      }),
    ),
  })),
  suspended: caseAt(PATHS.collection, (profile) => ({
    'GET /me': suspended(profile),
    'GET /me/strikes': answering([
      strikeWith({ reason: 'offensiveContent', beerName: null, rank: 3, suspends: true }),
    ]),
  })),
}

export const accountCases = {
  tenDevices: caseAt(PATHS.devices, { 'GET /me/sessions': answering(TEN_SESSIONS) }),
  onlyDevice: caseAt(PATHS.devices, { 'GET /me/sessions': answering(ONLY_SESSION) }),
  stuckDevice: caseAt(PATHS.devices, {
    'GET /me/sessions': answering(THREE_SESSIONS),
    'DELETE /me/sessions': BROKEN,
    'DELETE /me/sessions/{session}': BROKEN,
  }),
  blockedMembers: caseAt(PATHS.blockedMembers),
  manyBlocked: caseAt(PATHS.blockedMembers, {
    'GET /me/blocked-members': answering(CROWD_BLOCKED),
  }),
  nobodyBlocked: caseAt(PATHS.blockedMembers, { 'GET /me/blocked-members': answering([]) }),
  stuckUnblocking: caseAt(PATHS.blockedMembers, {
    'DELETE /me/blocked-members/{username}': BROKEN,
  }),
  hugeData: caseAt(PATHS.myData, { 'GET /me/collection': answering(HUGE_COLLECTION) }),
  emptyData: caseAt(PATHS.myData, { 'GET /me/collection': answering(EMPTY_COLLECTION) }),
  brokenData: caseAt(PATHS.myData, { 'GET /me/collection': BROKEN }),
}
