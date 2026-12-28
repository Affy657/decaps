import { memberAdditionsPath, PATHS } from '@/shared/paths'
import { answering } from '@/shared/simulation/simulation'
import { GAPS, NOTHING_TO_COMPLETE } from './sampleGaps'
import {
  BLOCKED_MEMBER,
  NOTHING_TO_CHECK,
  REVIEWS,
  SEVERAL_CHANGES,
  SUSPENDED_MEMBER,
  WARNED_MEMBER,
} from './sampleReviews'
import { caseAt } from './simulatedCase'

const reviewing = {
  'GET /admin/reviews': answering(REVIEWS),
  'GET /admin/catalog-gaps': answering(GAPS),
}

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
}
