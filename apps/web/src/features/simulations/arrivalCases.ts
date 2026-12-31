import { SIMULATED_PASSKEY } from '@/features/account/knownPasskey'
import { REFUSED_BY_GOOGLE_PATH, type GoogleProblem } from '@/features/account/googleSignIn'
import type { Profile } from '@/shared/api/client'
import type { ApiErrorCode } from '@/shared/api/errors'
import { beerLinkPath, PATHS, profileLinkPath } from '@/shared/paths'
import { answering, onceSent, refusing } from '@/shared/simulation/simulation'
import type { SimulatedAnswers } from '@/shared/simulation/simulatedAnswers'
import { BEER_TO_FIND, CATALOG_BEER, EMPTY_COLLECTION } from './sampleBeers'
import { LUCAS, myPile, PUBLIC_BEER, PUBLIC_BEER_TO_FIND } from './sampleFriends'
import { STRANGERS, worldOf } from './sampleWorld'
import { caseAt, type SimulatedCase } from './simulatedCase'

type Kept = Readonly<Record<string, string | null>>

const INSTAGRAM_ON_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148 Instagram 390.0'
const MESSENGER_ON_ANDROID =
  'Mozilla/5.0 (Linux; Android 15; Pixel 7; wv) Mobile [FB_IAB/Orca-Android;FBAV/500.0]'
const EMAIL = 'prenom@exemple.fr'
const BAD_REQUEST = 400
const FORBIDDEN = 403
const CONFLICT = 409
const TOO_MANY = 429
const UNAVAILABLE = 503
const NOBODY = refusing(401, 'unexpected')

const nobody: Kept = {
  invitation: null,
  passkey: null,
  inviter: null,
  'pending-code': null,
  'sign-up': null,
  'embedded-browser': null,
}
const invited: Kept = { ...nobody, invitation: 'simulation' }

const newMemberAnswers = (profile: Profile): SimulatedAnswers => ({
  'GET /me': NOBODY,
  'POST /auth/codes': answering({ membersOnly: false }),
  'POST /auth/sessions': answering({ profileNeeded: true }),
  'POST /me': answering(profile),
  'GET /profiles/{username}': answering({ ...LUCAS }),
  'GET /beers/{beer}/public': answering(PUBLIC_BEER),
  'GET /me/collection': answering(EMPTY_COLLECTION),
  'GET /me/feed': answering([]),
  'GET /me/leaderboard': answering([myPile(profile.username)]),
  ...worldOf(STRANGERS),
  'GET /me/followers': answering([]),
  'GET /me/following': answering([]),
})

const arrivingAt = (path: string, answers: SimulatedAnswers = {}, kept = invited) =>
  caseAt(path, (profile) => ({ ...newMemberAnswers(profile), ...answers }), { kept })

const arrivingInside =
  (userAgent: string, path: string, kept: Kept): SimulatedCase =>
  (profile) => ({ ...arrivingAt(path, {}, kept)(profile), userAgent })

const pendingCode = (membersOnly: boolean) =>
  JSON.stringify({ email: EMAIL, sentAt: Date.now(), membersOnly })

const enteringCode =
  (answers: SimulatedAnswers = {}): SimulatedCase =>
  (profile) =>
    arrivingAt(PATHS.code, answers, { ...invited, 'pending-code': pendingCode(false) })(profile)

const refusedCode = (status: number, code: ApiErrorCode) =>
  enteringCode({ 'POST /auth/sessions': refusing(status, code) })

const refusedEmail = (status: number, code: ApiErrorCode) =>
  arrivingAt(PATHS.signIn, { 'POST /auth/codes': refusing(status, code) })

const refusedByGoogle = (problem: GoogleProblem) => arrivingAt(`${PATHS.home}?problem=${problem}`)

const googleCases = {
  refused: refusedByGoogle('refused'),
  addressExcluded: refusedByGoogle('addressExcluded'),
  unmanagedAddress: refusedByGoogle('unmanagedAddress'),
} satisfies Record<GoogleProblem, SimulatedCase>

const knowingPasskey = (answers: SimulatedAnswers): SimulatedCase =>
  arrivingAt(PATHS.home, answers, { ...nobody, passkey: SIMULATED_PASSKEY })

const refusedPasskey = (code: ApiErrorCode) =>
  knowingPasskey({ 'POST /auth/passkeys/sessions': refusing(BAD_REQUEST, code) })

export const arrivalCases = {
  newMember: arrivingAt(PATHS.home),
  withoutInvitation: arrivingAt(PATHS.home, {}, nobody),
  membersOnly: (profile: Profile) =>
    arrivingAt(
      PATHS.code,
      { 'POST /auth/sessions': refusing(FORBIDDEN, 'notInvited') },
      { ...nobody, 'pending-code': pendingCode(true) },
    )(profile),
  wrongCode: refusedCode(BAD_REQUEST, 'wrongCode'),
  expiredCode: refusedCode(BAD_REQUEST, 'expiredCode'),
  excludedAddress: refusedCode(FORBIDDEN, 'addressExcluded'),
  tooManyCodes: refusedEmail(TOO_MANY, 'tooManyCodes'),
  noMoreCodes: refusedEmail(TOO_MANY, 'noMoreCodesForNow'),
  emailNotSent: refusedEmail(UNAVAILABLE, 'emailNotSent'),
  usernameTaken: (profile: Profile) =>
    arrivingAt(
      PATHS.newProfile,
      { 'POST /me': [refusing(CONFLICT, 'usernameTaken'), answering(profile)] },
      { ...invited, 'sign-up': String(Date.now()) },
    )(profile),
  knownPasskey: (profile: Profile) =>
    knowingPasskey({
      'GET /me': onceSent('POST /auth/passkeys/sessions', NOBODY, answering(profile)),
    })(profile),
  passkeyRefused: refusedPasskey('passkeyRefused'),
  unknownPasskey: refusedPasskey('unknownPasskey'),
  googleRefused: googleCases.refused,
  googleNotInvited: arrivingAt(REFUSED_BY_GOOGLE_PATH, {}, nobody),
  googleAddressExcluded: googleCases.addressExcluded,
  googleUnmanagedAddress: googleCases.unmanagedAddress,
  profileLink: arrivingAt(profileLinkPath(LUCAS.username), {}, nobody),
  insideInstagram: arrivingInside(INSTAGRAM_ON_IPHONE, profileLinkPath(LUCAS.username), invited),
  insideMessenger: arrivingInside(MESSENGER_ON_ANDROID, PATHS.home, nobody),
  beerLink: arrivingAt(beerLinkPath(CATALOG_BEER.id), {}, nobody),
  beerLinkToFind: arrivingAt(
    beerLinkPath(BEER_TO_FIND.id),
    { 'GET /beers/{beer}/public': answering(PUBLIC_BEER_TO_FIND) },
    nobody,
  ),
}
