import { memberAdditionsPath, PATHS } from '@/shared/paths'
import { answering } from '@/shared/simulation/simulation'
import {
  BLOCKED_MEMBER,
  NOTHING_TO_CHECK,
  REVIEWS,
  SEVERAL_CHANGES,
  SUSPENDED_MEMBER,
} from './sampleReviews'
import { caseAt } from './simulatedCase'

const reviewing = { 'GET /admin/reviews': answering(REVIEWS) }

export const adminCases = {
  everythingToCheck: caseAt(PATHS.reviews, reviewing),
  nothingToCheck: caseAt(PATHS.reviews, { 'GET /admin/reviews': answering(NOTHING_TO_CHECK) }),
  severalChanges: caseAt(`${PATHS.changes}/${SEVERAL_CHANGES}`, reviewing),
  blockedMember: caseAt(memberAdditionsPath(BLOCKED_MEMBER.username), {
    'GET /admin/members/{username}/additions': answering(BLOCKED_MEMBER),
  }),
  suspendedMember: caseAt(memberAdditionsPath(SUSPENDED_MEMBER.username), {
    'GET /admin/members/{username}/additions': answering(SUSPENDED_MEMBER),
  }),
}
