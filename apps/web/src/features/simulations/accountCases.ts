import { SIMULATED_PASSKEY } from '@/features/account/knownPasskey'
import type { OwnStrike, Profile } from '@/shared/api/client'
import { PATHS } from '@/shared/paths'
import { answering, BROKEN, onceSent, refusing } from '@/shared/simulation/simulation'
import { daysFromNow } from './daysFromNow'
import { EMPTY_COLLECTION, HUGE_COLLECTION } from './sampleBeers'
import { CROWD_BLOCKED } from './sampleFriends'
import { TEN_PASSKEYS } from './samplePasskeys'
import { ONLY_SESSION, TEN_SESSIONS, THREE_SESSIONS } from './sampleSessions'
import { caseAt } from './simulatedCase'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 10) Chrome/150.0.0.0 Mobile Safari/537.36'
const BAD_REQUEST = 400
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

const passkeyHere = { kept: { passkey: SIMULATED_PASSKEY } }
const passkeyOffered = { kept: { 'passkey-offer': 'due' } }
const installationOfferedOn = (userAgent: string) => ({
  kept: { 'installation-offer': 'due' },
  userAgent,
})
const passkeyNotCreated = { 'POST /me/passkeys': refusing(BAD_REQUEST, 'passkeyRefused') }

export const accountCases = {
  welcomeTour: caseAt(
    PATHS.collection,
    { 'GET /me/collection': answering(EMPTY_COLLECTION) },
    { kept: { 'welcome-tour': 'due' } },
  ),
  installationOnIphone: caseAt(PATHS.collection, {}, installationOfferedOn(IPHONE)),
  installationOnAndroid: caseAt(PATHS.collection, {}, installationOfferedOn(ANDROID)),
  passkeyOffer: caseAt(PATHS.collection, {}, passkeyOffered),
  passkeyOfferFailed: caseAt(PATHS.collection, passkeyNotCreated, passkeyOffered),
  noPasskey: caseAt(PATHS.devices, {
    'GET /me/passkeys': onceSent(
      'POST /me/passkeys',
      answering([]),
      answering(TEN_PASSKEYS.slice(0, 1)),
    ),
  }),
  tenPasskeys: caseAt(PATHS.devices, { 'GET /me/passkeys': answering(TEN_PASSKEYS) }, passkeyHere),
  passkeyAlreadyHere: caseAt(PATHS.devices, {}, passkeyHere),
  stuckPasskeys: caseAt(PATHS.devices, {
    ...passkeyNotCreated,
    'DELETE /me/passkeys/{passkey}': BROKEN,
  }),
  tenDevices: caseAt(PATHS.devices, { 'GET /me/sessions': answering(TEN_SESSIONS) }),
  onlyDevice: caseAt(PATHS.devices, { 'GET /me/sessions': answering(ONLY_SESSION) }),
  stuckDevice: caseAt(PATHS.devices, {
    'GET /me/sessions': answering(THREE_SESSIONS),
    'DELETE /me/sessions': BROKEN,
    'DELETE /me/sessions/{session}': BROKEN,
  }),
  mutedKinds: caseAt(PATHS.notificationSettings, {
    'GET /me/notifications/muted': answering({ kinds: ['cheerReceived', 'photoApproved'] }),
  }),
  stuckMuting: caseAt(PATHS.notificationSettings, { 'PUT /me/notifications/muted': BROKEN }),
  brokenKinds: caseAt(PATHS.notificationSettings, { 'GET /me/notifications/muted': BROKEN }),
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
