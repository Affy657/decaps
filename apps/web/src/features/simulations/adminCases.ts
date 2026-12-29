import { memberAdditionsPath, PATHS } from '@/shared/paths'
import { answering, DONE, refusing } from '@/shared/simulation/simulation'
import {
  CLOSED_ASSISTANT,
  CONNECTED_ASSISTANT,
  NEW_ASSISTANT,
  UNDONE_FACT,
} from './sampleAssistant'
import { GAPS, NOTHING_TO_COMPLETE } from './sampleGaps'
import {
  ALCOHOL_FREE_ENTRY,
  BLOCKED_MEMBER,
  CODE,
  DUPLICATES,
  ENTRY,
  NEW_BEER,
  NEW_CAN,
  NOTHING_TO_CHECK,
  OTHER_ENTRY,
  REVIEWS,
  SEVERAL_CHANGES,
  SUSPENDED_MEMBER,
  WARNED_MEMBER,
} from './sampleReviews'
import {
  FEW_RECOVERY_CODES,
  NEW_KEY,
  NEW_RECOVERY_CODES,
  NO_SECOND_CHECK,
  SECOND_CHECK_ASKED,
  SECOND_CHECK_PASSED,
} from './sampleSecondCheck'
import { FIRST_FIGURES, USAGE } from './sampleUsage'
import { caseAt } from './simulatedCase'

const BAD_REQUEST = 400
const FORBIDDEN = 403
const CONFLICT = 409
const TOO_MANY_REQUESTS = 429

const reviewing = {
  'GET /admin/reviews': answering(REVIEWS),
  'GET /admin/catalog-gaps': answering(GAPS),
}

const movedFrom = new URLSearchParams({ beer: ENTRY.id, name: ENTRY.name }).toString()
const movedTo = new URLSearchParams({
  other: OTHER_ENTRY.id,
  otherName: OTHER_ENTRY.name,
}).toString()
const bothToMerge = new URLSearchParams({
  beer: OTHER_ENTRY.id,
  name: OTHER_ENTRY.name,
  other: ALCOHOL_FREE_ENTRY.id,
  otherName: ALCOHOL_FREE_ENTRY.name,
}).toString()
const NEW_ENTRY = `${PATHS.catalog}/new`

const settingUp = {
  'POST /admin/second-check/key': answering(NEW_KEY),
  'PUT /admin/second-check/key': answering(NEW_RECOVERY_CODES),
} as const

const refusingCode = (status: number, code: 'wrongCode' | 'tooManyWrongCodes') =>
  caseAt(PATHS.reviews, {
    ...reviewing,
    'GET /admin/second-check': answering(SECOND_CHECK_ASKED),
    'POST /admin/second-check/proofs': refusing(status, code),
  })

export const adminCases = {
  everythingToCheck: caseAt(PATHS.reviews, reviewing),
  nothingToCheck: caseAt(PATHS.reviews, {
    'GET /admin/reviews': answering(NOTHING_TO_CHECK),
    'GET /admin/catalog-gaps': answering(NOTHING_TO_COMPLETE),
  }),
  severalChanges: caseAt(`${PATHS.changes}/${SEVERAL_CHANGES}`, {
    ...reviewing,
    'GET /admin/members/{username}/additions': answering(WARNED_MEMBER),
  }),
  blockedMember: caseAt(memberAdditionsPath(BLOCKED_MEMBER.username), {
    'GET /admin/members/{username}/additions': answering(BLOCKED_MEMBER),
  }),
  suspendedMember: caseAt(memberAdditionsPath(SUSPENDED_MEMBER.username), {
    'GET /admin/members/{username}/additions': answering(SUSPENDED_MEMBER),
  }),
  possibleDuplicate: caseAt(`${PATHS.reviews}/${NEW_BEER}`, {
    ...reviewing,
    'GET /admin/beers': answering(DUPLICATES),
    'POST /admin/beers/merge': DONE,
  }),
  canToCheck: caseAt(`${PATHS.extraReviews}/${NEW_CAN}`, {
    ...reviewing,
    'PUT /admin/extra-additions/{extraAddition}/approval': DONE,
    'PUT /admin/extra-additions/{extraAddition}/rejection': DONE,
    'PUT /admin/extras/{extra}/photo': DONE,
  }),
  misreadCode: caseAt(`${PATHS.catalog}/${ENTRY.id}`, {
    'PUT /admin/codes/{gtin}/replacement': [refusing(CONFLICT, 'codeTaken'), DONE],
  }),
  mergeRefused: caseAt(`${PATHS.merge}?${bothToMerge}`, {
    'GET /admin/beers': answering([OTHER_ENTRY, ALCOHOL_FREE_ENTRY]),
    'POST /admin/beers/merge': refusing(CONFLICT, 'onlyOneAlcoholFree'),
  }),
  codeToMove: caseAt(`${PATHS.knownCodes}/${CODE}?${movedFrom}`, {
    'PUT /admin/codes/{gtin}/beer': DONE,
  }),
  moveRefused: caseAt(`${PATHS.knownCodes}/${CODE}?${movedFrom}&${movedTo}`, {
    'PUT /admin/codes/{gtin}/beer': refusing(CONFLICT, 'beerToCheck'),
  }),
  beerToSplit: caseAt(`${NEW_ENTRY}?code=${CODE}&${movedFrom}`, {
    'PUT /admin/codes/{gtin}/beer': DONE,
  }),
  beerToCreate: caseAt(NEW_ENTRY, {
    'POST /admin/beers': [refusing(CONFLICT, 'codeTaken'), DONE],
  }),
  setSecondCheckUp: caseAt(PATHS.reviews, {
    ...reviewing,
    ...settingUp,
    'GET /admin/second-check': [answering(NO_SECOND_CHECK), answering(SECOND_CHECK_PASSED)],
  }),
  enterCode: caseAt(PATHS.reviews, {
    ...reviewing,
    'GET /admin/second-check': [answering(SECOND_CHECK_ASKED), answering(SECOND_CHECK_PASSED)],
  }),
  wrongSecondCode: refusingCode(BAD_REQUEST, 'wrongCode'),
  tooManyWrongCodes: refusingCode(TOO_MANY_REQUESTS, 'tooManyWrongCodes'),
  sensitiveAction: caseAt(memberAdditionsPath(WARNED_MEMBER.username), {
    'GET /admin/members/{username}/additions': [
      answering(WARNED_MEMBER),
      answering(BLOCKED_MEMBER),
    ],
    'PUT /admin/members/{username}/addition-block': [
      refusing(FORBIDDEN, 'secondCheckNeeded'),
      DONE,
    ],
  }),
  fewRecoveryCodes: caseAt(PATHS.secondCheck, {
    ...settingUp,
    'GET /admin/second-check': [answering(FEW_RECOVERY_CODES), answering(SECOND_CHECK_PASSED)],
  }),
  usage: caseAt(PATHS.usage, { 'GET /admin/usage': answering(USAGE) }),
  firstWeek: caseAt(PATHS.usage, { 'GET /admin/usage': answering(FIRST_FIGURES) }),
  assistantToConnect: caseAt(PATHS.assistant, {
    'GET /admin/assistant': answering(NEW_ASSISTANT),
  }),
  assistantConnected: caseAt(PATHS.assistant, {
    'GET /admin/assistant': [answering(CONNECTED_ASSISTANT), answering(CLOSED_ASSISTANT)],
    'DELETE /admin/assistant': DONE,
  }),
  factToUndo: caseAt(PATHS.assistant, {
    'GET /admin/assistant': [answering(CONNECTED_ASSISTANT), answering(UNDONE_FACT)],
    'DELETE /admin/assistant/facts/{fact}': DONE,
  }),
  factChanged: caseAt(PATHS.assistant, {
    'GET /admin/assistant': answering(CONNECTED_ASSISTANT),
    'DELETE /admin/assistant/facts/{fact}': refusing(CONFLICT, 'factChangedSince'),
  }),
  assistantRefused: caseAt(PATHS.connectAssistant, {
    'GET /admin/assistant': answering(NEW_ASSISTANT),
    'POST /admin/assistant/authorizations': [
      refusing(FORBIDDEN, 'secondCheckNeeded'),
      refusing(BAD_REQUEST, 'notFromClaude'),
    ],
  }),
}
